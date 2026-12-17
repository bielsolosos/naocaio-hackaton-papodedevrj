package br.dev.bielsolosos.naocaio.domain.auth.service;

import br.dev.bielsolosos.naocaio.api.model.auth.*;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.core.security.SecurityUtils;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpDeliveryChannel;
import br.dev.bielsolosos.naocaio.domain.auth.model.EmailLoginOtp;
import br.dev.bielsolosos.naocaio.domain.auth.model.RefreshToken;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.repository.EmailLoginOtpRepository;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import br.dev.bielsolosos.naocaio.infrastructure.config.AuthProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Orquestração de autenticação sem senha (OTP por e-mail + acesso demo por variável de ambiente),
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

    private final SecureRandom secureRandom = new SecureRandom();

    public AuthConfigResponse getConfig() {
        return new AuthConfigResponse(
                authProperties.getOtp().isEnabled(),
                authProperties.getOtp().isDeliveryEnabled(),
                otpDeliveryChannel.providerName()
        );
    }

    public SendOtpResponse sendOtp(SendOtpRequest request) {
        if (!authProperties.getOtp().isEnabled()) {
            throw new BusinessRuleException("Autenticação via código por e-mail está desativada no momento.");
        }

        String email = normalizeEmail(request.email());
        UserAccount user = findOrCreateUser(email);

        if (authProperties.isDemoEmail(email)) {
            TokenResponse tokens = issueSessionTokens(user, request.clientToken());
            log.info("[AUTH_DEMO_LOGIN] email={} userId={}", email, user.getId());
            return new SendOtpResponse(
                    "Acesso demo liberado automaticamente.",
                    0,
                    0,
                    true,
                    tokens
            );
        }

        int cooldownSeconds = authProperties.getOtp().getCooldownSeconds();
        Optional<EmailLoginOtp> lastOtpOpt = otpRepository.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId());
        if (lastOtpOpt.isPresent()) {
            Instant cooldownUntil = lastOtpOpt.get().getCreatedAt().plusSeconds(cooldownSeconds);
            if (cooldownUntil.isAfter(Instant.now())) {
                throw new BusinessRuleException("Aguarde alguns segundos antes de solicitar um novo código.");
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
        log.info("[AUTH_OTP_SENT] email={} provider={}", email, otpDeliveryChannel.providerName());

        return new SendOtpResponse(
                "Código enviado! Confira sua caixa de entrada (ou logs em ambiente local).",
                expirationMinutes * 60,
                cooldownSeconds,
                false,
                null
        );
    }

    public TokenResponse verifyOtp(VerifyOtpRequest request) {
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
        if (otp.getAttempts() > authProperties.getOtp().getMaxAttempts()) {
            otp.markUsed();
            otpRepository.save(otp);
            throw new BusinessRuleException("Limite de tentativas excedido. Solicite um novo código.");
        }

        if (!passwordEncoder.matches(request.code().trim(), otp.getCodeHash())) {
            otpRepository.save(otp);
            throw new BusinessRuleException("Código de verificação incorreto.");
        }

        otp.markUsed();
        otpRepository.save(otp);

        TokenResponse tokens = issueSessionTokens(user, request.clientToken());
        log.info("[AUTH_OTP_VERIFIED] email={} userId={}", email, user.getId());
        return tokens;
    }

    public TokenResponse refresh(RefreshTokenRequest request) {
        RefreshToken previous = refreshTokenService.verifyAndRotate(request.refreshToken());
        UserAccount user = userRepository.findById(previous.getUserId())
                .filter(UserAccount::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        String accessToken = securityUtils.generateToken(user.getId(), user.getEmail(), user.getRole());
        String newRefreshToken = refreshTokenService.create(user.getId());
        return new TokenResponse(accessToken, newRefreshToken, toProfile(user));
    }

    public void logout(RefreshTokenRequest request) {
        refreshTokenService.revoke(request.refreshToken());
    }

    public UserProfileResponse getProfile(String email) {
        UserAccount user = userRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        return toProfile(user);
    }

    private TokenResponse issueSessionTokens(UserAccount user, String clientToken) {
        user.markLoggedIn();
        userRepository.save(user);
        claimAnonymousSessions(user.getId(), clientToken);

        String accessToken = securityUtils.generateToken(user.getId(), user.getEmail(), user.getRole());
        String refreshToken = refreshTokenService.create(user.getId());
        return new TokenResponse(accessToken, refreshToken, toProfile(user));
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

    private UserAccount findOrCreateUser(String email) {
        return userRepository.findByEmail(email)
                .orElseGet(() -> {
                    String role = authProperties.isDemoEmail(email) ? "EVALUATOR" : "USER";
                    String displayName = deriveDisplayName(email);
                    UserAccount created = new UserAccount(UUID.randomUUID(), email, displayName, role);
                    log.info("[AUTH_USER_CREATED] email={} role={}", email, role);
                    return userRepository.save(created);
                });
    }

    private UserProfileResponse toProfile(UserAccount user) {
        long totalSessions = sessionRepository.countByUserId(user.getId());
        long completedSessions = sessionRepository.countByUserIdAndCompletedTrue(user.getId());
        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getDisplayName(),
                user.getRole(),
                totalSessions,
                completedSessions
        );
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private String deriveDisplayName(String email) {
        int at = email.indexOf('@');
        return at > 0 ? email.substring(0, at) : email;
    }
}
