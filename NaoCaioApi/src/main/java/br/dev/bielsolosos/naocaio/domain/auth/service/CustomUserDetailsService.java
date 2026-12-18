package br.dev.bielsolosos.naocaio.domain.auth.service;

import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserAccountRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        UserAccount account = userRepository.findByEmail(email.trim().toLowerCase())
                .filter(UserAccount::isActive)
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado ou inativo."));

        UserRole role = account.getEffectiveRole();
        return new AuthenticatedUser(
                account.getId(),
                account.getEmail(),
                account.getDisplayName(),
                role,
                account.getPasswordHash() == null ? "" : account.getPasswordHash(),
                List.of(new SimpleGrantedAuthority("ROLE_" + role.name()))
        );
    }
}
