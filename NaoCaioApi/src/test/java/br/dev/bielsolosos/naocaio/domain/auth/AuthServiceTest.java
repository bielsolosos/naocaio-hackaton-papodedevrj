package br.dev.bielsolosos.naocaio.domain.auth;

import br.dev.bielsolosos.naocaio.api.model.auth.*;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.security.util.SecurityUtils;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpDeliveryChannel;
import br.dev.bielsolosos.naocaio.domain.auth.model.EmailLoginOtp;
import br.dev.bielsolosos.naocaio.domain.auth.model.RefreshToken;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.EmailLoginOtpRepository;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.auth.service.AuthService;
import br.dev.bielsolosos.naocaio.domain.auth.service.RefreshTokenService;
import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import br.dev.bielsolosos.naocaio.infrastructure.config.AuthProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock UserAccountRepository users;
    @Mock EmailLoginOtpRepository otps;
    @Mock GameSessionRepository sessions;
    @Mock RefreshTokenService refreshTokens;
    @Mock OtpDeliveryChannel delivery;
    @Mock SecurityUtils security;
    @Mock ApplicationEventPublisher eventPublisher;

    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private AuthProperties properties;
    private AuthService service;

    @BeforeEach
    void setUp() {
        properties = new AuthProperties();
        properties.setJwtSecret("test-secret-with-at-least-thirty-two-bytes");
        properties.getOtp().setEnabled(true);
        properties.getOtp().setExpirationMinutes(10);
        properties.getOtp().setCooldownSeconds(30);
        properties.getOtp().setMaxAttempts(3);
        service = new AuthService(users, otps, sessions, refreshTokens, delivery, encoder, security, properties, eventPublisher);
        lenient().when(sessions.findByClientTokenAndUserIdIsNull(anyString())).thenReturn(List.of());
        lenient().when(sessions.countByUserId(any(UUID.class))).thenReturn(0L);
        lenient().when(sessions.countByUserIdAndCompletedTrue(any(UUID.class))).thenReturn(0L);
        lenient().when(users.save(any(UserAccount.class))).thenAnswer(invocation -> invocation.getArgument(0));
        lenient().when(security.generateToken(any(UUID.class), anyString(), anyString())).thenReturn("access-token");
        lenient().when(refreshTokens.create(any(UUID.class))).thenReturn("refresh-token");
    }

    @Test
    void registerHashesPasswordNormalizesEmailAndIssuesTokens() {
        when(users.findByEmail("user@example.test")).thenReturn(Optional.empty());

        TokenResponse tokens = service.register(new RegisterRequest(
                " User@Example.Test ", "strong-password", null, "client-1"));

        ArgumentCaptor<UserAccount> captor = ArgumentCaptor.forClass(UserAccount.class);
        verify(users, times(2)).save(captor.capture());
        UserAccount saved = captor.getAllValues().getFirst();
        assertThat(saved.getEmail()).isEqualTo("user@example.test");
        assertThat(saved.getDisplayName()).isEqualTo("user");
        assertThat(saved.getRole()).isEqualTo(UserRole.USER);
        assertThat(encoder.matches("strong-password", saved.getPasswordHash())).isTrue();
        assertThat(tokens.accessToken()).isEqualTo("access-token");
        assertThat(tokens.refreshToken()).isEqualTo("refresh-token");
        assertThat(tokens.user().role()).isEqualTo("USER");
        verify(sessions).findByClientTokenAndUserIdIsNull("client-1");
    }

    @Test
    void duplicateRegistrationAndInvalidLoginAreRejectedWithoutIssuingTokens() {
        UserAccount existing = new UserAccount(UUID.randomUUID(), "user@example.test",
                encoder.encode("strong-password"), "User", UserRole.USER);
        when(users.findByEmail("user@example.test")).thenReturn(Optional.of(existing));
        assertThatThrownBy(() -> service.register(new RegisterRequest(
                "user@example.test", "another-password", "User", null)))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("já possui");
        assertThatThrownBy(() -> service.login(new LoginRequest("user@example.test", "wrong-password", null)))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("inválidos");
        verify(refreshTokens, never()).create(any());
    }

    @Test
    void forgotPasswordAvoidsAccountEnumerationHonorsCooldownAndSendsHashedCode() {
        when(delivery.providerName()).thenReturn("TEST");
        when(users.findByEmail("unknown@example.test")).thenReturn(Optional.empty());
        var unknownResponse = service.forgotPassword(new ForgotPasswordRequest("unknown@example.test"));
        assertThat(unknownResponse.message()).contains("Se o e-mail estiver cadastrado");
        verify(delivery, never()).sendOtpCode(anyString(), anyString(), anyInt());

        UserAccount user = new UserAccount(UUID.randomUUID(), "known@example.test", encoder.encode("old-password"), "Known", UserRole.USER);
        when(users.findByEmail("known@example.test")).thenReturn(Optional.of(user));
        EmailLoginOtp recent = new EmailLoginOtp(UUID.randomUUID(), user.getId(), encoder.encode("123456"), Instant.now().plusSeconds(600));
        when(otps.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())).thenReturn(Optional.of(recent));
        service.forgotPassword(new ForgotPasswordRequest("known@example.test"));
        verify(delivery, never()).sendOtpCode(anyString(), anyString(), anyInt());
        verify(otps, never()).save(any(EmailLoginOtp.class));

        when(otps.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())).thenReturn(Optional.empty());
        when(otps.findByUserIdAndUsedFalse(user.getId())).thenReturn(List.of());
        AtomicReference<String> sentCode = new AtomicReference<>();
        doAnswer(invocation -> { sentCode.set(invocation.getArgument(1)); return null; })
                .when(delivery).sendOtpCode(eq("known@example.test"), anyString(), eq(10));

        var response = service.forgotPassword(new ForgotPasswordRequest("known@example.test"));

        assertThat(response.expiresInSeconds()).isEqualTo(600);
        assertThat(sentCode.get()).hasSize(6);
        ArgumentCaptor<EmailLoginOtp> otpCaptor = ArgumentCaptor.forClass(EmailLoginOtp.class);
        verify(otps).save(otpCaptor.capture());
        assertThat(encoder.matches(sentCode.get(), otpCaptor.getValue().getCodeHash())).isTrue();
    }

    @Test
    void resetPasswordConsumesOtpAndRejectsInvalidOrExpiredCodes() {
        UserAccount user = new UserAccount(UUID.randomUUID(), "reset@example.test", encoder.encode("old-password"), "Reset", UserRole.USER);
        when(users.findByEmail("reset@example.test")).thenReturn(Optional.of(user));

        EmailLoginOtp invalidCodeOtp = new EmailLoginOtp(UUID.randomUUID(), user.getId(), encoder.encode("123456"), Instant.now().plusSeconds(600));
        when(otps.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())).thenReturn(Optional.of(invalidCodeOtp));
        assertThatThrownBy(() -> service.resetPassword(new ResetPasswordRequest("reset@example.test", "000000", "new-password")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("incorreto");

        EmailLoginOtp expired = new EmailLoginOtp(UUID.randomUUID(), user.getId(), encoder.encode("123456"), Instant.now().minusSeconds(1));
        when(otps.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())).thenReturn(Optional.of(expired));
        assertThatThrownBy(() -> service.resetPassword(new ResetPasswordRequest("reset@example.test", "123456", "new-password")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("expirou");

        EmailLoginOtp valid = new EmailLoginOtp(UUID.randomUUID(), user.getId(), encoder.encode("654321"), Instant.now().plusSeconds(600));
        when(otps.findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(user.getId())).thenReturn(Optional.of(valid));
        service.resetPassword(new ResetPasswordRequest("reset@example.test", "654321", "new-password"));
        assertThat(valid.isUsed()).isTrue();
        assertThat(encoder.matches("new-password", user.getPasswordHash())).isTrue();
        verify(users, atLeastOnce()).save(user);
    }

    @Test
    void refreshRotatesForActiveUserAndLogoutRevokesToken() {
        UUID userId = UUID.randomUUID();
        UserAccount user = new UserAccount(userId, "user@example.test", "hash", "User", UserRole.MASTER);
        RefreshToken stored = new RefreshToken(UUID.randomUUID(), userId, "old-refresh", Instant.now().plusSeconds(300));
        when(refreshTokens.verifyAndRotate("old-refresh")).thenReturn(stored);
        when(users.findById(userId)).thenReturn(Optional.of(user));

        TokenResponse response = service.refresh(new RefreshTokenRequest("old-refresh"));

        assertThat(response.user().role()).isEqualTo("MASTER");
        assertThat(response.refreshToken()).isEqualTo("refresh-token");
        service.logout(new RefreshTokenRequest("old-refresh"));
        verify(refreshTokens).revoke("old-refresh");
    }

    @Test
    void profileUpdateTrimsAndPersistsOnlyTheDisplayName() {
        UUID userId = UUID.randomUUID();
        UserAccount user = new UserAccount(userId, "user@example.test", "hash", "Old name", UserRole.USER);
        when(users.findById(userId)).thenReturn(Optional.of(user));

        var profile = service.updateDisplayName(userId, new UpdateDisplayNameRequest("  New name  "));

        assertThat(profile.displayName()).isEqualTo("New name");
        assertThat(user.getPasswordHash()).isEqualTo("hash");
        verify(users).save(user);
    }

    @Test
    void passwordChangeChecksCurrentSecretRevokesRefreshSessionsAndIssuesReplacement() {
        UUID userId = UUID.randomUUID();
        UserAccount user = new UserAccount(userId, "user@example.test", encoder.encode("old-password"), "User", UserRole.USER);
        when(users.findById(userId)).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> service.changePassword(userId,
                new ChangePasswordRequest("wrong-password", "new-password")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("senha atual");
        verify(refreshTokens, never()).revokeAllForUser(any());

        TokenResponse replacement = service.changePassword(userId,
                new ChangePasswordRequest("old-password", "new-password"));

        assertThat(encoder.matches("new-password", user.getPasswordHash())).isTrue();
        assertThat(replacement.accessToken()).isEqualTo("access-token");
        assertThat(replacement.refreshToken()).isEqualTo("refresh-token");
        verify(refreshTokens).revokeAllForUser(userId);
    }
}
