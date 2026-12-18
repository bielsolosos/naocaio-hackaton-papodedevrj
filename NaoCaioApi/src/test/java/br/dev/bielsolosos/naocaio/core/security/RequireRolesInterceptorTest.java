package br.dev.bielsolosos.naocaio.core.security;

import br.dev.bielsolosos.naocaio.core.security.annotation.RequireRoles;
import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.method.HandlerMethod;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class RequireRolesInterceptorTest {

    private final RequireRolesInterceptor interceptor = new RequireRolesInterceptor();

    @RequireRoles({UserRole.CREATOR, UserRole.MASTER})
    static class ProtectedController {
        public void create() {}
    }

    static class PublicController {
        public void list() {}
    }

    @AfterEach
    void clearContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void allowsUnannotatedHandlerWithoutAuthentication() throws Exception {
        HandlerMethod handler = new HandlerMethod(new PublicController(), PublicController.class.getMethod("list"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        boolean allowed = interceptor.preHandle(new MockHttpServletRequest(), response, handler);

        assertThat(allowed).isTrue();
    }

    @Test
    void rejectsUserWithoutRequiredRoleWith403() throws Exception {
        AuthenticatedUser regularUser = new AuthenticatedUser(
                UUID.randomUUID(), "user@example.com", "User", UserRole.USER, "", List.of());
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(regularUser, null, List.of()));

        HandlerMethod handler = new HandlerMethod(new ProtectedController(), ProtectedController.class.getMethod("create"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        boolean allowed = interceptor.preHandle(new MockHttpServletRequest(), response, handler);

        assertThat(allowed).isFalse();
        assertThat(response.getStatus()).isEqualTo(403);
    }

    @Test
    void allowsCreatorRoleOnProtectedController() throws Exception {
        AuthenticatedUser creator = new AuthenticatedUser(
                UUID.randomUUID(), "creator@example.com", "Creator", UserRole.CREATOR, "", List.of());
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(creator, null, List.of()));

        HandlerMethod handler = new HandlerMethod(new ProtectedController(), ProtectedController.class.getMethod("create"));
        MockHttpServletResponse response = new MockHttpServletResponse();

        boolean allowed = interceptor.preHandle(new MockHttpServletRequest(), response, handler);

        assertThat(allowed).isTrue();
    }
}
