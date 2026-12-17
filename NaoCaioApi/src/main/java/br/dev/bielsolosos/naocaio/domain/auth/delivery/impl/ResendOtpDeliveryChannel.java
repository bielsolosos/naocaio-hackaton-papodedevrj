package br.dev.bielsolosos.naocaio.domain.auth.delivery.impl;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpDeliveryChannel;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpEmailTemplateRenderer;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Implementação de {@link OtpDeliveryChannel} usando a API HTTP da Resend
 * com template HTML externo renderizado por {@link OtpEmailTemplateRenderer}.
 */
@Slf4j
public class ResendOtpDeliveryChannel implements OtpDeliveryChannel {

    private final RestClient restClient;
    private final String fromAddress;
    private final OtpEmailTemplateRenderer templateRenderer;

    public ResendOtpDeliveryChannel(String apiKey, String fromAddress, OtpEmailTemplateRenderer templateRenderer) {
        this.fromAddress = fromAddress;
        this.templateRenderer = templateRenderer;
        this.restClient = RestClient.builder()
                .baseUrl("https://api.resend.com")
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    @Override
    public String providerName() {
        return "RESEND";
    }

    @Override
    public void sendOtpCode(String recipientEmail, String code, int expirationMinutes) {
        String html = templateRenderer.render(code, expirationMinutes);
        try {
            restClient.post()
                    .uri("/emails")
                    .body(Map.of(
                            "from", fromAddress,
                            "to", List.of(recipientEmail),
                            "subject", "Seu código NãoCaio: " + code,
                            "html", html
                    ))
                    .retrieve()
                    .toBodilessEntity();
            log.info("[OTP_RESEND_DELIVERY] recipient={} status=SENT", recipientEmail);
        } catch (Exception ex) {
            log.error("[OTP_RESEND_DELIVERY] recipient={} error={}", recipientEmail, ex.getMessage());
            throw new BusinessRuleException("Não foi possível enviar o código de acesso no momento.");
        }
    }
}
