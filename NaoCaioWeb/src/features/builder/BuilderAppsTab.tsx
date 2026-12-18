import { Landmark, MessageSquareText, Plus, Trash2 } from 'lucide-react';
import type { BuilderEpisodeDefinition } from '../../infra/http/HttpBuilderAdapter';

interface BuilderAppsTabProps {
  definition: BuilderEpisodeDefinition;
  onDefinitionChange: (definition: BuilderEpisodeDefinition) => void;
}

export function BuilderAppsTab({ definition, onDefinitionChange }: BuilderAppsTabProps) {
  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
        <h2 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--ink-primary)]">
          <MessageSquareText className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
          SMS 2FA em tempo real
        </h2>
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={Boolean(definition.live2faSms)}
            onChange={(event) =>
              onDefinitionChange({
                ...definition,
                live2faSms: event.target.checked
                  ? {
                      id: 'sms-2fa',
                      sender: 'BancoFicticio',
                      senderCode: '28001',
                      body: 'Codigo: 881209. Nunca compartilhe este codigo.',
                      timestamp: '10:03',
                      category: '2FA',
                      unread: true,
                    }
                  : null,
              })
            }
          />
          Ativar SMS 2FA disparado durante o episódio
        </label>
        {definition.live2faSms && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold" htmlFor="live-sms-sender">Remetente do SMS</label>
            <input
              id="live-sms-sender"
              value={definition.live2faSms.sender}
              onChange={(event) =>
                onDefinitionChange({
                  ...definition,
                  live2faSms: definition.live2faSms
                    ? { ...definition.live2faSms, sender: event.target.value }
                    : null,
                })
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs"
            />
            <label className="block text-xs font-semibold" htmlFor="live-sms-body">Texto do SMS</label>
            <textarea
              id="live-sms-body"
              rows={2}
              value={definition.live2faSms.body}
              onChange={(event) =>
                onDefinitionChange({
                  ...definition,
                  live2faSms: definition.live2faSms
                    ? { ...definition.live2faSms, body: event.target.value }
                    : null,
                })
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs"
            />
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--ink-primary)]">
            <Landmark className="h-4 w-4 text-[var(--brand-teal)]" aria-hidden="true" />
            Chaves Pix consultáveis ({definition.pixDirectory.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              onDefinitionChange({
                ...definition,
                pixDirectory: [
                  ...definition.pixDirectory,
                  {
                    key: 'chave@ficticio.demo',
                    holderName: 'Titular Fictício',
                    institution: 'Banco Fictício S.A.',
                    warning: 'Conta recém-criada suspeita.',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-teal)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />Adicionar Pix
          </button>
        </div>
        {definition.pixDirectory.map((pix, index) => (
          <fieldset key={`${pix.key}-${index}`} className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-white p-3 text-xs">
            <legend className="sr-only">Chave Pix {index + 1}</legend>
            <div className="flex gap-2">
              <label className="sr-only" htmlFor={`pix-key-${index}`}>Chave Pix {index + 1}</label>
              <input
                id={`pix-key-${index}`}
                value={pix.key}
                placeholder="Chave Pix"
                onChange={(event) => {
                  const next = [...definition.pixDirectory];
                  next[index] = { ...pix, key: event.target.value };
                  onDefinitionChange({ ...definition, pixDirectory: next });
                }}
                className="font-mono-code min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1"
              />
              <button
                type="button"
                onClick={() =>
                  onDefinitionChange({
                    ...definition,
                    pixDirectory: definition.pixDirectory.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
                aria-label={`Remover chave Pix ${index + 1}`}
                className="rounded-md p-1 text-[var(--alert-coral)] focus-visible:ring-2 focus-visible:ring-[var(--brand-teal)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <label className="sr-only" htmlFor={`pix-holder-${index}`}>Titular da chave Pix {index + 1}</label>
            <input
              id={`pix-holder-${index}`}
              value={pix.holderName}
              placeholder="Titular fictício"
              onChange={(event) => {
                const next = [...definition.pixDirectory];
                next[index] = { ...pix, holderName: event.target.value };
                onDefinitionChange({ ...definition, pixDirectory: next });
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] px-2 py-1"
            />
            <label className="sr-only" htmlFor={`pix-warning-${index}`}>Alerta para a chave Pix {index + 1}</label>
            <input
              id={`pix-warning-${index}`}
              value={pix.warning}
              placeholder="Alerta exibido no App do Banco"
              onChange={(event) => {
                const next = [...definition.pixDirectory];
                next[index] = { ...pix, warning: event.target.value };
                onDefinitionChange({ ...definition, pixDirectory: next });
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] px-2 py-1"
            />
          </fieldset>
        ))}
      </section>
    </div>
  );
}
