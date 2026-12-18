package br.dev.bielsolosos.naocaio.infrastructure.bootstrap;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.infrastructure.config.MasterSeedProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class MasterUserInitializer implements ApplicationRunner {
    private final MasterSeedProperties properties;
    private final UserAccountRepository users;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        if (properties.getEmail() == null || properties.getEmail().isBlank()
                || properties.getPassword() == null || properties.getPassword().isBlank()) return;
        String email = properties.getEmail().trim().toLowerCase();
        if (users.findByEmail(email).isPresent()) return;
        int at = email.indexOf('@');
        String name = at > 0 ? email.substring(0, at) : email;
        users.save(new UserAccount(UUID.randomUUID(), email, passwordEncoder.encode(properties.getPassword()), name, UserRole.MASTER));
    }
}
