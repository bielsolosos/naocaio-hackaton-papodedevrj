import { AlertTriangle, ArrowRight, CheckCircle2, GitBranch, Plus } from 'lucide-react';
import type { BuilderThread, ValidationIssue } from '../../infra/http/HttpBuilderAdapter';

interface GraphVisualMapProps {
  thread: BuilderThread;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  onAddNode: () => void;
  issues: ValidationIssue[];
}

export function GraphVisualMap({
  thread,
  selectedNodeId,
  onSelectNode,
  onAddNode,
  issues,
}: GraphVisualMapProps) {
  if (!thread.requiresDecision) {
    return (
      <section aria-label="Fluxo da conversa" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs text-[var(--ink-secondary)]">
        <p className="font-bold text-[var(--ink-primary)]">Grupo Informativo</p>
        <p className="mt-1">
          Grupos não têm árvore de decisões — servem para plantar pistas para o jogador antes ou
          durante as conversas suspeitas.
        </p>
      </section>
    );
  }

  const nodeIds = Object.keys(thread.nodes);
  const reachable = new Set<string>();
  if (thread.startNodeId && thread.nodes[thread.startNodeId]) {
    const queue = [thread.startNodeId];
    reachable.add(thread.startNodeId);
    while (queue.length > 0) {
      const current = queue.shift()!;
      const node = thread.nodes[current];
      for (const c of node?.choices ?? []) {
        if (c.nextNodeId && thread.nodes[c.nextNodeId] && !reachable.has(c.nextNodeId)) {
          reachable.add(c.nextNodeId);
          queue.push(c.nextNodeId);
        }
      }
    }
  }

  const threadIssues = issues.filter((i) => i.path.includes(`threads.${thread.threadId}`));
  const unreachableNodeIds = nodeIds.filter((nodeId) => !reachable.has(nodeId));

  return (
    <section aria-label="Fluxo da conversa" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink-primary)]">
            <GitBranch className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            Caminhos da conversa
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">Selecione um ponto para editar. As opções mostram os próximos passos.</p>
        </div>
        <button type="button" onClick={onAddNode} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-3 py-2 text-xs font-bold text-white hover:bg-[var(--brand-teal-dark)]">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />Adicionar ponto
        </button>
      </div>

      <ul className="grid list-none gap-3 md:grid-cols-2 xl:grid-cols-3">
        {nodeIds.map((nodeId) => {
          const node = thread.nodes[nodeId];
          const isStart = nodeId === thread.startNodeId;
          const isOrphan = !reachable.has(nodeId);
          const isSelected = nodeId === selectedNodeId;

          return (
            <li key={nodeId} className="relative">
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectNode(nodeId)}
                className={`h-full w-full rounded-2xl border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-teal)] ${
                  isSelected
                    ? 'border-[var(--brand-teal)] bg-[var(--brand-teal-soft)]/40 shadow-xs'
                    : isOrphan
                      ? 'border-[var(--alert-coral)]/50 bg-[var(--alert-coral-soft)]/40'
                      : 'border-[var(--border-subtle)] bg-white hover:border-[var(--brand-teal)]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-xs font-bold text-[var(--ink-primary)]">{isStart ? 'Ponto inicial' : `Ponto ${nodeId}`}</span>
                  <div className="flex gap-1">
                    {isStart && <span className="rounded-full bg-[var(--brand-teal)] px-2 py-0.5 text-[10px] font-bold text-white">INÍCIO</span>}
                    {isOrphan && <span className="rounded-full bg-[var(--alert-coral)] px-2 py-0.5 text-[10px] font-bold text-white">SEM CAMINHO</span>}
                  </div>
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink-primary)]">{node.text || 'Mensagem ainda sem texto.'}</p>
                <div className="mt-3 space-y-1.5 border-t border-black/5 pt-2">
                  {node.choices.length === 0 ? <span className="text-xs font-semibold text-[var(--alert-coral)]">Adicione uma resposta</span> : node.choices.map((choice) => (
                    <div key={choice.choiceId} className="flex items-center gap-1.5 text-xs">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-secondary)]" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate font-semibold text-[var(--ink-primary)]">{choice.label || 'Resposta sem texto'}</span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${choice.outcome ? 'bg-[var(--clue-amber-soft)] text-[var(--clue-amber)]' : 'bg-white text-[var(--brand-teal)]'}`}>
                        {choice.outcome ? 'Final' : `Vai para ${choice.nextNodeId || '?'}`}
                      </span>
                    </div>
                  ))}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {(threadIssues.length > 0 || unreachableNodeIds.length > 0) && (
        <div className="rounded-2xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)]/70 p-3 text-[11px]">
          <p className="flex items-center gap-1 font-bold text-[var(--alert-coral)]">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Alertas nesta conversa
          </p>
          <ul className="mt-1 space-y-1 text-[var(--ink-primary)]">
            {unreachableNodeIds.map((nodeId) => (
              <li key={nodeId}><strong>{nodeId}</strong>: não é alcançado a partir do ponto inicial.</li>
            ))}
            {threadIssues.map((issue, idx) => (
              <li key={`${issue.path}-${idx}`}>
                <strong>[{issue.severity}]</strong> {issue.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {threadIssues.length === 0 && unreachableNodeIds.length === 0 && nodeIds.length > 0 && (
        <p className="flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-teal)]">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Fluxo com conexões válidas
        </p>
      )}
    </section>
  );
}
