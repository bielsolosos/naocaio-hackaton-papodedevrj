import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Lock, Plus, Save, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Campaign, CampaignSource, CampaignWriteRequest } from '../../domain/campaign/types';
import { createCampaignDraft, getMyCampaign, listMyCampaigns, publishCampaignDemo, updateCampaignDraft } from '../../infra/http/HttpCampaignAdapter';
import { listMyBuilderTemplates } from '../../infra/http/HttpBuilderAdapter';
import { fetchEpisodeCatalog, type EpisodeCatalogItem } from '../../infra/http/HttpEpisodeAdapter';
import { useAuth } from '../../shared/auth/AuthContext';
import { useUnsavedChangesGuard } from '../../shared/hooks/useUnsavedChangesGuard';

const blank = (): CampaignWriteRequest => ({
  visibility: 'PUBLIC',
  slug: '', title: '', description: '', audience: '', organizerName: '', organizerFictional: true,
  estimatedMinutes: 10, episodeSlugs: [], sources: [], learningGoals: [], official: false,
});
const field = 'mt-1 block w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2.5 text-sm text-[var(--ink-primary)]';
const section = 'rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6';

export function CampaignBuilderPage() {
  const { isAuthenticated, accessToken, user } = useAuth();
  const [form, setForm] = useState<CampaignWriteRequest>(blank);
  const [selected, setSelected] = useState<Campaign | null>(null);
  const [mine, setMine] = useState<Campaign[]>([]);
  const [catalog, setCatalog] = useState<EpisodeCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const { confirmDiscard } = useUnsavedChangesGuard(dirty);
  const authorized = Boolean(isAuthenticated && accessToken && (user?.role === 'CREATOR' || user?.role === 'MASTER'));

  const refresh = useCallback(async (token: string) => {
    setMine(await listMyCampaigns(token));
  }, []);

  useEffect(() => {
    if (!authorized || !accessToken) return;
    let active = true;
    Promise.all([listMyCampaigns(accessToken), fetchEpisodeCatalog(), listMyBuilderTemplates(accessToken)])
      .then(([campaigns, episodes, templates]) => {
        if (!active) return;
        setMine(campaigns);
        const official = episodes.filter((episode) => episode.official);
        const known = new Set(official.map((episode) => episode.slug));
        const ownPublished = (templates ?? [])
          .filter((item) => item.status === 'PUBLISHED' && item.visibility !== 'PRIVATE' && !known.has(item.slug))
          .filter((item, index, all) => all.findIndex((other) => other.slug === item.slug) === index)
          .map((item) => ({ id: item.id, slug: item.slug, title: item.title, subtitle: item.subtitle, official: false }));
        setCatalog([...official, ...ownPublished]);
      })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar suas campanhas.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authorized, accessToken]);

  if (!isAuthenticated || !accessToken) return <div className={section}><Lock className="h-7 w-7 text-[var(--brand-teal)]"/><h1 className="font-display mt-3 text-2xl font-extrabold">Criar campanhas</h1><p className="mt-2 text-sm">Entre na sua conta para montar uma campanha.</p><Link to="/entrar" state={{ from: '/builder/campanhas' }} className="mt-4 inline-block font-bold text-[var(--brand-teal)] underline">Entrar para criar</Link></div>;
  if (!authorized) return <div className={section}><Lock className="h-7 w-7 text-[var(--alert-coral)]"/><h1 className="font-display mt-3 text-2xl font-extrabold">Acesso de Construtor Pendente (IAM)</h1><p className="mt-2 text-sm">Apenas contas CREATOR ou MASTER podem criar e publicar campanhas.</p><Link to="/builder" className="mt-4 inline-block font-bold text-[var(--brand-teal)] underline">Voltar ao Builder</Link></div>;

  const update = (patch: Partial<CampaignWriteRequest>) => {
    setForm((previous) => ({ ...previous, ...patch }));
    setDirty(true);
    setMessage('');
  };
  const setSource = (index: number, patch: Partial<CampaignSource>) => update({ sources: form.sources.map((item, position) => position === index ? { ...item, ...patch } : item) });
  const moveEpisode = (index: number, direction: number) => {
    const items = [...form.episodeSlugs];
    [items[index], items[index + direction]] = [items[index + direction], items[index]];
    update({ episodeSlugs: items });
  };

  async function load(slug: string) {
    if (!accessToken) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const campaign = await getMyCampaign(accessToken, slug);
      setSelected(campaign);
       setForm({ visibility: campaign.visibility, slug: campaign.slug, title: campaign.title, description: campaign.description, audience: campaign.audience, organizerName: campaign.organizerName, organizerFictional: campaign.organizerFictional, estimatedMinutes: campaign.estimatedMinutes, episodeSlugs: [...campaign.episodeSlugs], sources: campaign.sources.map((source) => ({ ...source })), learningGoals: [...campaign.learningGoals], official: campaign.official });
      setDirty(false);
      setMessage(`Campanha “${campaign.title}” carregada.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível carregar a campanha.'); }
    finally { setBusy(false); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken || selected?.published) return;
    setError(''); setMessage('');
    const officialCampaign = Boolean(user?.role === 'MASTER' && form.official);
    const selectable = catalog.filter((item) => !officialCampaign || item.official);
    const validSlugs = new Set(selectable.map((item) => item.slug));
    if (!form.episodeSlugs.length || form.episodeSlugs.some((slug) => !validSlugs.has(slug))) {
      setError(officialCampaign
        ? 'Campanha oficial aceita apenas episódios oficiais publicados.'
        : 'Escolha ao menos um episódio disponível: oficial ou publicado por você.'); return;
    }
    if (!form.learningGoals.length || form.learningGoals.some((goal) => !goal.trim())) {
      setError('Preencha ao menos um objetivo de aprendizagem.'); return;
    }
    if (form.sources.some((source) => !source.title.trim() || !source.organization.trim() || !source.url.trim())) {
      setError('Preencha título, organização e endereço de cada fonte.'); return;
    }
    setBusy(true);
    try {
      const request: CampaignWriteRequest = {
        ...form, slug: form.slug.trim(), title: form.title.trim(), description: form.description.trim(),
        audience: form.audience.trim(), organizerName: form.organizerName.trim(),
        sources: form.sources.map((source) => ({ title: source.title.trim(), organization: source.organization.trim(), url: source.url.trim() })),
        learningGoals: form.learningGoals.map((goal) => goal.trim()),
      };
      const saved = selected ? await updateCampaignDraft(accessToken, selected.slug, request) : await createCampaignDraft(accessToken, request);
      setSelected(saved); setForm(request); setDirty(false);
      setMessage(`Rascunho “${saved.title}” salvo.`);
      await refresh(accessToken);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar o rascunho.'); }
    finally { setBusy(false); }
  }

  async function publish() {
    if (!accessToken || !selected || selected.published || dirty) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const published = await publishCampaignDemo(accessToken, selected.slug);
      setSelected(published);
      setMessage(`Campanha “${published.title}” publicada.`);
      await refresh(accessToken);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível publicar a campanha.'); }
    finally { setBusy(false); }
  }

  return <div className="mx-auto max-w-4xl space-y-5">
    <Link to="/builder" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)]"><ArrowLeft className="h-4 w-4"/>Builder de episódios</Link>
     <header className={section}><h1 className="font-display text-2xl font-extrabold">Montar campanha</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">Organize episódios oficiais publicados em um percurso. Campanhas públicas podem ser acessadas por todos; campanhas por convite exigem conta e inscrição.</p></header>
    <div role="note" className="rounded-2xl border border-[var(--clue-amber)] bg-[var(--clue-amber-soft)] p-5 text-sm font-semibold leading-relaxed text-[var(--ink-primary)]">Uma campanha aceita episódios oficiais ou de sua própria autoria. Para jogar sem cadastro, a pessoa precisa abrir pelo link da campanha; campanhas oficiais (perfil MASTER) ficam abertas a todos.</div>
    {error && <p role="alert" className="rounded-xl bg-[var(--alert-coral-soft)] p-4 text-sm font-semibold text-[var(--alert-coral)]">{error}</p>}
    {message && <p role="status" className="rounded-xl bg-[var(--brand-teal-soft)] p-4 text-sm font-semibold text-[var(--brand-teal-dark)]">{message}</p>}
    <section className={section}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-lg font-extrabold">Minhas campanhas</h2><button type="button" disabled={busy} onClick={() => confirmDiscard(() => { setSelected(null); setForm(blank()); setDirty(false); setError(''); setMessage(''); })} className="rounded-xl border border-[var(--brand-teal)] px-3 py-2 text-sm font-bold text-[var(--brand-teal)] disabled:opacity-50">Nova campanha</button></div>{loading ? <p className="mt-4 text-sm">Carregando campanhas…</p> : mine.length ? <ul className="mt-4 space-y-2">{mine.map((item) => <li key={item.slug} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--bg-canvas)] p-3"><span className="text-sm font-semibold">{item.title} <span className="font-normal text-[var(--ink-secondary)]">· {item.published ? 'Publicada' : 'Rascunho'}</span></span><button type="button" disabled={busy} onClick={() => confirmDiscard(() => { void load(item.slug); })} className="text-sm font-bold text-[var(--brand-teal)] underline disabled:opacity-50">{item.published ? 'Ver' : 'Editar'}</button></li>)}</ul> : <p className="mt-4 text-sm text-[var(--ink-secondary)]">Nenhuma campanha criada ainda.</p>}</section>
    <form onSubmit={(event) => void save(event)} className="space-y-5">
      <fieldset disabled={busy || loading || Boolean(selected?.published)} className="space-y-5 disabled:opacity-70">
        <section className={section}><h2 className="font-display text-lg font-extrabold">Apresentação</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">
           <label className="text-sm font-semibold">Visibilidade<select className={field} value={form.visibility} onChange={(event) => update({ visibility: event.target.value as CampaignWriteRequest['visibility'] })}><option value="PUBLIC">Pública · aparece na lista</option><option value="UNLISTED">Por convite · inscrição pelo link</option></select></label>
           <label className="text-sm font-semibold">Identificador (slug)<input className={field} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Use letras minúsculas, números e hífens" placeholder="ex: seguranca-em-familia" disabled={Boolean(selected)} value={form.slug} onChange={(event) => update({ slug: event.target.value })}/></label>
          <label className="text-sm font-semibold">Título<input className={field} required value={form.title} onChange={(event) => update({ title: event.target.value })}/></label>
          <label className="text-sm font-semibold sm:col-span-2">Descrição<textarea className={field} rows={3} required value={form.description} onChange={(event) => update({ description: event.target.value })}/></label>
          <label className="text-sm font-semibold">Público-alvo<input className={field} required value={form.audience} onChange={(event) => update({ audience: event.target.value })}/></label>
          <label className="text-sm font-semibold">Tempo estimado (minutos)<input className={field} type="number" min="1" step="1" required value={form.estimatedMinutes} onChange={(event) => update({ estimatedMinutes: Number(event.target.value) })}/></label>
          <label className="text-sm font-semibold">Nome da organização<input className={field} required value={form.organizerName} onChange={(event) => update({ organizerName: event.target.value })}/></label>
          <p className="text-sm text-[var(--ink-secondary)]">Informe uma organização fictícia e identifique-a como tal. Parcerias reais exigem verificação antes de publicar.</p>
          {user?.role === 'MASTER' && <label className="flex items-start gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" className="mt-1 h-4 w-4" checked={Boolean(form.official)} onChange={(event) => update({ official: event.target.checked })} /><span>Campanha oficial do projeto<span className="mt-0.5 block text-xs font-normal text-[var(--ink-secondary)]">Aparece como oficial, aceita apenas episódios oficiais e fica jogável sem cadastro. Exclusiva do perfil MASTER.</span></span></label>}
        </div></section>
         <section className={section}><h2 className="font-display text-lg font-extrabold">Episódios do percurso</h2><p className="mt-1 text-sm text-[var(--ink-secondary)]">Somente episódios oficiais publicados podem entrar em campanhas.</p><ul className="mt-4 space-y-2">{form.episodeSlugs.map((slug, index) => <li key={slug} className="flex items-center gap-2 rounded-xl bg-[var(--bg-canvas)] p-3"><span className="min-w-0 flex-1 text-sm font-semibold">{index + 1}. {catalog.find((item) => item.slug === slug)?.title ?? `${slug} (indisponível no catálogo)`}</span><button type="button" disabled={index === 0} onClick={() => moveEpisode(index, -1)} aria-label={`Subir ${slug}`} className="rounded-lg p-1 disabled:opacity-40"><ArrowUp className="h-4 w-4"/></button><button type="button" disabled={index === form.episodeSlugs.length - 1} onClick={() => moveEpisode(index, 1)} aria-label={`Descer ${slug}`} className="rounded-lg p-1 disabled:opacity-40"><ArrowDown className="h-4 w-4"/></button><button type="button" onClick={() => update({ episodeSlugs: form.episodeSlugs.filter((item) => item !== slug) })} aria-label={`Remover ${slug}`} className="rounded-lg p-1 text-[var(--alert-coral)]"><Trash2 className="h-4 w-4"/></button></li>)}</ul><label className="mt-4 block text-sm font-semibold">Adicionar episódio<select className={field} value="" disabled={!catalog.some((item) => !form.episodeSlugs.includes(item.slug) && (!(user?.role === 'MASTER' && form.official) || item.official))} onChange={(event) => { if (event.target.value) update({ episodeSlugs: [...form.episodeSlugs, event.target.value] }); }}><option value="">Selecione um episódio</option>{catalog.filter((item) => !form.episodeSlugs.includes(item.slug) && (!(user?.role === 'MASTER' && form.official) || item.official)).map((item) => <option key={item.slug} value={item.slug}>{item.title}{item.official ? '' : ' (seu episódio)'}</option>)}</select></label>{!catalog.length && <p className="mt-2 text-sm text-[var(--ink-secondary)]">Nenhum episódio oficial disponível no momento.</p>}</section>
        <section className={section}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-extrabold">Objetivos de aprendizagem</h2><button type="button" onClick={() => update({ learningGoals: [...form.learningGoals, ''] })} className="inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-teal)]"><Plus className="h-4 w-4"/>Adicionar objetivo</button></div><div className="mt-3 space-y-3">{form.learningGoals.map((goal, index) => <div key={index} className="flex items-end gap-2"><label className="flex-1 text-sm font-semibold">Objetivo {index + 1}<input className={field} required value={goal} onChange={(event) => update({ learningGoals: form.learningGoals.map((item, position) => position === index ? event.target.value : item) })}/></label><button type="button" aria-label={`Remover objetivo ${index + 1}`} onClick={() => update({ learningGoals: form.learningGoals.filter((_, position) => position !== index) })} className="rounded-lg p-2 text-[var(--alert-coral)]"><Trash2 className="h-4 w-4"/></button></div>)}</div></section>
        <section className={section}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-lg font-extrabold">Fontes para saber mais</h2><button type="button" onClick={() => update({ sources: [...form.sources, { title: '', organization: '', url: '' }] })} className="inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-teal)]"><Plus className="h-4 w-4"/>Adicionar fonte</button></div><div className="mt-3 space-y-4">{form.sources.map((source, index) => <div key={index} className="grid gap-3 rounded-xl bg-[var(--bg-canvas)] p-4 sm:grid-cols-2"><label className="text-sm font-semibold">Título<input className={field} required value={source.title} onChange={(event) => setSource(index, { title: event.target.value })}/></label><label className="text-sm font-semibold">Organização<input className={field} required value={source.organization} onChange={(event) => setSource(index, { organization: event.target.value })}/></label><label className="text-sm font-semibold sm:col-span-2">URL<input className={field} type="url" required value={source.url} onChange={(event) => setSource(index, { url: event.target.value })}/></label><button type="button" onClick={() => update({ sources: form.sources.filter((_, position) => position !== index) })} className="inline-flex items-center gap-1 text-sm font-bold text-[var(--alert-coral)]"><Trash2 className="h-4 w-4"/>Remover fonte {index + 1}</button></div>)}</div></section>
      </fieldset>
       <div className="flex flex-wrap items-center gap-3"><button type="submit" disabled={busy || loading || Boolean(selected?.published)} className="inline-flex items-center gap-2 rounded-xl bg-[var(--ink-primary)] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"><Save className="h-4 w-4"/>{busy ? 'Aguarde…' : 'Salvar rascunho'}</button>{selected && !selected.published && <button type="button" disabled={busy || dirty} onClick={() => void publish()} className="rounded-xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">Publicar campanha</button>}{dirty && selected && <span className="text-sm text-[var(--ink-secondary)]">Salve as alterações antes de publicar.</span>}{selected?.published && selected.visibility === 'PUBLIC' && <Link to={`/campanhas/${encodeURIComponent(selected.slug)}`} className="text-sm font-bold text-[var(--brand-teal)] underline">Ver campanha pública</Link>}</div>
       {selected?.published && selected.visibility === 'UNLISTED' && <div className={section}><h2 className="font-display text-lg font-extrabold">Link de convite</h2>{selected.inviteToken ? <><p className="mt-2 text-sm text-[var(--ink-secondary)]">Envie este link para que outras pessoas possam conhecer e participar da campanha.</p><a className="mt-3 block break-all text-sm font-bold text-[var(--brand-teal)] underline" href={`/convite/${encodeURIComponent(selected.inviteToken)}`}>{new URL(`/convite/${encodeURIComponent(selected.inviteToken)}`, window.location.origin).toString()}</a></> : <p className="mt-2 text-sm text-[var(--ink-secondary)]">O link de convite não está disponível. Reabra a campanha para tentar novamente.</p>}</div>}
    </form>
  </div>;
}
