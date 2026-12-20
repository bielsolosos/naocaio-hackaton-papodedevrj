import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BarChart3, BookOpen, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CommunityAnalyticsSummary } from '../../domain/analytics/types';
import { fetchCommunityAnalytics } from '../../infra/http/HttpAnalyticsAdapter';
import { fetchCommunityFeed, type CommunityEpisodeFeedItem } from '../../infra/http/HttpEpisodeAdapter';
import { fetchCampaigns } from '../../infra/http/HttpCampaignAdapter';
import type { Campaign } from '../../domain/campaign/types';
import { CommunityPageSkeleton } from '../../shared/LoadingSkeleton';
import { useAuth } from '../../shared/auth/AuthContext';
import { useTelemetryConsent } from '../../shared/consent/TelemetryConsentContext';

const section = 'rounded-3xl border border-[var(--border-subtle)] bg-white p-5 sm:p-7';

export function CommunityStatsView() {
  const { user } = useAuth();
  const { openPreferences } = useTelemetryConsent();
  const [summary, setSummary] = useState<CommunityAnalyticsSummary | null>(null);
  const [feed, setFeed] = useState<CommunityEpisodeFeedItem[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [errors, setErrors] = useState({ summary: false, feed: false, campaigns: false });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [statsResult, feedResult, campaignsResult] = await Promise.allSettled([
      fetchCommunityAnalytics(), fetchCommunityFeed(), fetchCampaigns(),
    ]);
    setSummary(statsResult.status === 'fulfilled' ? statsResult.value.data : null);
    setFeed(feedResult.status === 'fulfilled' ? feedResult.value : []);
    setCampaigns(campaignsResult.status === 'fulfilled' ? campaignsResult.value : []);
    setErrors({
      summary: statsResult.status === 'rejected',
      feed: feedResult.status === 'rejected',
      campaigns: campaignsResult.status === 'rejected',
    });
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (loading && !summary) return <CommunityPageSkeleton />;

  const hasResults = Boolean(summary && summary.totalDecisions > 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-extrabold text-[var(--ink-primary)] sm:text-4xl">Resultados dos treinos</h1>
          <p className="mt-2 text-base leading-relaxed text-[var(--ink-secondary)]">Veja como as pessoas decidiram nos episódios simulados. Estes números mostram desempenho dentro do NãoCaio, não redução de golpes fora dele.</p>
        </div>
        <button type="button" disabled={loading} onClick={() => void load()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-sm font-bold text-[var(--ink-primary)] hover:border-[var(--brand-teal)] disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Atualizar
        </button>
      </header>

      {errors.summary ? (
        <section role="alert" className={section}>
          <h2 className="font-display text-xl font-bold">Não conseguimos carregar os resultados</h2>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">Confira sua conexão e tente novamente. Nenhum dado de demonstração foi usado no lugar dos resultados.</p>
          <button type="button" onClick={() => void load()} className="mt-4 rounded-xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white">Tentar novamente</button>
        </section>
      ) : (
        <>
          <section aria-labelledby="overview-title" className={section}>
            <h2 id="overview-title" className="font-display text-xl font-extrabold">Visão geral</h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">As taxas são calculadas a partir das decisões registradas nos treinos.</p>
            {!hasResults ? (
              <p className="mt-6 rounded-2xl bg-[var(--bg-canvas)] p-5 text-base text-[var(--ink-secondary)]">Ainda não há decisões concluídas. <Link to="/campanhas" className="font-bold text-[var(--brand-teal)] underline">Escolha um treino</Link> para começar.</p>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border-t-2 border-[var(--brand-teal)] pt-3">
                  <p className="text-sm font-semibold text-[var(--ink-secondary)]">Partidas concluídas</p>
                  <p className="font-display mt-1 text-3xl font-extrabold tabular-nums">{summary!.sessionsCompleted.toLocaleString('pt-BR')} <span className="text-lg font-semibold text-[var(--ink-secondary)]">/ {summary!.sessionsStarted.toLocaleString('pt-BR')}</span></p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">{summary!.sessionCompletionRatePercentage}% das partidas iniciadas chegaram ao Dossiê.</p>
                </div>
                <div className="border-t-2 border-[var(--brand-teal)] pt-3">
                  <p className="text-sm font-semibold text-[var(--ink-secondary)]">Decisões concluídas</p>
                  <p className="font-display mt-1 text-3xl font-extrabold tabular-nums">{summary!.totalDecisions.toLocaleString('pt-BR')}</p>
                </div>
                <div className="border-t-2 border-[var(--brand-teal)] pt-3">
                  <p className="text-sm font-semibold text-[var(--ink-secondary)]">Acertos no simulador</p>
                  <p className="font-display mt-1 text-3xl font-extrabold tabular-nums">{summary!.overallSuccessRatePercentage}%</p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">Primeira {summary!.firstAttemptSuccessPercentage === null ? '—' : `${summary!.firstAttemptSuccessPercentage}%`} · Rejogadas {summary!.retrySuccessPercentage === null ? '—' : `${summary!.retrySuccessPercentage}%`}</p>
                </div>
                <div className="border-t-2 border-[var(--brand-teal)] pt-3">
                  <p className="text-sm font-semibold text-[var(--ink-secondary)]">Pistas abertas com a lupa</p>
                  <p className="font-display mt-1 text-3xl font-extrabold tabular-nums">{summary!.inspectedDecisions.toLocaleString('pt-BR')}</p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">Em decisões concluídas.</p>
                </div>
              </div>
            )}
          </section>

          <section aria-labelledby="privacy-title" className={section}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="privacy-title" className="font-display text-xl font-extrabold">Quem aparece nestes números</h2>
              <button
                type="button"
                onClick={openPreferences}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-bold text-[var(--ink-primary)] hover:border-[var(--brand-teal)]"
              >
                Ajustar minha escolha
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
              Estes resultados vêm de treinamentos em que a pessoa autorizou o uso anônimo das decisões. Não há nome,
              e-mail, telefone ou CPF: apenas o que foi decidido, somado ao das outras pessoas. Quem prefere não
              autorizar joga normalmente e as suas decisões não entram nas estatísticas.
            </p>
          </section>

          {hasResults && <section aria-labelledby="cases-title" className={section}>
            <div className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-[var(--brand-teal)]" aria-hidden="true" /><h2 id="cases-title" className="font-display text-xl font-extrabold">Resultado por caso simulado</h2></div>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">Cada linha mostra o percentual de acertos e o número de decisões naquele caso e revisão.</p>
            {summary!.cases.length ? <ul className="mt-5 divide-y divide-[var(--border-subtle)]">{summary!.cases.map((item) => (
              <li key={`${item.episodeId}-${item.episodeRevision}-${item.threadId}`} className="py-5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0"><h3 className="font-display text-base font-bold break-words">{item.caseTitle}</h3><p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{item.wasScam ? 'Golpe simulado' : 'Mensagem legítima'} · revisão {item.episodeRevision} · {item.totalDecisions.toLocaleString('pt-BR')} decisões</p></div>
                  <div className="text-right"><strong className="block text-lg tabular-nums text-[var(--brand-teal)]">{item.successRatePercentage}% de acertos</strong><span className="text-xs text-[var(--ink-secondary)]">{item.inspectedDecisions} {item.inspectedDecisions === 1 ? 'pista aberta' : 'pistas abertas'}</span></div>
                </div>
                <div aria-hidden="true" className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--bg-canvas)]"><div className="h-full rounded-full bg-[var(--brand-teal)]" style={{ width: `${Math.max(0, Math.min(100, item.successRatePercentage))}%` }} /></div>
              </li>
            ))}</ul> : <p className="mt-5 text-sm text-[var(--ink-secondary)]">Ainda não há detalhes por caso disponíveis.</p>}
          </section>}
        </>
      )}

      <section aria-labelledby="campaigns-title" className={section}>
        <div className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-[var(--brand-teal)]" aria-hidden="true" /><h2 id="campaigns-title" className="font-display text-xl font-extrabold">Campanhas para praticar</h2></div>
        {errors.campaigns ? <p role="alert" className="mt-4 text-sm text-[var(--ink-secondary)]">Não conseguimos carregar as campanhas. <button type="button" onClick={() => void load()} className="font-bold text-[var(--brand-teal)] underline">Tentar novamente</button></p> : campaigns.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{campaigns.map((campaign) => <Link key={campaign.slug} to={`/campanhas/${encodeURIComponent(campaign.slug)}`} className="rounded-2xl bg-[var(--bg-canvas)] p-4 hover:bg-[var(--brand-teal-soft)]/40"><h3 className="font-display font-bold">{campaign.title}</h3><p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">{campaign.description}</p><span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-teal)]">Ver percurso <ArrowRight className="h-4 w-4" aria-hidden="true" /></span></Link>)}</div> : <p className="mt-4 text-sm text-[var(--ink-secondary)]">Nenhuma campanha pública disponível no momento.</p>}
      </section>

      <section aria-labelledby="community-title" className={section}>
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="community-title" className="font-display text-xl font-extrabold">Episódios da comunidade</h2>{(user?.role === 'CREATOR' || user?.role === 'MASTER') && <Link to="/builder" className="text-sm font-bold text-[var(--brand-teal)] underline">Criar novo cenário no Builder</Link>}</div>
        {errors.feed ? <p role="alert" className="mt-4 text-sm text-[var(--ink-secondary)]">Não conseguimos carregar os episódios. <button type="button" onClick={() => void load()} className="font-bold text-[var(--brand-teal)] underline">Tentar novamente</button></p> : feed.length ? <ul className="mt-4 space-y-3">{feed.map((episode) => <li key={episode.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--bg-canvas)] p-4"><div className="min-w-0 flex-1"><p className="text-xs font-bold text-[var(--brand-teal)]">{episode.official ? 'Oficial' : 'Comunidade'} · por {episode.authorDisplayName}</p><h3 className="font-display mt-1 text-base font-bold">{episode.title}</h3><p className="text-sm text-[var(--ink-secondary)]">{episode.subtitle}</p><p className="mt-2 text-xs text-[var(--ink-secondary)]">{episode.totalPlays.toLocaleString('pt-BR')} jogadas · {episode.averageScorePercentage}% de acertos em média</p></div><Link to={`/simulador?episode=${encodeURIComponent(episode.slug)}`} className="inline-flex min-h-11 items-center rounded-xl bg-[var(--brand-teal)] px-4 py-2 text-sm font-bold text-white">Jogar</Link></li>)}</ul> : <p className="mt-4 text-sm text-[var(--ink-secondary)]">Nenhum episódio público da comunidade disponível por enquanto.</p>}
      </section>
    </div>
  );
}
