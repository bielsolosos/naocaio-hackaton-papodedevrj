package br.dev.bielsolosos.naocaio.domain.auth.delivery.impl;

import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpDeliveryChannel;
import lombok.extern.slf4j.Slf4j;

/**
 * Implementação padrão de {@link OtpDeliveryChannel} quando o envio externo está desabilitado.
 */
@Slf4j
public class LogOtpDeliveryChannel implements OtpDeliveryChannel {

    @Override
    public String providerName() {
        return "LOG";
    }

    @Override
    public void sendOtpCode(String recipientEmail, String code, int expirationMinutes) {
        log.info("[OTP_LOG_DELIVERY] recipient={} code={} expiresInMinutes={}",
                recipientEmail, code, expirationMinutes);
    }
}
