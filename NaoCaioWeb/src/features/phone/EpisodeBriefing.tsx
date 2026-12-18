import { ArrowRight, MessageCircle, Target, UserRound } from 'lucide-react';
import type { ScenarioIntro } from '../../domain/episode/EpisodeRepository';

interface EpisodeBriefingProps {
  title: string;
  intro: ScenarioIntro;
  onEnter: () => void;
}

export function EpisodeBriefing({ title, intro, onEnter }: EpisodeBriefingProps) {
  return (
    <section aria-labelledby="episode-briefing-title" className="mx-auto w-full max-w-2xl">
      <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-white shadow-sm">
        <div className="border-b border-[var(--border-subtle)] bg-[var(--brand-teal-soft)]/60 px-6 py-5 sm:px-8">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)]">
            <MessageCircle className="h-4 w-4" />Antes de abrir o celular
          </span>
          <h1 id="episode-briefing-title" className="font-display mt-3 text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Entre nesta situação fictícia. Leia o contexto e depois investigue as pistas no celular.
          </p>
        </div>

        <div className="space-y-4 p-6 sm:p-8">
          <div className="flex gap-3 rounded-2xl border border-[var(--border-subtle)] p-4">
            <UserRound aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-teal)]" />
            <div><h2 className="text-sm font-extrabold">Quem é você</h2><p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">{intro.persona}</p></div>
          </div>
          <div className="flex gap-3 rounded-2xl border border-[var(--border-subtle)] p-4">
            <MessageCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-teal)]" />
            <div><h2 className="text-sm font-extrabold">O que está acontecendo</h2><p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">{intro.situation}</p></div>
          </div>
          <div className="flex gap-3 rounded-2xl border border-[var(--border-subtle)] p-4">
            <Target aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-teal)]" />
            <div><h2 className="text-sm font-extrabold">Sua tarefa</h2><p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">{intro.objective}</p></div>
          </div>

          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">As pessoas e mensagens são fictícias. Você pode conferir outros aplicativos simulados antes de responder.</p>
          <button type="button" onClick={onEnter} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand-teal)] px-5 py-3.5 text-sm font-bold text-white transition hover:opacity-95 sm:w-auto">
            Abrir celular e começar <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
