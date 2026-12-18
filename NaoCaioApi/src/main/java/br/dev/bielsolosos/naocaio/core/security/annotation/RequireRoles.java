package br.dev.bielsolosos.naocaio.core.security.annotation;

import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Restringe o acesso de um controller ou endpoint a uma lista de {@link UserRole}.
 * Avaliada pelo {@link RequireRolesInterceptor} usando o {@link AuthenticatedUser}.
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface RequireRoles {
    UserRole[] value();
}
