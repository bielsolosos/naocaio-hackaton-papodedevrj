package br.dev.bielsolosos.naocaio.core.security;

import br.dev.bielsolosos.naocaio.core.security.annotation.RequireRoles;
import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.util.Arrays;

/**
 * Valida a anotação {@link RequireRoles} em controllers/métodos Spring MVC.
 */
@Component
public class RequireRolesInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {
        if (!(handler instanceof HandlerMethod handlerMethod)) {
            return true;
        }

        RequireRoles annotation = handlerMethod.getMethodAnnotation(RequireRoles.class);
        if (annotation == null) {
            annotation = handlerMethod.getBeanType().getAnnotation(RequireRoles.class);
        }
        if (annotation == null) {
            return true;
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof AuthenticatedUser user)) {
            writeProblem(response, HttpServletResponse.SC_UNAUTHORIZED, "Não autenticado",
                    "Faça login para acessar este recurso.");
            return false;
        }

        UserRole currentRole = user.getRole();
        boolean allowed = currentRole != null && Arrays.asList(annotation.value()).contains(currentRole);
        if (!allowed) {
            writeProblem(response, HttpServletResponse.SC_FORBIDDEN, "Acesso negado",
                    "Seu perfil (" + currentRole + ") não possui permissão para esta ação.");
            return false;
        }

        return true;
    }

    private void writeProblem(HttpServletResponse response, int status, String title, String detail)
            throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.getWriter().write(
                "{\"title\":\"" + title + "\",\"status\":" + status + ",\"detail\":\"" + detail + "\"}");
    }
}
