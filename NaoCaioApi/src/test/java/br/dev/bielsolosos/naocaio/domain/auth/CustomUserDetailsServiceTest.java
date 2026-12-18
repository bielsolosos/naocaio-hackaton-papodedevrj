package br.dev.bielsolosos.naocaio.domain.auth;

import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.auth.service.CustomUserDetailsService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CustomUserDetailsServiceTest {
    @Mock UserAccountRepository users;
    @InjectMocks CustomUserDetailsService service;

    @Test
    void normalizesEmailAndBuildsPrincipalWithRoleAndPasswordHash() {
        UUID id = UUID.randomUUID();
        UserAccount account = new UserAccount(id, "master@example.test", "{bcrypt}hash", "Master", UserRole.MASTER);
        when(users.findByEmail("master@example.test")).thenReturn(Optional.of(account));

        AuthenticatedUser principal = (AuthenticatedUser) service.loadUserByUsername("  MASTER@EXAMPLE.TEST ");

        assertThat(principal.getId()).isEqualTo(id);
        assertThat(principal.getUsername()).isEqualTo("master@example.test");
        assertThat(principal.getDisplayName()).isEqualTo("Master");
        assertThat(principal.getPassword()).isEqualTo("{bcrypt}hash");
        assertThat(principal.getAuthorities()).extracting("authority").containsExactly("ROLE_MASTER");
        verify(users).findByEmail("master@example.test");
    }

    @Test
    void legacyAccountWithoutPasswordUsesEmptyHashForPrincipal() {
        UserAccount account = new UserAccount(UUID.randomUUID(), "legacy@example.test", "Legacy", UserRole.USER);
        when(users.findByEmail("legacy@example.test")).thenReturn(Optional.of(account));

        AuthenticatedUser principal = (AuthenticatedUser) service.loadUserByUsername("legacy@example.test");

        assertThat(principal.getPassword()).isEmpty();
        assertThat(principal.getAuthorities()).extracting("authority").containsExactly("ROLE_USER");
    }

    @Test
    void rejectsMissingAndInactiveAccounts() {
        when(users.findByEmail("missing@example.test")).thenReturn(Optional.empty());
        UserAccount inactive = mock(UserAccount.class);
        when(inactive.isActive()).thenReturn(false);
        when(users.findByEmail("inactive@example.test")).thenReturn(Optional.of(inactive));

        assertThatThrownBy(() -> service.loadUserByUsername("missing@example.test"))
                .isInstanceOf(UsernameNotFoundException.class);
        assertThatThrownBy(() -> service.loadUserByUsername("inactive@example.test"))
                .isInstanceOf(UsernameNotFoundException.class).hasMessageContaining("inativo");
    }
}
