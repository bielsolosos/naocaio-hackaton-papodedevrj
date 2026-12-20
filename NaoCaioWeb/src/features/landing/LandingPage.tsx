import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCheck, MessageCircle, Search, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CommunityAnalyticsSummary } from '../../domain/analytics/types';
import { fetchCommunityAnalytics } from '../../infra/http/HttpAnalyticsAdapter';

const firstEpisode = '/simulador?episode=codigo-que-nao-pedi&campaign=codigos-em-familia';

function TrainingPreview() {
  return (
    <div className="landing-phone mx-auto w-full max-w-[360px] rounded-[2rem] bg-[#141824] p-1.5 shadow-2xl sm:p-2" aria-label="Prévia ilustrativa de uma conversa fictícia do treino">
      <div className="overflow-hidden rounded-[1.6rem] bg-[#efeae2]">
        <div className="flex items-center justify-between bg-[#075e54] px-4 py-3 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><MessageCircle className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <p className="text-sm font-bold">Rafa — contato novo</p>
              <p className="text-xs text-emerald-100">Conversa fictícia</p>
            </div>
          </div>
          <CheckCheck className="h-5 w-5 text-emerald-100" aria-hidden="true" />
        </div>
        <div className="space-y-3 px-4 py-6">
          <p className="max-w-[95%] rounded-2xl rounded-tl-sm bg-white p-3 text-sm leading-relaxed text-[#141824] shadow-sm">
            Oi, sou o Rafa. Chegou um código aí? Me manda rapidinho, por favor.
          </p>
          <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-[#fffbeb] p-3 text-[#573b08]">
            <Search className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="text-sm leading-snug">Pista: o SMS diz para não compartilhar o código.</p>
          </div>
        </div>
        <div className="border-t border-[#dedbd4] bg-white px-4 py-3">
          <p className="text-xs font-bold text-[#4b5565]">O que você faria?</p>
          <Link to={firstEpisode} className="mt-2 flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[#0f766e] px-3 py-2 text-sm font-bold text-[#0f766e] hover:bg-[#ccfbf1]">
            Abrir o treino e decidir <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [summary, setSummary] = useState<CommunityAnalyticsSummary | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatsLoading(true);
    setStatsError(false);
    void fetchCommunityAnalytics()
      .then(({ data }) => { if (!cancelled) setSummary(data); })
      .catch(() => { if (!cancelled) { setSummary(null); setStatsError(true); } })
      .finally(() => { if (!cancelled) setStatsLoading(false); });
    return () => { cancelled = true; };
  }, [reload]);

  return (
    <div className="space-y-10 pb-10 sm:space-y-14">
      <section className="overflow-hidden rounded-[1.75rem] bg-[#0d4b48] text-white sm:rounded-[2.5rem]">
        <div className="grid items-center gap-8 px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-[1fr_0.9fr] lg:gap-10 lg:px-14">
          <div className="max-w-xl">
            <h1 className="font-display max-w-[15ch] text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Um pedido de código. Uma decisão sua.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-teal-50 sm:text-lg">
              No NãoCaio, você usa um celular simulado, investiga mensagens e escolhe como agir. No fim, um Dossiê mostra as pistas — sem culpa se errar.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-teal-100">As conversas e as pessoas são fictícias. As orientações vêm de fontes públicas.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to={firstEpisode} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-base font-bold text-[#0d4b48] hover:bg-teal-50">
                Quero praticar agora <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link to="/campanhas/codigos-em-familia" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/70 px-5 py-3 text-base font-bold text-white hover:bg-white/10">
                Quero convidar alguém
              </Link>
            </div>
            <p className="mt-4 text-sm text-teal-100">O primeiro treino é gratuito e não exige conta.</p>
          </div>
          <div className="relative lg:py-3">
            <TrainingPreview />
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works" className="mx-auto max-w-4xl">
        <h2 id="how-it-works" className="font-display text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">Como funciona o treino</h2>
        <ol className="mt-6 grid gap-5 sm:grid-cols-3 sm:gap-7">
          <li className="border-t-2 border-[var(--brand-teal)] pt-4">
            <span className="text-sm font-bold text-[var(--brand-teal)]">1. Investigue</span>
            <p className="mt-2 text-base leading-relaxed text-[var(--ink-primary)]">Leia a conversa, abra o SMS e confira as pistas antes de responder.</p>
          </li>
          <li className="border-t-2 border-[var(--brand-teal)] pt-4">
            <span className="text-sm font-bold text-[var(--brand-teal)]">2. Decida</span>
            <p className="mt-2 text-base leading-relaxed text-[var(--ink-primary)]">Escolha o que faria. Nem toda mensagem é golpe.</p>
          </li>
          <li className="border-t-2 border-[var(--brand-teal)] pt-4">
            <span className="text-sm font-bold text-[var(--brand-teal)]">3. Entenda</span>
            <p className="mt-2 text-base leading-relaxed text-[var(--ink-primary)]">Veja no Dossiê os sinais e uma orientação prática para situações parecidas.</p>
          </li>
        </ol>
      </section>

      <section className="grid gap-6 rounded-3xl bg-[var(--brand-teal-soft)]/40 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center" aria-labelledby="family-training">
        <div>
          <h2 id="family-training" className="font-display text-2xl font-extrabold">Um treino para fazer junto</h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--ink-secondary)]">A campanha Códigos em Família reúne episódios curtos para praticar e depois conversar com quem você ama, no ritmo de cada pessoa.</p>
        </div>
        <Link to="/campanhas/codigos-em-familia" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--brand-teal)] px-5 py-3 text-base font-bold text-white hover:bg-[var(--brand-teal-dark)]">
          <BookOpen className="h-5 w-5" aria-hidden="true" /> Conhecer a campanha
        </Link>
      </section>

      <section className="grid gap-5 border-t border-[var(--border-subtle)] pt-7 sm:grid-cols-[1fr_auto] sm:items-center" aria-labelledby="community-learning">
        <div>
          <h2 id="community-learning" className="font-display text-xl font-extrabold">O que acontece nos treinos</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">Acertos no simulador mostram decisões tomadas aqui; não medem redução de golpes na vida real.</p>
           {statsLoading ? <div role="status" aria-label="Carregando resultados dos treinos" className="mt-3 h-5 w-64 max-w-full animate-pulse rounded bg-slate-200 motion-reduce:animate-none" /> : statsError ? (
             <p role="alert" className="mt-3 text-sm text-[var(--ink-secondary)]">Não conseguimos carregar os resultados. <button type="button" onClick={() => setReload((value) => value + 1)} className="font-bold text-[var(--brand-teal)] underline">Tentar novamente</button></p>
           ) : <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
             {summary && summary.totalDecisions > 0
               ? `${summary.totalDecisions} decisões registradas · ${summary.firstAttemptSuccessPercentage ?? '—'}% de acertos nas primeiras tentativas`
               : 'As estatísticas aparecem depois das primeiras partidas concluídas.'}
           </p>}
        </div>
        <Link to="/sobre" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)] underline underline-offset-4 hover:text-[var(--brand-teal-dark)]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" /> Conheça o projeto <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
