package br.dev.bielsolosos.naocaio.domain.config.service;

import br.dev.bielsolosos.naocaio.domain.config.model.AppConfig;
import br.dev.bielsolosos.naocaio.domain.config.repository.AppConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AppConfigService {

    private final AppConfigRepository repository;

    public AppConfig getGlobal() {
        return repository.findById(AppConfig.GLOBAL_ID)
                .orElseGet(() -> repository.save(AppConfig.defaultConfig()));
    }

    public AppConfig updateGlobal(String webhookUrl, boolean discordEnabled, boolean emailInvitesEnabled) {
        AppConfig current = getGlobal();
        current.update(webhookUrl, discordEnabled, emailInvitesEnabled);
        return repository.save(current);
    }
}
