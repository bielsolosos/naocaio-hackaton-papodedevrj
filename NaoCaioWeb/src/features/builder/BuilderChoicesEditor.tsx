import { Plus, Trash2 } from 'lucide-react';
import type { BuilderChoice } from '../../infra/http/HttpBuilderAdapter';

interface BuilderChoicesEditorProps {
  nodeId: string;
  choices: BuilderChoice[];
  nodeIds: string[];
  startNodeId: string;
  onAdd: () => void;
  onUpdate: (index: number, updater: (choice: BuilderChoice) => BuilderChoice) => void;
  onRemove: (index: number) => void;
}

const OUTCOMES: { value: NonNullable<BuilderChoice['outcome']>; label: string }[] = [
  { value: 'SAFE_BLOCKED', label: 'Bloqueou com segurança' },
  { value: 'SAFE_TRUSTED', label: 'Reconheceu mensagem legítima' },
  { value: 'FELL_FOR_SCAM', label: 'Caiu no golpe' },
  { value: 'FALSE_ALARM', label: 'Falso alarme' },
];

const fieldClass = 'mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm text-[var(--ink-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-teal)]';
const labelClass = 'block text-xs font-semibold text-[var(--ink-secondary)]';

export function BuilderChoicesEditor({
  nodeId,
  choices,
  nodeIds,
  startNodeId,
  onAdd,
  onUpdate,
  onRemove,
}: BuilderChoicesEditorProps) {
  function updateKind(index: number, kind: string) {
    const selected = choices[index];
    if (!selected) return;
    if (kind === 'OUTCOME') {
      onUpdate(index, (choice) => ({
        ...choice,
        nextNodeId: null,
        outcome: 'SAFE_BLOCKED',
        resolvedLabel: choice.resolvedLabel || 'Bloqueou com segurança',
      }));
    } else {
      const nextNodeId = nodeIds.find((targetId) => targetId !== nodeId) ?? nodeId;
      onUpdate(index, (choice) => ({ ...choice, outcome: null, resolvedLabel: null, nextNodeId }));
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-[var(--ink-primary)]">Respostas do jogador</h4>
          <p className="text-xs text-[var(--ink-secondary)]">Cada opção leva a outro ponto ou encerra a conversa.</p>
        </div>
        <button type="button" onClick={onAdd} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-bold text-[var(--brand-teal)] hover:bg-[var(--brand-teal-soft)]">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />Adicionar resposta
        </button>
      </div>

      {choices.map((choice, index) => (
        <fieldset key={choice.choiceId} className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-white p-3 sm:p-4">
          <legend className="px-1 text-xs font-bold text-[var(--ink-secondary)]">Resposta {index + 1}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass} htmlFor={`choice-label-${nodeId}-${choice.choiceId}`}>
              Opção apresentada ao jogador
              <input id={`choice-label-${nodeId}-${choice.choiceId}`} value={choice.label} placeholder="Ex.: Vou confirmar pelo canal oficial" onChange={(event) => onUpdate(index, (current) => ({ ...current, label: event.target.value }))} className={fieldClass} />
            </label>
            <label className={labelClass} htmlFor={`choice-echo-${nodeId}-${choice.choiceId}`}>
              Mensagem que aparece no chat
              <input id={`choice-echo-${nodeId}-${choice.choiceId}`} value={choice.playerEcho} placeholder="O que o jogador envia…" onChange={(event) => onUpdate(index, (current) => ({ ...current, playerEcho: event.target.value }))} className={fieldClass} />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass} htmlFor={`choice-kind-${nodeId}-${choice.choiceId}`}>
              Próximo passo
              <select id={`choice-kind-${nodeId}-${choice.choiceId}`} value={choice.outcome ? 'OUTCOME' : 'NEXT'} onChange={(event) => updateKind(index, event.target.value)} className={fieldClass}>
                <option value="NEXT">Continuar em outro ponto</option>
                <option value="OUTCOME">Encerrar esta conversa</option>
              </select>
            </label>

            {choice.outcome ? (
              <label className={labelClass} htmlFor={`choice-outcome-${nodeId}-${choice.choiceId}`}>
                Resultado
                <select id={`choice-outcome-${nodeId}-${choice.choiceId}`} value={choice.outcome} onChange={(event) => onUpdate(index, (current) => ({ ...current, outcome: event.target.value as BuilderChoice['outcome'] }))} className={fieldClass}>
                  {OUTCOMES.map((outcome) => <option key={outcome.value} value={outcome.value}>{outcome.label}</option>)}
                </select>
              </label>
            ) : (
              <label className={labelClass} htmlFor={`choice-target-${nodeId}-${choice.choiceId}`}>
                Ponto de destino
                <select id={`choice-target-${nodeId}-${choice.choiceId}`} value={choice.nextNodeId ?? ''} onChange={(event) => onUpdate(index, (current) => ({ ...current, nextNodeId: event.target.value }))} className={fieldClass}>
                  {nodeIds.map((targetId) => <option key={targetId} value={targetId}>{targetId === startNodeId ? `${targetId} · início` : targetId}</option>)}
                </select>
              </label>
            )}
          </div>

          {choice.outcome && (
            <label className={labelClass} htmlFor={`choice-resolved-${nodeId}-${choice.choiceId}`}>
              Resumo mostrado ao encerrar
              <input id={`choice-resolved-${nodeId}-${choice.choiceId}`} value={choice.resolvedLabel ?? ''} onChange={(event) => onUpdate(index, (current) => ({ ...current, resolvedLabel: event.target.value }))} className={fieldClass} />
            </label>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
            <label className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
              <input type="checkbox" checked={choice.triggerSms2Fa} onChange={(event) => onUpdate(index, (current) => ({ ...current, triggerSms2Fa: event.target.checked }))} />
              Enviar SMS 2FA nesta resposta
            </label>
            {choices.length > 1 && (
              <button type="button" onClick={() => onRemove(index)} aria-label={`Remover resposta ${index + 1}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-[var(--alert-coral)] hover:bg-[var(--alert-coral-soft)]">
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />Remover
              </button>
            )}
          </div>
        </fieldset>
      ))}
    </section>
  );
}
