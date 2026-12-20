import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Clock3, ExternalLink, Play, Share2, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Campaign } from '../../domain/campaign/types';
import { fetchCampaign, fetchCampaignInvite, fetchCampaigns, fetchJoinedCampaigns, getMyCampaign, joinCampaignInvite } from '../../infra/http/HttpCampaignAdapter';
import { fetchEpisodeCatalog, type EpisodeCatalogItem } from '../../infra/http/HttpEpisodeAdapter';
import { useAuth } from '../../shared/auth/AuthContext';
import { CampaignDetailSkeleton, CampaignListSkeleton } from '../../shared/LoadingSkeleton';
import { ShareLinks } from '../../shared/ShareLinks';

const card = 'rounded-3xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm sm:p-7';

function CampaignCard({ campaign }: { campaign: Campaign }) {
  return <Link to={`/campanhas/${campaign.slug}`} className={`${card} group transition hover:border-[var(--brand-teal)]`}>
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]"><BookOpen className="h-3.5 w-3.5"/>{campaign.official ? 'Campanha oficial' : 'Campanha da comunidade'}</span>
    <h2 className="font-display mt-3 text-xl font-extrabold">{campaign.title}</h2>
    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{campaign.description}</p>
    <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)]">Conhecer campanha <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1"/></span>
  </Link>;
}

export function CampaignListingPage() {
  const { accessToken } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [mine, setMine] = useState<Campaign[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let live = true;
    setLoading(true);
    setCampaigns([]);
    setMine([]);
    setError('');
    void Promise.allSettled([fetchCampaigns(), accessToken ? fetchJoinedCampaigns(accessToken) : Promise.resolve([])]).then(([publicResult, mineResult]) => {
      if (!live) return;
      if (publicResult.status === 'fulfilled') setCampaigns(publicResult.value.filter((item) => item.visibility === 'PUBLIC'));
      else setError('Não foi possível carregar as campanhas públicas.');
      if (mineResult.status === 'fulfilled') setMine(mineResult.value);
      else setError('Não foi possível carregar suas campanhas. Tente atualizar a página.');
    }).finally(() => {
      if (live) setLoading(false);
    });
    return () => { live = false; };
  }, [accessToken, reload]);
  if (loading) return <CampaignListSkeleton />;
  const officialCampaigns = campaigns.filter((campaign) => campaign.official);
  const communityCampaigns = campaigns.filter((campaign) => !campaign.official);
  return <div className="mx-auto max-w-4xl space-y-5">
    <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)]"><ArrowLeft className="h-4 w-4"/>Início</Link>
    <header className={card}><span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-teal)]">Praticar em família</span><h1 className="font-display mt-2 text-3xl font-extrabold">Percursos de aprendizagem</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">Campanhas guiadas para conversar, praticar e aprender juntos, no seu ritmo.</p><Link to="/simulador" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-[var(--brand-teal)] transition hover:bg-[var(--brand-teal-soft)]"><Play className="h-4 w-4"/>Começar com um episódio independente</Link></header>
    {error && <div role="alert" className="text-sm text-[var(--alert-coral)]">{error} <button type="button" onClick={() => setReload((value) => value + 1)} className="font-bold underline">Tentar novamente</button></div>}
    <section className="space-y-4">
      <h2 className="font-display text-xl font-extrabold">Campanhas oficiais</h2>
      {officialCampaigns.length
        ? <div className="grid gap-4 sm:grid-cols-2">{officialCampaigns.map((campaign) => <CampaignCard key={campaign.slug} campaign={campaign} />)}</div>
        : !error && <p className="text-sm text-[var(--ink-secondary)]">Nenhuma campanha oficial publicada no momento.</p>}
    </section>
    <section className="space-y-4">
      <h2 className="font-display text-xl font-extrabold">Campanhas da comunidade</h2>
      {communityCampaigns.length
        ? <div className="grid gap-4 sm:grid-cols-2">{communityCampaigns.map((campaign) => <CampaignCard key={campaign.slug} campaign={campaign} />)}</div>
        : !error && <p className="text-sm text-[var(--ink-secondary)]">Nenhuma campanha da comunidade publicada no momento.</p>}
    </section>
    {accessToken && <section className="space-y-4"><h2 className="font-display text-xl font-extrabold">Minhas campanhas</h2>{mine.length ? <div className="grid gap-4 sm:grid-cols-2">{mine.map((campaign) => <Link key={campaign.slug} to={`/campanhas/${encodeURIComponent(campaign.slug)}`} className={`${card} group transition hover:border-[var(--brand-teal)]`}><span className="text-xs font-bold text-[var(--brand-teal)]">{campaign.visibility === 'UNLISTED' ? 'Campanha por convite' : 'Campanha pública'}</span><h3 className="font-display mt-2 text-lg font-extrabold">{campaign.title}</h3><p className="mt-2 text-sm text-[var(--ink-secondary)]">{campaign.description}</p><span className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)]">Continuar campanha <ArrowRight className="h-4 w-4"/></span></Link>)}</div> : !error && <p className="text-sm text-[var(--ink-secondary)]">Você ainda não participa de nenhuma campanha por convite.</p>}</section>}
  </div>;
}

export function CampaignInvitePage() {
  const { token = '' } = useParams();
  const { accessToken } = useAuth();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setLoading(true); setCampaign(null); setError('');
    void fetchCampaignInvite(token).then((item) => { if (live) setCampaign(item); })
      .catch(() => { if (live) setError('Este convite é inválido ou não está mais disponível. Peça um novo link ao organizador.'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [token]);

  async function join() {
    if (!accessToken || !campaign || joining) return;
    setJoining(true); setError('');
    try {
      const joined = await joinCampaignInvite(token, accessToken);
      navigate(`/campanhas/${encodeURIComponent(joined.slug)}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível participar. Tente novamente.');
      setJoining(false);
    }
  }

  if (loading) return <CampaignDetailSkeleton />;
  return <div className="mx-auto max-w-2xl space-y-5">
    <Link to="/campanhas" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)]"><ArrowLeft className="h-4 w-4"/>Campanhas</Link>
    {campaign && <section className={card}><h1 className="font-display text-3xl font-extrabold">Convite para participar</h1><h2 className="font-display mt-4 text-xl font-bold">{campaign.title}</h2><p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">{campaign.description}</p><p className="mt-4 text-sm">Organização: <strong>{campaign.organizerName}</strong>{campaign.organizerFictional ? ' · organização fictícia' : ''}</p><p className="mt-2 text-sm text-[var(--ink-secondary)]">Para: {campaign.audience} · Cerca de {campaign.estimatedMinutes} minutos · {campaign.episodeSlugs.length} {campaign.episodeSlugs.length === 1 ? 'episódio' : 'episódios'}</p>{campaign.joined ? <Link to={`/campanhas/${encodeURIComponent(campaign.slug)}`} className="mt-6 inline-flex rounded-xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white">Continuar campanha</Link> : accessToken ? <button type="button" disabled={joining} onClick={() => void join()} className="mt-6 rounded-xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{joining ? 'Participando…' : 'Participar desta campanha'}</button> : <Link to="/entrar" state={{ from: `/convite/${encodeURIComponent(token)}` }} className="mt-6 inline-flex rounded-xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white">Entrar para participar</Link>}</section>}
    {error && <p role="alert" className="rounded-xl bg-[var(--alert-coral-soft)] p-4 text-sm font-semibold text-[var(--alert-coral)]">{error}</p>}
  </div>;
}

function readProgress(slug: string): string[] {
  try { return JSON.parse(localStorage.getItem(`naocaio_campaign_progress_${slug}`) || '[]') as string[]; } catch { return []; }
}

export function CampaignDetailPage() {
  const { accessToken, user } = useAuth();
  const { slug = '' } = useParams();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [episodes, setEpisodes] = useState<EpisodeCatalogItem[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [shareMessage, setShareMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  
  useEffect(() => {
    let live = true;
    setLoading(true);
    setCampaign(null); setError('');
    Promise.all([fetchCampaign(slug), fetchEpisodeCatalog()]).then(async ([item, catalog]) => {
      if (!live) return;
      if (item?.visibility === 'UNLISTED' && accessToken && (user?.role === 'CREATOR' || user?.role === 'MASTER')) {
        try { const owned = await getMyCampaign(accessToken, slug); if (live && owned.inviteToken) item = { ...item, inviteToken: owned.inviteToken }; } catch { /* Only the author can fetch the invite token. */ }
      }
      if (!live) return;
      setCampaign(item);
      setEpisodes(catalog);
      setDone(readProgress(slug));
    }).catch(() => { if (live) setError('Não foi possível carregar a campanha. Tente atualizar a página.'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [slug, accessToken, user?.role, reload]);

  if (loading && !campaign) return <CampaignDetailSkeleton />;
  if (!campaign) return <div role={error ? 'alert' : undefined} className="py-16 text-center text-sm text-[var(--ink-secondary)]">{error || 'Campanha não encontrada ou acesso indisponível.'}{error && <button type="button" onClick={() => setReload((value) => value + 1)} className="mx-auto mt-4 block rounded-xl bg-[var(--brand-teal)] px-5 py-3 font-bold text-white">Tentar novamente</button>}</div>;
  const activeCampaign = campaign;
  const firstSlug = activeCampaign.episodeSlugs[0];
  async function shareCampaign() {
    if (activeCampaign.visibility === 'UNLISTED' && !activeCampaign.inviteToken) return;
    const url = new URL(activeCampaign.visibility === 'UNLISTED' ? `/convite/${encodeURIComponent(activeCampaign.inviteToken!)}` : `/campanhas/${encodeURIComponent(activeCampaign.slug)}`, window.location.origin).toString();
    const shareData = { title: activeCampaign.title, text: 'Quero praticar com você como reconhecer mensagens que pedem códigos. Vamos fazer este treino curto juntos?', url };
    const nativeShare = Reflect.get(navigator, 'share') as ((data: ShareData) => Promise<void>) | undefined;
    try {
      if (nativeShare) await nativeShare.call(navigator, shareData);
      else await navigator.clipboard.writeText(`${shareData.text} ${url}`);
      setShareMessage(nativeShare ? 'Convite pronto para compartilhar.' : 'Convite copiado. Envie para alguém da sua família.');
    } catch {
      setShareMessage('Não foi possível compartilhar agora. Tente novamente.');
    }
  }
  return <div className={`mx-auto max-w-3xl space-y-5 ${campaign.visibility === 'UNLISTED' && !campaign.inviteToken ? 'campaign-share-disabled' : ''}`}>
    <Link to="/campanhas" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)]"><ArrowLeft className="h-4 w-4"/>Todas as campanhas</Link>
     <section className={card}><span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]"><ShieldCheck className="h-3.5 w-3.5"/>{campaign.official ? 'Campanha oficial' : 'Campanha da comunidade'}</span><h1 className="font-display mt-3 text-3xl font-extrabold">{campaign.title}</h1><p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">{campaign.description}</p><div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-[var(--ink-secondary)]"><span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] px-3 py-2"><Clock3 className="h-4 w-4 text-[var(--brand-teal)]"/>Cerca de {campaign.estimatedMinutes} minutos</span><span className="rounded-full bg-[var(--bg-canvas)] px-3 py-2">Para: {campaign.audience}</span></div><div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"><p className="text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">Organização</p><p className="mt-1 text-sm font-bold">{campaign.organizerName}{campaign.organizerFictional ? ' · organização fictícia' : ''}</p>{campaign.organizerFictional && <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">Este organizador é fictício e faz parte da experiência educativa.</p>}</div><div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={() => void shareCampaign()} className="inline-flex items-center gap-2 rounded-xl border border-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-[var(--brand-teal)] hover:bg-[var(--brand-teal-soft)]"><Share2 className="h-4 w-4"/>Convidar alguém da família</button><span role="status" aria-live="polite" className="text-xs text-[var(--ink-secondary)]">{shareMessage}</span></div></section>
    {(campaign.visibility === 'PUBLIC' || campaign.inviteToken) && <section aria-label="Compartilhar campanha" className={card}><h2 className="font-display mb-3 text-lg font-extrabold">Envie este treino para alguém</h2><ShareLinks url={campaign.visibility === 'UNLISTED' ? `/convite/${encodeURIComponent(campaign.inviteToken!)}` : `/campanhas/${encodeURIComponent(campaign.slug)}`} title={campaign.title} message="Vamos praticar juntos como reconhecer mensagens suspeitas?" showNative={false} /></section>}
    <section className={card}><h2 className="font-display text-lg font-extrabold">O que você vai praticar</h2><ul className="mt-3 space-y-2">{campaign.learningGoals.map((goal) => <li key={goal} className="flex gap-2 text-sm leading-relaxed"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-teal)]"/>{goal}</li>)}</ul></section>
    <section className={card}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-extrabold">Seu percurso</h2><span className="text-xs font-semibold text-[var(--ink-secondary)]">{done.length} de {campaign.episodeSlugs.length} episódios concluídos</span></div><ol className="mt-4 space-y-3">{campaign.episodeSlugs.map((episodeSlug, index) => { const episode = episodes.find((item) => item.slug === episodeSlug); const completed = done.includes(episodeSlug); return <li key={episodeSlug} className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-extrabold text-[var(--brand-teal)]">{completed ? '✓' : index + 1}</span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{episode?.title ?? `Episódio ${index + 1}`}</p><p className="text-xs text-[var(--ink-secondary)]">{completed ? 'Concluído' : 'Pronto para praticar'}</p></div>{!completed && <Link aria-label={`Começar episódio ${episode?.title ?? index + 1}`} to={`/simulador?episode=${encodeURIComponent(episodeSlug)}&campaign=${encodeURIComponent(campaign.slug)}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-3 py-2 text-xs font-bold text-white"><Play className="h-3.5 w-3.5"/><span className="hidden sm:inline">Começar</span></Link>}</li>; })}</ol>{firstSlug && !done.includes(firstSlug) && <Link to={`/simulador?episode=${encodeURIComponent(firstSlug)}&campaign=${encodeURIComponent(campaign.slug)}`} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand-teal)] px-5 py-3.5 text-sm font-bold text-white sm:w-auto"><Play className="h-4 w-4"/>Começar primeiro episódio</Link>}</section>
    <section className={card}><h2 className="font-display text-lg font-extrabold">Fontes para saber mais</h2><ul className="mt-3 space-y-2">{campaign.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand-teal)] underline">{source.organization} — {source.title}<ExternalLink className="h-3.5 w-3.5"/><span className="sr-only">(abre em nova aba)</span></a></li>)}</ul></section>
  </div>;
}
