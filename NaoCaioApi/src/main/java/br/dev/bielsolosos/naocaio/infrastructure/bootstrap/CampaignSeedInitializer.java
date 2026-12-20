package br.dev.bielsolosos.naocaio.infrastructure.bootstrap;

import br.dev.bielsolosos.naocaio.domain.campaign.model.Campaign;
import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignVisibility;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class CampaignSeedInitializer implements ApplicationRunner {
        private final CampaignRepository repository;

        @Override
        public void run(ApplicationArguments args) {
                if (repository.existsById("codigos-em-familia"))
                        return;
                repository.insert(new Campaign("codigos-em-familia", "Um código chegou. Você sabe por quê?",
                                "Uma experiência rápida para reconhecer pedidos suspeitos de códigos de verificação e proteger suas contas.",
                                "Familiares que compartilham conteúdos com pais e avós", "NãoCaio", false, 8,
                                List.of("codigo-que-nao-pedi", "sexta-feira-no-zap"),
                                List.of(
                                                new Campaign.Source("Autenticação", "CERT.br",
                                                                "https://cartilha.cert.br/fasciculos/#autenticacao"),
                                                new Campaign.Source("Golpes: evite fraudes", "CERT.br",
                                                                "https://cartilha.cert.br/fasciculos/#golpes-evite-fraudes"),
                                                new Campaign.Source(
                                                                "Não informe códigos de verificação para outras pessoas",
                                                                "NIC.br — Cidadão na Rede",
                                                                "https://cidadaonarede.nic.br/pt/videos/nao-informe-codigos-de-verificacao-para-outras-pessoas")),
                                List.of("Reconhecer pedidos inesperados de códigos de verificação.",
                                                "Nunca compartilhar códigos recebidos por SMS.",
                                                "Confirmar pedidos por um canal oficial e avisar a família."),
                                        true, true, null, CampaignVisibility.PUBLIC, null));
        }
}
