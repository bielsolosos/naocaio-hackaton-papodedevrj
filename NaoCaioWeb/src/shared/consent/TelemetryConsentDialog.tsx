import { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { TelemetryConsent } from './telemetryConsent';

interface TelemetryConsentDialogProps {
  open: boolean;
  current: TelemetryConsent | null;
  onDecision: (decision: TelemetryConsent) => void;
}

export function TelemetryConsentDialog({ open, current, onDecision }: TelemetryConsentDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const allowRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    allowRef.current?.focus();

    function keepFocusInside(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onDecision('denied');
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const buttons = dialogRef.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
      if (buttons.length === 0) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', keepFocusInside);
    return () => document.removeEventListener('keydown', keepFocusInside);
  }, [open, onDecision]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--ink-primary)]/45 p-4 sm:items-center">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="telemetry-consent-title"
        aria-describedby="telemetry-consent-description"
        className="w-full max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xl"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />Privacidade
        </span>
        <h2 id="telemetry-consent-title" className="font-display mt-3 text-xl font-extrabold text-[var(--ink-primary)]">
          Podemos usar suas decisões de forma anônima?
        </h2>
        <p id="telemetry-consent-description" className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
          Se você permitir, as suas escolhas no treino — se acertou, quais pistas abriu, como respondeu — entram
          somadas com as de outras pessoas no painel da Comunidade. Sem nome, sem e-mail, sem telefone e sem CPF.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
          Você pode jogar do mesmo jeito se preferir não autorizar: o treino continua igual e as suas decisões não
          entram nas estatísticas. A escolha vale para os próximos treinos e pode ser mudada depois, no painel da
          Comunidade.
        </p>
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={allowRef}
            type="button"
            onClick={() => onDecision('granted')}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--brand-teal)] px-5 py-2.5 text-sm font-bold text-white"
          >
            Pode usar, de forma anônima
          </button>
          <button
            type="button"
            onClick={() => onDecision('denied')}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-bold text-[var(--ink-primary)]"
          >
            Prefiro não usar
          </button>
        </div>
        {current && (
          <p className="mt-3 text-xs text-[var(--ink-secondary)]">
            Sua escolha atual: {current === 'granted' ? 'autorizado' : 'não autorizado'}.
          </p>
        )}
      </div>
    </div>
  );
}
