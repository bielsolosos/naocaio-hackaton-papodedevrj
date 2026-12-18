package br.dev.bielsolosos.naocaio.domain.auth.service;

import br.dev.bielsolosos.naocaio.api.mapper.AuthMapper;
import br.dev.bielsolosos.naocaio.api.model.auth.*;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.core.security.util.SecurityUtils;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpDeliveryChannel;
import br.dev.bielsolosos.naocaio.domain.auth.model.EmailLoginOtp;
import br.dev.bielsolosos.naocaio.domain.auth.model.RefreshToken;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.EmailLoginOtpRepository;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import br.dev.bielsolosos.naocaio.domain.notification.event.AppActivityEvent;
import br.dev.bielsolosos.naocaio.infrastructure.config.AuthProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Orquestração de autenticação por senha e recuperação por OTP,
 * inspirada no fluxo do Noto e adaptada ao modelo MongoDB do NãoCaio.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserAccountRepository userRepository;
    private final EmailLoginOtpRepository otpRepository;
    private final GameSessionRepository sessionRepository;
    private final RefreshTokenService refreshTokenService;
    private final OtpDeliveryChannel otpDeliveryChannel;
    private final PasswordEncoder passwordEncoder;
    private final SecurityUtils securityUtils;
    private final AuthProperties authProperties;
    private final ApplicationEventPublisher eventPublisher;

    private final SecureRandom secureRandom = new SecureRandom();

    public AuthConfigResponse getConfig() {
        return new AuthConfigResponse(
                authProperties.getOtp().isEnabled(),
                authProperties.getOtp().isDeliveryEnabled(),
                otpDeliveryChannel.providerName()
        );
    }

    public TokenResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());

        if (userRepository.findByEmail(email).isPresent()) throw new BusinessRuleException("Este e-mail já possui uma conta.");

        String name = request.displayName() == null || request.displayName().isBlank()
                ? deriveDisplayName(email)
                : request.displayName().trim();

        UserAccount user = userRepository.save(new UserAccount(UUID.randomUUID(), email,
                passwordEncoder.encode(request.password()), name, UserRole.USER));

        eventPublisher.publishEvent(new AppActivityEvent("USER_REGISTERED", "Novo cadastro: " + name + " (" + email + ")"));

        return issueSessionTokens(user, request.clientToken());
    }

    public TokenResponse login(LoginRequest request) {
        UserAccount user = userRepository.findByEmail(normalizeEmail(request.email())).filter(UserAccount::isActive)
                .orElseThrow(() -> new BusinessRuleException("E-mail ou senha inválidos."));

        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.password(), user.getPasswordHash()))
            throw new BusinessRuleException("E-mail ou senha inválidos.");

        return issueSessionTokens(user, request.clientToken());
    }

    public SendOtpResponse forgotPassword(ForgotPasswordRequest request) {

        if (!authProperties.getOtp().isEnabled()) {
            throw new BusinessRuleException("Autenticação via código por e-mail está desativada no momento.");
        }

        String email = normalizeEmail(request.email());
        UserAccount user = userRepository.findByEmail(email).filter(UserAccount::isActive).orElse(null);

        if (user == null) {
            return new SendOtpResponse("Se o e-mail estiver cadastrado, você receberá um código de recuperação.",
                    authProperties.getOtp().getExpirationMinutes() * 60,
                    authProperties.getOtp().getCooldownSeconds());
        }

        int cooldownSeconds = authProperties.getOtp().getCooldownSeconds();

        Optional<EmailLoginOtp> lastOtpOpt = otpRepository.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId());
        
        if (lastOtpOpt.isPresent()) {
            Instant cooldownUntil = lastOtpOpt.get().getCreatedAt().plusSeconds(cooldownSeconds);
            if (cooldownUntil.isAfter(Instant.now())) {
                return new SendOtpResponse("Se o e-mail estiver cadastrado, você receberá um código de recuperação.",
                        authProperties.getOtp().getExpirationMinutes() * 60, cooldownSeconds);
            }
        }

        List<EmailLoginOtp> pendingOtps = otpRepository.findByUserIdAndUsedFalse(user.getId());
        if (!pendingOtps.isEmpty()) {
            pendingOtps.forEach(EmailLoginOtp::markUsed);
            otpRepository.saveAll(pendingOtps);
        }

        String code = String.format("%06d", secureRandom.nextInt(1_000_000));
        int expirationMinutes = authProperties.getOtp().getExpirationMinutes();

        EmailLoginOtp newOtp = new EmailLoginOtp(
                UUID.randomUUID(),
                user.getId(),
                passwordEncoder.encode(code),
                Instant.now().plus(expirationMinutes, ChronoUnit.MINUTES)
        );
        otpRepository.save(newOtp);

        otpDeliveryChannel.sendOtpCode(email, code, expirationMinutes);
        log.info("[AUTH_OTP_SENT] userId={} provider={}", user.getId(), otpDeliveryChannel.providerName());

        return new SendOtpResponse(
                "Se o e-mail estiver cadastrado, você receberá um código de recuperação.",
                expirationMinutes * 60,
                cooldownSeconds
        );
    }

    public void resetPassword(ResetPasswordRequest request) {
        if (!authProperties.getOtp().isEnabled()) {
            throw new BusinessRuleException("Autenticação via código por e-mail está desativada no momento.");
        }

        String email = normalizeEmail(request.email());
        UserAccount user = userRepository.findByEmail(email)
                .filter(UserAccount::isActive)
                .orElseThrow(() -> new BusinessRuleException("Código de verificação inválido ou expirado."));

        EmailLoginOtp otp = otpRepository.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())
                .orElseThrow(() -> new BusinessRuleException("Código de verificação inválido ou expirado."));

        if (otp.getExpiresAt().isBefore(Instant.now())) {
            otp.markUsed();
            otpRepository.save(otp);
            throw new BusinessRuleException("O código expirou. Solicite um novo código.");
        }

        otp.registerAttempt();
        if (!passwordEncoder.matches(request.code().trim(), otp.getCodeHash())) {
            boolean exhausted = otp.getAttempts() >= authProperties.getOtp().getMaxAttempts();
            if (exhausted) otp.markUsed();
            otpRepository.save(otp);
            throw new BusinessRuleException(exhausted
                    ? "Limite de tentativas excedido. Solicite um novo código."
                    : "Código de verificação incorreto.");
        }

        otp.markUsed();
        otpRepository.save(otp);

        user.changePassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        log.info("[AUTH_PASSWORD_RESET] userId={}", user.getId());
    }

    public TokenResponse refresh(RefreshTokenRequest request) {
        RefreshToken previous = refreshTokenService.verifyAndRotate(request.refreshToken());
        UserAccount user = userRepository.findById(previous.getUserId())
                .filter(UserAccount::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        String accessToken = securityUtils.generateToken(user.getId(), user.getEmail(), user.getEffectiveRole().name());
        String newRefreshToken = refreshTokenService.create(user.getId());
        return new TokenResponse(accessToken, newRefreshToken, buildProfile(user));
    }

    public void logout(RefreshTokenRequest request) {
        refreshTokenService.revoke(request.refreshToken());
    }

    public UserProfileResponse getProfile(UUID userId) {
        UserAccount user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        return buildProfile(user);
    }

    public UserProfileResponse updateDisplayName(UUID userId, UpdateDisplayNameRequest request) {
        UserAccount user = findActiveUser(userId);
        user.changeDisplayName(request.displayName().trim());
        userRepository.save(user);
        log.info("[AUTH_PROFILE_UPDATED] userId={}", userId);
        return buildProfile(user);
    }

    public TokenResponse changePassword(UUID userId, ChangePasswordRequest request) {
        UserAccount user = findActiveUser(userId);
        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BusinessRuleException("A senha atual está incorreta.");
        }

        user.changePassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        refreshTokenService.revokeAllForUser(userId);
        log.info("[AUTH_PASSWORD_CHANGED] userId={}", userId);
        return issueSessionTokens(user, null);
    }

    private UserAccount findActiveUser(UUID userId) {
        return userRepository.findById(userId)
                .filter(UserAccount::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado ou inativo."));
    }

    private TokenResponse issueSessionTokens(UserAccount user, String clientToken) {
        user.markLoggedIn();
        userRepository.save(user);
        claimAnonymousSessions(user.getId(), clientToken);

        String accessToken = securityUtils.generateToken(user.getId(), user.getEmail(), user.getEffectiveRole().name());
        String refreshToken = refreshTokenService.create(user.getId());
        return new TokenResponse(accessToken, refreshToken, buildProfile(user));
    }

    private void claimAnonymousSessions(UUID userId, String clientToken) {
        if (clientToken == null || clientToken.isBlank()) {
            return;
        }
        List<GameSession> unclaimed = sessionRepository.findByClientTokenAndUserIdIsNull(clientToken.trim());
        if (unclaimed.isEmpty()) {
            return;
        }
        List<GameSession> claimed = unclaimed.stream()
                .map(session -> session.withUserId(userId))
                .toList();
        sessionRepository.saveAll(claimed);
        log.info("[AUTH_CLAIM_SESSIONS] userId={} claimedCount={}", userId, claimed.size());
    }

    private UserProfileResponse buildProfile(UserAccount user) {
        long totalSessions = sessionRepository.countByUserId(user.getId());
        long completedSessions = sessionRepository.countByUserIdAndCompletedTrue(user.getId());
        return AuthMapper.toProfileResponse(user, totalSessions, completedSessions);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private String deriveDisplayName(String email) {
        int at = email.indexOf('@');
        return at > 0 ? email.substring(0, at) : email;
    }
}
