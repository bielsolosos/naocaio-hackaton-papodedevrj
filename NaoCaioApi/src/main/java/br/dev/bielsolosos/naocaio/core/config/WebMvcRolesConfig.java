package br.dev.bielsolosos.naocaio.core.config;

import br.dev.bielsolosos.naocaio.core.security.RequireRolesInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class WebMvcRolesConfig implements WebMvcConfigurer {

    private final RequireRolesInterceptor requireRolesInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(requireRolesInterceptor).addPathPatterns("/api/**");
    }
}
