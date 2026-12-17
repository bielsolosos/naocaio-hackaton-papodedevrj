package br.dev.bielsolosos.naocaio.infrastructure.logging;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Coloca o {@code sessionId} da URL no MDC durante a requisição.
 * O pattern de log lê esse valor; os services não precisam repetir o ID em cada linha.
 */
@Component
public class SessionMdcFilter extends OncePerRequestFilter {
    public static final String SESSION_ID_KEY = "sessionId";

    private static final Pattern SESSION_PATH = Pattern.compile(
            "^/api/sessions/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})(?:/.*)?$");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        Matcher matcher = SESSION_PATH.matcher(request.getRequestURI());
        if (matcher.matches())
            MDC.put(SESSION_ID_KEY, matcher.group(1));

        try {
            filterChain.doFilter(request, response);
        } finally {
            MDC.remove(SESSION_ID_KEY);
        }
    }
}
