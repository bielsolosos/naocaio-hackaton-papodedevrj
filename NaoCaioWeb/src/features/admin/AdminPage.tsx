import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchCommunityFeed, type CommunityEpisodeFeedItem } from '../../infra/http/HttpEpisodeAdapter';
import { fetchAdminOverview, promoteEpisodeToOfficial, type AdminOverview } from '../../infra/http/HttpAdminAdapter';
import { useAuth } from '../../shared/auth/AuthContext';

export function AdminPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [episodes, setEpisodes] = useState<CommunityEpisodeFeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [stats, feed] = await Promise.all([fetchAdminOverview(), fetchCommunityFeed()]);
      setOverview(stats);
      setEpisodes(feed);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Não foi possível abrir a curadoria.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'MASTER') void load();
  }, [load, user?.role]);

  async function promote(episode: CommunityEpisodeFeedItem) {
    setBusyId(episode.id);
    setError('');
    setNotice('');
    try {
      await promoteEpisodeToOfficial(episode.id);
      setEpisodes((current) => current.map((item) => item.id === episode.id ? { ...item, official: true, authorDisplayName: 'Equipe NãoCaio' } : item));
      setNotice(`“${episode.title}” agora aparece como cenário oficial.`);
    } catch (promoteError) {
      setError(promoteError instanceof Error ? promoteError.message : 'Não foi possível promover o cenário.');
    } finally {
      setBusyId(null);
    }
  }

  if (user?.role !== 'MASTER') {
    return (
      <section className="mx-auto max-w-xl rounded-3xl border border-[var(--border-subtle)] bg-white p-7 text-center shadow-sm">
        <ShieldCheck className="mx-auto h-9 w-9 text-[var(--brand-teal)]" />
        <h1 className="font-display mt-3 text-xl font-extrabold">Área de curadoria</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
          Esta área é reservada à equipe NãoCaio. Você pode continuar treinando ou explorar os cenários públicos.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link to="/simulador" className="rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white">Treinar</Link>
          <Link to="/estatisticas" className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-bold">Comunidade</Link>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
          <ShieldCheck className="h-3.5 w-3.5" />Área MASTER
        </span>
        <h1 className="font-display mt-3 text-2xl font-extrabold">Curadoria de cenários</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
          Revise os cenários públicos da comunidade e destaque os que devem fazer parte do catálogo oficial.
          Promover um cenário altera o selo e a autoria exibidos no catálogo.
        </p>
        {overview && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[var(--bg-canvas)] p-4"><p className="text-xs font-semibold text-[var(--ink-secondary)]">Versões no sistema</p><p className="font-display mt-1 text-2xl font-extrabold">{overview.episodes}</p></div>
            <div className="rounded-2xl bg-[var(--bg-canvas)] p-4"><p className="text-xs font-semibold text-[var(--ink-secondary)]">Versões da comunidade</p><p className="font-display mt-1 text-2xl font-extrabold">{overview.communityEpisodes}</p></div>
          </div>
        )}
      </section>

      {error && <div role="alert" className="rounded-2xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)] px-4 py-3 text-sm font-semibold text-[var(--alert-coral)]">{error}</div>}
      {notice && <div role="status" className="rounded-2xl bg-[var(--brand-teal-soft)] px-4 py-3 text-sm font-semibold text-[var(--brand-teal)]">{notice}</div>}

      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold">Cenários públicos</h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">Apenas episódios já publicados com visibilidade Comunidade.</p>
          </div>
          {loading && <LoaderCircle className="h-4 w-4 animate-spin text-[var(--brand-teal)]" aria-label="Carregando" />}
        </div>
        {!loading && episodes.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-[var(--bg-canvas)] p-4 text-sm text-[var(--ink-secondary)]">Nenhum cenário público para revisar no momento.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {episodes.map((episode) => (
              <article key={episode.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className={`rounded-full px-2 py-0.5 ${episode.official ? 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]' : 'bg-white text-[var(--ink-secondary)]'}`}>
                      {episode.official ? 'Oficial' : 'Comunidade'}
                    </span>
                    <span className="text-[var(--ink-secondary)]">por {episode.authorDisplayName}</span>
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold">{episode.title}</h3>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{episode.subtitle}</p>
                  <p className="mt-2 text-[11px] text-[var(--ink-secondary)]">{episode.totalPlays} jogadas · {episode.completedPlays} concluídas</p>
                </div>
                {episode.official ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-teal-soft)] px-3 py-2 text-xs font-bold text-[var(--brand-teal)]"><CheckCircle2 className="h-4 w-4" />No catálogo oficial</span>
                ) : (
                  <button type="button" disabled={busyId !== null} onClick={() => void promote(episode)} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-3.5 py-2.5 text-xs font-bold text-white disabled:opacity-50">
                    {busyId === episode.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                    Promover a oficial
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
