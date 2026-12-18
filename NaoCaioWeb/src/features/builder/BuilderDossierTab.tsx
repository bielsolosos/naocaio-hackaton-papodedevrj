import type { BuilderThread } from '../../infra/http/HttpBuilderAdapter';

interface BuilderDossierTabProps {
  thread: BuilderThread;
  onThreadChange: (thread: BuilderThread) => void;
}

export function BuilderDossierTab({ thread, onThreadChange }: BuilderDossierTabProps) {
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="dossier-case-title" className="text-xs font-bold text-[var(--ink-secondary)]">
          Conversa selecionada: {thread.title} — Título do caso
        </label>
        <input
          id="dossier-case-title"
          value={thread.caseTitle}
          onChange={(event) => onThreadChange({ ...thread, caseTitle: event.target.value })}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label htmlFor="dossier-classification" className="text-xs font-bold text-[var(--ink-secondary)]">Classificação</label>
        <select
          id="dossier-classification"
          value={thread.wasScam ? 'scam' : 'legit'}
          onChange={(event) => onThreadChange({ ...thread, wasScam: event.target.value === 'scam' })}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        >
          <option value="scam">Era golpe</option>
          <option value="legit">Era mensagem legítima</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="dossier-takeaway" className="text-xs font-bold text-[var(--ink-secondary)]">Resumo curto</label>
        <input
          id="dossier-takeaway"
          value={thread.shortTakeaway}
          onChange={(event) => onThreadChange({ ...thread, shortTakeaway: event.target.value })}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="dossier-real-tip" className="text-xs font-bold text-[var(--ink-secondary)]">Como agir na vida real</label>
        <textarea
          id="dossier-real-tip"
          rows={2}
          value={thread.realWorldTip}
          onChange={(event) => onThreadChange({ ...thread, realWorldTip: event.target.value })}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label htmlFor="dossier-source-title" className="text-xs font-bold text-[var(--ink-secondary)]">Título da fonte oficial</label>
        <input
          id="dossier-source-title"
          value={thread.source?.title ?? ''}
          onChange={(event) => onThreadChange({
            ...thread,
            source: { ...thread.source, title: event.target.value },
          })}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label htmlFor="dossier-source-url" className="text-xs font-bold text-[var(--ink-secondary)]">URL da fonte oficial</label>
        <input
          id="dossier-source-url"
          type="url"
          value={thread.source?.url ?? ''}
          onChange={(event) => onThreadChange({
            ...thread,
            source: { ...thread.source, url: event.target.value },
          })}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
      </div>
    </div>
  );
}
