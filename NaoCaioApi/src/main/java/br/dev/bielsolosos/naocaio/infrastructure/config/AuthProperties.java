package br.dev.bielsolosos.naocaio.infrastructure.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;


/**
 * Propriedades de infraestrutura da autenticação (senha + recuperação por OTP).
 */
@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "naocaio.auth")
public class AuthProperties {

    private String jwtSecret;
    private long accessTokenExpirationMs = 900_000L;
    private int refreshTokenExpirationDays = 7;
    private OtpProperties otp = new OtpProperties();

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
