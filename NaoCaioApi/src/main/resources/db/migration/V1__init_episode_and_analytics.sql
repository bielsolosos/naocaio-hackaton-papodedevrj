-- Etapa 1: Modelagem enxuta do motor de Episódios e Analytics Anônimo (PostgreSQL + UUID nativo)

CREATE TABLE IF NOT EXISTS episodes (
    id UUID PRIMARY KEY,
    slug VARCHAR(120) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    subtitle TEXT NOT NULL,
    is_official BOOLEAN NOT NULL DEFAULT TRUE,
    definition_json TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE IF NOT EXISTS episode_sessions (
    id UUID PRIMARY KEY,
    episode_id UUID NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
    client_token VARCHAR(120) NOT NULL,
    attempt_number INTEGER NOT NULL DEFAULT 1,
    bank_checked BOOLEAN NOT NULL DEFAULT FALSE,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    score_pct INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS session_thread_states (
    id UUID PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES episode_sessions(id) ON DELETE CASCADE,
    thread_id VARCHAR(120) NOT NULL,
    current_node_id VARCHAR(120),
    status VARCHAR(32) NOT NULL,
    outcome VARCHAR(32),
    resolved_action_label VARCHAR(200),
    used_inspector BOOLEAN NOT NULL DEFAULT FALSE,
    messages_json TEXT NOT NULL,
    sms_triggered BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    UNIQUE(session_id, thread_id)
);

CREATE TABLE IF NOT EXISTS case_outcomes (
    id UUID PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES episode_sessions(id) ON DELETE CASCADE,
    episode_id UUID NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
    thread_id VARCHAR(120) NOT NULL,
    case_title VARCHAR(200) NOT NULL,
    was_scam BOOLEAN NOT NULL,
    outcome VARCHAR(32) NOT NULL,
    player_succeeded BOOLEAN NOT NULL,
    attempt_number INTEGER NOT NULL,
    used_inspector BOOLEAN NOT NULL DEFAULT FALSE,
    triggers_json TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_client_episode ON episode_sessions(client_token, episode_id);
CREATE INDEX IF NOT EXISTS idx_thread_states_session ON session_thread_states(session_id);
CREATE INDEX IF NOT EXISTS idx_case_outcomes_episode ON case_outcomes(episode_id, outcome);
