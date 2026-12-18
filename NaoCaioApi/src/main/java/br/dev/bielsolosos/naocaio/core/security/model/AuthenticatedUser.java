package br.dev.bielsolosos.naocaio.core.security.model;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.UUID;

/**
 * Principal autenticado exposto via {@code @AuthenticationPrincipal},
 * carregando o {@code UUID} e {@link UserRole} do usuário para evitar novas buscas por e-mail nos services.
 */
@Getter
public class AuthenticatedUser implements UserDetails {

    private final UUID id;
    private final String email;
    private final String displayName;
    private final UserRole role;
    private final String password;
    private final Collection<? extends GrantedAuthority> authorities;

    public AuthenticatedUser(UUID id, String email, String displayName, UserRole role, String password,
                             Collection<? extends GrantedAuthority> authorities) {
        this.id = id;
        this.email = email;
        this.displayName = displayName;
        this.role = role;
        this.password = password;
        this.authorities = authorities;
    }

    @Override
    public String getUsername() {
        return email;
    }
}
