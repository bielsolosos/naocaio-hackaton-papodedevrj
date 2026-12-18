import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Lock, Play, RefreshCw, ShieldCheck, TrendingUp, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CommunityAnalyticsSummary } from '../../domain/analytics/types';
import { fetchCommunityAnalytics } from '../../infra/http/HttpAnalyticsAdapter';
import {
  fetchCommunityFeed,
  type CommunityEpisodeFeedItem,
} from '../../infra/http/HttpEpisodeAdapter';
import { useAuth } from '../../shared/auth/AuthContext';
import { fetchCampaigns } from '../../infra/http/HttpCampaignAdapter';
import type { Campaign } from '../../domain/campaign/types';
import { CommunityPageSkeleton } from '../../shared/LoadingSkeleton';

export function CommunityStatsView() {
  const { isAuthenticated, user } = useAuth();
  const [summary, setSummary] = useState<CommunityAnalyticsSummary | null>(null);
  const [feed, setFeed] = useState<CommunityEpisodeFeedItem[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [source, setSource] = useState<'api' | 'mock'>('api');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [res, feedItems] = await Promise.all([
        fetchCommunityAnalytics(),
        fetchCommunityFeed(),
      ]);
      setSummary(res.data);
      setSource(res.source);
      setFeed(feedItems);
      setCampaigns(await fetchCampaigns());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !summary) {
    return <CommunityPageSkeleton />;
  }

  if (!summary) return null;

  const evolutionDelta =
    summary.firstAttemptSuccessPercentage !== null && summary.retrySuccessPercentage !== null
      ? summary.retrySuccessPercentage - summary.firstAttemptSuccessPercentage
      : null;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
              <BarChart3 className="h-3.5 w-3.5" />
              Telemetria 100% Anônima (Zero dados pessoais)
            </span>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-[var(--ink-primary)]">
              Painel de Impacto da Comunidade
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`font-mono-code rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                source === 'api'
                  ? 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {source === 'api' ? 'Dados ao vivo · API' : 'Dados de demonstração · offline'}
            </span>
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:border-[var(--brand-teal)]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-secondary)]">Decisões registradas</p>
            <p className="font-display mt-1 text-3xl font-extrabold text-[var(--ink-primary)]">
              {summary.totalDecisions}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-secondary)]">Taxa de acerto geral</p>
            <p className="font-display mt-1 text-3xl font-extrabold text-[var(--brand-teal)]">
              {summary.overallSuccessRatePercentage}%
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-1 text-xs font-semibold text-[var(--ink-secondary)]">
              <TrendingUp className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
              <span>1ª tentativa vs. Rejogada</span>
            </div>
            {summary.firstAttemptSuccessPercentage !== null ? (
              <p className="font-display mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
                {summary.firstAttemptSuccessPercentage}% →{' '}
                <span className="text-[var(--brand-teal)]">
                  {summary.retrySuccessPercentage !== null
                    ? `${summary.retrySuccessPercentage}%`
                    : '—'}
                </span>
                {evolutionDelta !== null && evolutionDelta > 0 && (
                  <span className="ml-1.5 text-xs font-bold text-[var(--brand-teal)]">
                    (+{evolutionDelta}%)
                  </span>
                )}
              </p>
            ) : (
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                Jogue pelo menos uma partida para gerar métricas.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Per-case breakdown */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs">
        <h3 className="font-display text-lg font-extrabold text-[var(--ink-primary)]">
          Desempenho por Cenário
        </h3>
        {summary.cases.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--ink-secondary)]">
            Nenhuma decisão concluída ainda no banco. Jogue o episódio no Simulador e volte aqui!
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {summary.cases.map((item) => (
              <div
                key={`${item.episodeId}-${item.threadId}`}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--ink-secondary)]">
                      {item.wasScam ? 'Golpe Simulado' : 'Mensagem Legítima'} · v{item.episodeRevision} ·{' '}
                      {item.totalDecisions} decisão(ões)
                    </span>
                    <p className="font-display text-base font-bold text-[var(--ink-primary)]">
                      {item.caseTitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {item.successRatePercentage}% de acerto
                  </span>
                </div>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-black/10">
                  <div
                    className="h-full origin-left rounded-full bg-[var(--brand-teal)] transition-transform duration-300"
                    style={{ transform: `scaleX(${item.successRatePercentage / 100})` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-[var(--brand-teal)]"/><h3 className="font-display text-lg font-extrabold text-[var(--ink-primary)]">Campanhas para praticar em família</h3></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{campaigns.map((campaign) => <Link key={campaign.slug} to={`/campanhas/${campaign.slug}`} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition hover:border-[var(--brand-teal)]"><p className="font-display font-bold">{campaign.title}</p><p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">{campaign.description}</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-teal)]">Ver percurso <Play className="h-3 w-3"/></span></Link>)}</div>
      </section>

      {/* Feed & Leaderboard da Comunidade */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[var(--brand-teal)]" />
            <h3 className="font-display text-lg font-extrabold text-[var(--ink-primary)]">
              Feed & Leaderboard da Comunidade
            </h3>
          </div>
          {(user?.role === 'CREATOR' || user?.role === 'MASTER') && (
            <Link
              to="/builder"
              className="text-xs font-bold text-[var(--brand-teal)] hover:underline"
            >
              + Criar novo cenário no Builder
            </Link>
          )}
        </div>

        <div className="mt-4 space-y-3">
          {feed.map((ep, idx) => {
            const locked = !ep.official && !isAuthenticated;
            return (
              <div
                key={ep.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="rounded-full bg-[var(--ink-primary)] px-2 py-0.5 text-white">
                      #{idx + 1}
                    </span>
                    <span className="text-[var(--brand-teal)]">
                      {ep.official ? 'Oficial' : 'Comunidade'} · por {ep.authorDisplayName}
                    </span>
                  </div>
                  <p className="font-display mt-1 text-base font-bold text-[var(--ink-primary)]">
                    {ep.title}
                  </p>
                  <p className="text-xs text-[var(--ink-secondary)]">{ep.subtitle}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right text-xs">
                    <p className="font-bold text-[var(--ink-primary)]">{ep.totalPlays} jogadas</p>
                    <p className="text-[11px] text-[var(--ink-secondary)]">
                      média {ep.averageScorePercentage}%
                    </p>
                  </div>

                  <Link
                    to={
                      locked
                        ? '/entrar'
                        : `/simulador?episode=${encodeURIComponent(ep.slug)}`
                    }
                    state={locked ? { from: `/simulador?episode=${encodeURIComponent(ep.slug)}` } : undefined}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
                  >
                    {locked ? <Lock className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{locked ? 'Entrar para jogar' : 'Jogar'}</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
