package br.dev.bielsolosos.naocaio.domain.auth.delivery;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Carrega e renderiza o template HTML externo {@code templates/email/otp-login.html}
 * sem adicionar peso de engines de template à JVM.
 */
@Component
public class OtpEmailTemplateRenderer {

    private static final String TEMPLATE_PATH = "templates/email/otp-login.html";
    private final String cachedTemplate;

    public OtpEmailTemplateRenderer() {
        try {
            ClassPathResource resource = new ClassPathResource(TEMPLATE_PATH);
            this.cachedTemplate = resource.getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException ex) {
            throw new IllegalStateException("Não foi possível carregar o template de e-mail: " + TEMPLATE_PATH, ex);
        }
    }

    public String render(String code, int expirationMinutes) {
        return cachedTemplate
                .replace("{{CODE}}", code)
                .replace("{{EXPIRATION_MINUTES}}", String.valueOf(expirationMinutes));
    }
}
