import { Radio, Sparkles, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { RadarRepository } from '../../domain/radar/RadarRepository';
import { TRIGGER_LABELS } from '../../infra/mock/episodeSeed';
import { localRadarRepository } from '../../infra/mock/LocalRadarAdapter';

interface RadarPreviewProps {
  repository?: RadarRepository;
}

export function RadarPreview({ repository = localRadarRepository }: RadarPreviewProps) {
  const topics = repository.listTrendingTopics();

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--clue-amber-soft)] px-3 py-1 text-xs font-bold text-[var(--clue-amber)]">
            <Radio className="h-3.5 w-3.5" />
            Motor Radar (será conectado aos coletores OOP do NaoCaioApi em Java)
          </span>
          <span className="font-mono-code rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
            STATUS: CURATED_FALLBACK
          </span>
        </div>
        <h2 className="font-display mt-3 text-2xl font-extrabold text-[var(--ink-primary)]">
          Radar de Golpes em Alta
        </h2>
        <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
          Coletores públicos de RSS + fallback curado com status explícito (sem mascarar falhas como
          zero resultados), prontos para gerar rascunhos de cenário no Builder.
        </p>
      </div>

      <div className="grid gap-4">
        {topics.map((topic) => (
          <article
            key={topic.id}
            className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
              <span className="font-semibold">{topic.source}</span>
              <span className="font-mono-code">{topic.publishedAt}</span>
            </div>
            <h3 className="font-display mt-1.5 text-base font-bold text-[var(--ink-primary)]">
              {topic.title}
            </h3>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">{topic.summary}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {topic.detectedTriggers.map((tr) => (
                  <span
                    key={tr}
                    className="rounded-full bg-[var(--brand-teal-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand-teal)]"
                  >
                    {TRIGGER_LABELS[tr]}
                  </span>
                ))}
              </div>
              <Link
                to="/builder"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--brand-teal)]"
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>Abrir no Builder</span>
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 text-xs text-[var(--ink-secondary)]">
        <Sparkles className="h-4 w-4 shrink-0 text-[var(--brand-teal)]" />
        <span>Zero dados pessoais coletados. Todas as fontes exibem origem e data.</span>
      </div>
    </div>
  );
}
