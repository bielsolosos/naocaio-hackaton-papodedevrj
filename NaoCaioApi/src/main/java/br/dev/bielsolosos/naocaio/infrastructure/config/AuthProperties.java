package br.dev.bielsolosos.naocaio.infrastructure.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.List;

/**
 * Propriedades de infraestrutura da autenticação passwordless (OTP + JWT).
 *
 * <p>Os e-mails configurados em {@code demoEmails} permitem login direto sem envio de código
 * (exclusivos para banca avaliadora/testes) e <strong>nunca</strong> são expostos em endpoints públicos.</p>
 */
@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "naocaio.auth")
public class AuthProperties {

    private String jwtSecret;
    private long accessTokenExpirationMs = 900_000L;
    private int refreshTokenExpirationDays = 7;
    private List<String> demoEmails = new ArrayList<>();
    private OtpProperties otp = new OtpProperties();

    public boolean isDemoEmail(String email) {
        if (email == null || demoEmails == null) {
            return false;
        }
        String normalized = email.trim().toLowerCase();
        return demoEmails.stream()
                .filter(item -> item != null && !item.isBlank())
                .map(item -> item.trim().toLowerCase())
                .anyMatch(normalized::equals);
    }

    @Getter
    @Setter
    public static class OtpProperties {
        private boolean enabled = true;
        private int expirationMinutes = 10;
        private int cooldownSeconds = 30;
        private int maxAttempts = 5;
        private boolean deliveryEnabled = false;
        private String resendApiKey = "";
        private String resendFrom = "NaoCaio <onboarding@resend.dev>";
    }
}
