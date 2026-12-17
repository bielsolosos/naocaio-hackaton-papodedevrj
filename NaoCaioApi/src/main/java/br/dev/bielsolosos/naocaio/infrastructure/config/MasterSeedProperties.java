package br.dev.bielsolosos.naocaio.infrastructure.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Getter @Setter @Configuration
@ConfigurationProperties(prefix = "naocaio.auth.master")
public class MasterSeedProperties {
    private String email = "";
    private String password = "";
}
