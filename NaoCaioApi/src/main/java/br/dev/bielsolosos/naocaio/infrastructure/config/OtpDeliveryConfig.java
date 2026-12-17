package br.dev.bielsolosos.naocaio.infrastructure.config;

import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpDeliveryChannel;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpEmailTemplateRenderer;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.impl.LogOtpDeliveryChannel;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.impl.ResendOtpDeliveryChannel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Seleciona a implementação concreta de {@link OtpDeliveryChannel} conforme as variáveis de ambiente.
 * Se {@code AUTH_OTP_DELIVERY_ENABLED=true} e {@code RESEND_API_KEY} estiver preenchida, usa Resend;
 * caso contrário faz fallback seguro para log local.
 */
@Slf4j
@Configuration
public class OtpDeliveryConfig {

    @Bean
    public OtpDeliveryChannel otpDeliveryChannel(AuthProperties properties, OtpEmailTemplateRenderer templateRenderer) {
        AuthProperties.OtpProperties otp = properties.getOtp();
        if (otp.isDeliveryEnabled() && otp.getResendApiKey() != null && !otp.getResendApiKey().isBlank()) {
            log.info("[OTP_DELIVERY_CONFIG] provider=RESEND from={}", otp.getResendFrom());
            return new ResendOtpDeliveryChannel(otp.getResendApiKey().trim(), otp.getResendFrom(), templateRenderer);
        }
        log.info("[OTP_DELIVERY_CONFIG] provider=LOG (deliveryEnabled={})", otp.isDeliveryEnabled());
        return new LogOtpDeliveryChannel();
    }
}
