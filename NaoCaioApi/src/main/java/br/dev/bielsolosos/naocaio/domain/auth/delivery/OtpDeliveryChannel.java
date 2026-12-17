package br.dev.bielsolosos.naocaio.domain.auth.delivery;

/**
 * Contrato de entrega do código OTP de acesso (SMTP/Resend em produção ou log em modo local/testes).
 */
public interface OtpDeliveryChannel {

    /** Nome legível do provedor ativo para diagnóstico e configuração pública. */
    String providerName();

    void sendOtpCode(String recipientEmail, String code, int expirationMinutes);
}
