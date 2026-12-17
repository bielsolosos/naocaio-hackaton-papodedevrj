package br.dev.bielsolosos.naocaio.core.config;

import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeDefinition.ChatBubbleDto;
import br.dev.bielsolosos.naocaio.domain.episode.model.SessionThreadState.ChatHistory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.data.convert.ReadingConverter;
import org.springframework.data.convert.WritingConverter;
import org.springframework.data.jdbc.core.convert.JdbcCustomConversions;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.sql.Timestamp;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;

/**
 * Configura conversores customizados do Spring Data JDBC para serializar e desserializar
 * automaticamente colunas JSON ({@code TEXT}) do PostgreSQL em objetos Java fortemente tipados.
 *
 * <h3>Por que usar Converters em vez de parsear JSON no Service?</h3>
 * <ul>
 *   <li>Mantém {@code EpisodeService} 100% focado em regra de negócio, sem {@code ObjectMapper} espalhado.</li>
 *   <li>As entidades {@code Episode} e {@code SessionThreadState} já entregam {@link EpisodeDefinition}
 *       e {@link ChatHistory} prontos ao serem carregadas do banco.</li>
 *   <li><b>Por que {@link ChatHistory} envolve {@code List<ChatBubbleDto>}?</b> O Spring Data JDBC
 *       interpreta {@code List<...>} diretamente na entidade como um relacionamento 1:N
 *       ({@code @MappedCollection}); usar o value object {@code ChatHistory} garante que ele seja
 *       persistido como uma única coluna {@code messages_json}.</li>
 * </ul>
 */
@Configuration
public class JdbcJsonConvertersConfig {

    private static final TypeReference<List<ChatBubbleDto>> CHAT_BUBBLE_LIST = new TypeReference<>() {};

    /**
     * Registra os quatro conversores bidirecionais no contexto do Spring Data JDBC.
     */
    @Bean
    public JdbcCustomConversions jdbcCustomConversions(ObjectMapper objectMapper) {
        return new JdbcCustomConversions(List.of(
                new EpisodeDefinitionToStringConverter(objectMapper),
                new StringToEpisodeDefinitionConverter(objectMapper),
                new ChatHistoryToStringConverter(objectMapper),
                new StringToChatHistoryConverter(objectMapper),
                new TimestampToOffsetDateTimeConverter()
        ));
    }

    /** Serializa {@link EpisodeDefinition} para JSON ao gravar na coluna {@code episodes.definition_json}. */
    @WritingConverter
    static class EpisodeDefinitionToStringConverter implements Converter<EpisodeDefinition, String> {
        private final ObjectMapper objectMapper;

        EpisodeDefinitionToStringConverter(ObjectMapper objectMapper) {
            this.objectMapper = objectMapper;
        }

        @Override
        public String convert(EpisodeDefinition source) {
            return objectMapper.writeValueAsString(source);
        }
    }

    /** Desserializa {@code episodes.definition_json} de volta para {@link EpisodeDefinition} ao ler do banco. */
    @ReadingConverter
    static class StringToEpisodeDefinitionConverter implements Converter<String, EpisodeDefinition> {
        private final ObjectMapper objectMapper;

        StringToEpisodeDefinitionConverter(ObjectMapper objectMapper) {
            this.objectMapper = objectMapper;
        }

        @Override
        public EpisodeDefinition convert(String source) {
            return objectMapper.readValue(source, EpisodeDefinition.class);
        }
    }

    /** Serializa {@link ChatHistory} para array JSON na coluna {@code session_thread_states.messages_json}. */
    @WritingConverter
    static class ChatHistoryToStringConverter implements Converter<ChatHistory, String> {
        private final ObjectMapper objectMapper;

        ChatHistoryToStringConverter(ObjectMapper objectMapper) {
            this.objectMapper = objectMapper;
        }

        @Override
        public String convert(ChatHistory source) {
            return objectMapper.writeValueAsString(source.items());
        }
    }

    /** Desserializa {@code session_thread_states.messages_json} para {@link ChatHistory} ao ler do banco. */
    @ReadingConverter
    static class StringToChatHistoryConverter implements Converter<String, ChatHistory> {
        private final ObjectMapper objectMapper;

        StringToChatHistoryConverter(ObjectMapper objectMapper) {
            this.objectMapper = objectMapper;
        }

        @Override
        public ChatHistory convert(String source) {
            return new ChatHistory(objectMapper.readValue(source, CHAT_BUBBLE_LIST));
        }
    }

    /** Converte {@link Timestamp} retornado pelo driver PostgreSQL para {@link OffsetDateTime} (UTC). */
    @ReadingConverter
    static class TimestampToOffsetDateTimeConverter implements Converter<Timestamp, OffsetDateTime> {
        @Override
        public OffsetDateTime convert(Timestamp source) {
            return OffsetDateTime.ofInstant(source.toInstant(), ZoneOffset.UTC);
        }
    }
}
