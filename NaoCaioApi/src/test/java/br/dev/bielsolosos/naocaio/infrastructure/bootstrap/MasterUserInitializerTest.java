package br.dev.bielsolosos.naocaio.infrastructure.bootstrap;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.infrastructure.config.MasterSeedProperties;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MasterUserInitializerTest {
    @Mock UserAccountRepository users;

    @Test
    void seedsOnlyWhenBothMasterCredentialsAreConfiguredAndAccountDoesNotExist() throws Exception {
        MasterSeedProperties properties = new MasterSeedProperties();
        properties.setEmail("  ADMIN@EXAMPLE.TEST ");
        properties.setPassword("master-secret");
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
        when(users.findByEmail("admin@example.test")).thenReturn(Optional.empty());
        when(users.save(any(UserAccount.class))).thenAnswer(invocation -> invocation.getArgument(0));

        new MasterUserInitializer(properties, users, encoder).run(new DefaultApplicationArguments(new String[0]));

        ArgumentCaptor<UserAccount> captor = ArgumentCaptor.forClass(UserAccount.class);
        verify(users).save(captor.capture());
        assertThat(captor.getValue().getRole()).isEqualTo(UserRole.MASTER);
        assertThat(captor.getValue().getEmail()).isEqualTo("admin@example.test");
        assertThat(captor.getValue().getDisplayName()).isEqualTo("admin");
        assertThat(encoder.matches("master-secret", captor.getValue().getPasswordHash())).isTrue();
    }

    @Test
    void doesNotOverwriteExistingMasterAndSkipsIncompleteConfiguration() throws Exception {
        MasterSeedProperties existingProperties = new MasterSeedProperties();
        existingProperties.setEmail("master@example.test");
        existingProperties.setPassword("new-password");
        when(users.findByEmail("master@example.test")).thenReturn(Optional.of(
                new UserAccount(java.util.UUID.randomUUID(), "master@example.test", "hash", "Master", UserRole.USER)));
        new MasterUserInitializer(existingProperties, users, new BCryptPasswordEncoder(4))
                .run(new DefaultApplicationArguments(new String[0]));
        verify(users, never()).save(any());

        MasterSeedProperties incomplete = new MasterSeedProperties();
        incomplete.setEmail("master@example.test");
        new MasterUserInitializer(incomplete, users, new BCryptPasswordEncoder(4))
                .run(new DefaultApplicationArguments(new String[0]));
        verify(users, times(1)).findByEmail("master@example.test");
    }
}
