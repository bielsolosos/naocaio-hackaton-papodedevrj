import { useCallback, useEffect, useState } from 'react';
import { Bell, Lock, Mail, Save, Shield, Users } from 'lucide-react';
import {
  fetchAdminAppConfig,
  fetchAdminEpisodes,
  fetchAdminUsers,
  inviteUsersForEpisode,
  promoteAdminEpisode,
  updateAdminAppConfig,
  updateAdminUserRole,
  updateAdminUserStatus,
  type AdminEpisodeItem,
  type AdminUserItem,
  type UserRole,
} from '../../infra/http/HttpAdminAdapter';
import { useAuth } from '../../shared/auth/AuthContext';

export function AdminPage() {
  const { user, accessToken } = useAuth();
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [episodes, setEpisodes] = useState<AdminEpisodeItem[]>([]);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [discordEnabled, setDiscordEnabled] = useState(false);
  const [invitesEnabled, setInvitesEnabled] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    if (!accessToken || user?.role !== 'MASTER') return;
    setError(null);
    try {
      const [userList, cfg, epList] = await Promise.all([
        fetchAdminUsers(accessToken),
        fetchAdminAppConfig(accessToken),
        fetchAdminEpisodes(accessToken),
      ]);
      setUsers(userList);
      setWebhookUrl(cfg.discordWebhookUrl ?? '');
      setDiscordEnabled(cfg.discordNotificationsEnabled);
      setInvitesEnabled(cfg.emailInvitesEnabled);
      setEpisodes(epList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar painel MASTER.');
    }
  }, [accessToken, user?.role]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  if (!user || !accessToken || user.role !== 'MASTER') {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-8 text-center shadow-sm">
        <Lock className="mx-auto h-8 w-8 text-[var(--alert-coral)]" />
        <h1 className="font-display mt-3 text-xl font-extrabold text-[var(--ink-primary)]">
          Acesso restrito ao perfil MASTER
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Esta área controla permissões de criadores (IAM) e webhooks operacionais da plataforma.
        </p>
      </div>
    );
  }

  async function handleSaveConfig() {
    if (!accessToken) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      await updateAdminAppConfig(accessToken, {
        discordWebhookUrl: webhookUrl,
        discordNotificationsEnabled: discordEnabled,
        emailInvitesEnabled: invitesEnabled,
      });
      setFeedback('Configuração salva em app_configs.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar configuração.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    if (!accessToken) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateAdminUserRole(accessToken, userId, role);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      setFeedback(`Permissão de ${updated.email} alterada para ${updated.role}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar permissão.');
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleActive(target: AdminUserItem) {
    if (!accessToken) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateAdminUserStatus(accessToken, target.id, !target.active);
      setUsers((prev) => prev.map((u) => (u.id === target.id ? updated : u)));
      setFeedback(`${updated.email} agora está ${updated.active ? 'ATIVO' : 'INATIVO'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar status.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePromote(episodeId: string) {
    if (!accessToken) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      await promoteAdminEpisode(accessToken, episodeId);
      setFeedback('Episódio promovido para Oficial!');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao promover episódio.');
    } finally {
      setBusy(false);
    }
  }

  async function handleInvite(episodeId: string) {
    if (!accessToken) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await inviteUsersForEpisode(accessToken, episodeId);
      setFeedback(`Convites enfileirados para "${res.slug}" (${res.queuedRecipients} usuários).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao disparar convites.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
          <Shield className="h-3.5 w-3.5" />
          Painel MASTER · IAM & Configuração Operacional
        </span>
        <h1 className="font-display mt-2 text-2xl font-extrabold text-[var(--ink-primary)]">
          Administração da Plataforma
        </h1>

        {error && (
          <div className="mt-4 rounded-2xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)] px-4 py-3 text-xs font-semibold text-[var(--alert-coral)]">
            {error}
          </div>
        )}
        {feedback && (
          <div className="mt-4 rounded-2xl bg-[var(--brand-teal-soft)]/70 px-4 py-3 text-xs font-semibold text-[var(--brand-teal)]">
            {feedback}
          </div>
        )}

        {/* Config Webhook Discord + Convites */}
        <div className="mt-5 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-[var(--ink-primary)]">
            <Bell className="h-4 w-4 text-[var(--brand-teal)]" />
            <span>Webhook Discord & Convites (`app_configs`)</span>
          </div>

          <div>
            <label className="text-xs font-bold text-[var(--ink-secondary)]">
              URL do Webhook Discord
            </label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://discord.com/api/webhooks/..."
              className="font-mono-code mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={discordEnabled}
                onChange={(e) => setDiscordEnabled(e.target.checked)}
              />
              <span>Notificar eventos da aplicação no Discord</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={invitesEnabled}
                onChange={(e) => setInvitesEnabled(e.target.checked)}
              />
              <span>Convidar usuários ativos por e-mail ao publicar novos episódios</span>
            </label>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSaveConfig()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Salvar Configuração</span>
          </button>
        </div>
      </div>

      {/* IAM: Usuários */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[var(--brand-teal)]" />
          <h2 className="font-display text-lg font-extrabold text-[var(--ink-primary)]">
            IAM — Usuários Cadastrados ({users.length})
          </h2>
        </div>

        <div className="mt-4 space-y-2.5">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs"
            >
              <div>
                <p className="font-bold text-[var(--ink-primary)]">
                  {u.displayName}{' '}
                  <span className="font-mono-code text-[11px] font-normal text-[var(--ink-secondary)]">
                    ({u.email})
                  </span>
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  Status: <strong>{u.active ? 'ATIVO' : 'INATIVO'}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={u.role}
                  disabled={busy}
                  onChange={(e) => void handleRoleChange(u.id, e.target.value as UserRole)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 font-bold"
                >
                  <option value="USER">USER (Jogador)</option>
                  <option value="CREATOR">CREATOR (Construtor)</option>
                  <option value="MASTER">MASTER (Admin)</option>
                </select>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleToggleActive(u)}
                  className={`rounded-xl px-3 py-1.5 font-bold ${
                    u.active
                      ? 'border border-[var(--alert-coral)]/40 bg-white text-[var(--alert-coral)]'
                      : 'bg-[var(--brand-teal)] text-white'
                  }`}
                >
                  {u.active ? 'Desativar' : 'Ativar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Episódios & Convites */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-[var(--brand-teal)]" />
          <h2 className="font-display text-lg font-extrabold text-[var(--ink-primary)]">
            Episódios Publicados & Convites
          </h2>
        </div>

        <div className="mt-4 space-y-2.5">
          {episodes.map((ep) => (
            <div
              key={ep.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs"
            >
              <div>
                <p className="font-bold text-[var(--ink-primary)]">
                  {ep.title}{' '}
                  <span className="font-mono-code text-[11px] font-normal text-[var(--ink-secondary)]">
                    ({ep.slug} · rev {ep.revision} · {ep.visibility})
                  </span>
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {ep.official ? 'Oficial' : `Comunidade · ${ep.authorDisplayName}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!ep.official && ep.visibility === 'PUBLIC' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePromote(ep.id)}
                    className="rounded-xl bg-[var(--ink-primary)] px-3 py-1.5 font-bold text-white"
                  >
                    Tornar Oficial
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleInvite(ep.id)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--brand-teal)] px-3 py-1.5 font-bold text-white"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Convidar usuários</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
