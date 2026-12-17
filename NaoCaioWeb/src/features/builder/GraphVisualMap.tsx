import { AlertTriangle, ArrowRight, CheckCircle2, GitBranch } from 'lucide-react';
import type { BuilderThread, ValidationIssue } from '../../infra/http/HttpBuilderAdapter';

interface GraphVisualMapProps {
  thread: BuilderThread;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  issues: ValidationIssue[];
}

export function GraphVisualMap({
  thread,
  selectedNodeId,
  onSelectNode,
  issues,
}: GraphVisualMapProps) {
  if (!thread.requiresDecision) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs text-[var(--ink-secondary)]">
        <p className="font-bold text-[var(--ink-primary)]">Grupo Informativo</p>
        <p className="mt-1">
          Grupos não têm árvore de decisões — servem para plantar pistas para o jogador antes ou
          durante as conversas suspeitas.
        </p>
      </div>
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">
          <GitBranch className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
          Mapa do Grafo ({nodeIds.length} nós)
        </span>
      </div>

      <div className="space-y-2">
        {nodeIds.map((nodeId) => {
          const node = thread.nodes[nodeId];
          const isStart = nodeId === thread.startNodeId;
          const isOrphan = !reachable.has(nodeId);
          const isSelected = nodeId === selectedNodeId;

          return (
            <button
              key={nodeId}
              type="button"
              onClick={() => onSelectNode(nodeId)}
              className={`w-full rounded-2xl border p-3 text-left text-xs transition ${
                isSelected
                  ? 'border-[var(--brand-teal)] bg-[var(--brand-teal-soft)]/40 shadow-xs'
                  : isOrphan
                    ? 'border-[var(--alert-coral)]/50 bg-[var(--alert-coral-soft)]/40'
                    : 'border-[var(--border-subtle)] bg-white hover:border-[var(--brand-teal)]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-code font-bold text-[var(--ink-primary)]">{nodeId}</span>
                <div className="flex gap-1">
                  {isStart && (
                    <span className="rounded-full bg-[var(--brand-teal)] px-2 py-0.5 text-[10px] font-bold text-white">
                      INÍCIO
                    </span>
                  )}
                  {isOrphan && (
                    <span className="rounded-full bg-[var(--alert-coral)] px-2 py-0.5 text-[10px] font-bold text-white">
                      ÓRFÃO
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-1 line-clamp-2 text-[11px] text-[var(--ink-secondary)]">
                {node.text || '(sem texto)'}
              </p>

              <div className="mt-2 space-y-1 border-t border-black/5 pt-1.5">
                {node.choices.map((c) => (
                  <div key={c.choiceId} className="flex items-center gap-1 text-[10px]">
                    <ArrowRight className="h-3 w-3 shrink-0 text-[var(--ink-secondary)]" />
                    <span className="truncate font-semibold text-[var(--ink-primary)]">
                      {c.label || c.choiceId}
                    </span>
                    <span className="ml-auto shrink-0 font-mono-code font-bold text-[var(--brand-teal)]">
                      {c.outcome ? c.outcome : `→ ${c.nextNodeId || '?'}`}
                    </span>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {threadIssues.length > 0 && (
        <div className="rounded-2xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)]/70 p-3 text-[11px]">
          <p className="flex items-center gap-1 font-bold text-[var(--alert-coral)]">
            <AlertTriangle className="h-3.5 w-3.5" />
            Alertas nesta conversa
          </p>
          <ul className="mt-1 space-y-1 text-[var(--ink-primary)]">
            {threadIssues.map((issue, idx) => (
              <li key={idx}>
                <strong>[{issue.severity}]</strong> {issue.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {threadIssues.length === 0 && nodeIds.length > 0 && (
        <p className="flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-teal)]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Estrutura local consistente
        </p>
      )}
    </div>
  );
}
