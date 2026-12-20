import { ArrowLeft, KeyRound, Landmark, ShieldAlert } from 'lucide-react';
import type { SmsMessage } from '../../domain/episode/types';

interface SmsAppViewProps {
  messages: SmsMessage[];
  onBack: () => void;
}

export function SmsAppView({ messages, onBack }: SmsAppViewProps) {
  return (
    <div className="flex h-full flex-col bg-[#f1f5f9]">
      <div className="flex items-center gap-2 bg-[#1e293b] px-4 py-3.5 text-white">
        <button
          type="button"
          onClick={onBack}
           className="flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-white/15"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <p className="font-display text-sm font-bold leading-tight">Mensagens (SMS)</p>
           <p className="text-xs text-slate-300">Códigos 2FA e avisos oficiais</p>
        </div>
      </div>

       <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
        {messages.map((sms) => {
          const is2Fa = sms.category === '2FA';
          return (
            <article
              key={sms.id}
              className={`rounded-2xl border p-3.5 shadow-xs ${
                is2Fa
                  ? 'border-amber-300 bg-[var(--clue-amber-soft)]'
                  : 'border-[var(--border-subtle)] bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                 <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  {is2Fa ? (
                    <KeyRound className="h-4 w-4 text-[var(--clue-amber)]" />
                  ) : (
                    <Landmark className="h-4 w-4 text-[var(--brand-teal)]" />
                  )}
                  <span className="text-xs font-bold text-[var(--ink-primary)]">{sms.sender}</span>
                   <span className="font-mono-code rounded bg-black/5 px-1.5 py-0.5 text-xs text-[var(--ink-secondary)]">
                    {sms.senderCode}
                  </span>
                </div>
                 <span className="shrink-0 text-xs text-[var(--ink-secondary)]">{sms.timestamp}</span>
              </div>
               <p className="mt-2 break-words text-sm leading-relaxed text-[var(--ink-primary)]">{sms.body}</p>
              {is2Fa && (
                 <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-amber-900">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[var(--alert-coral)]" />
                  <span>Código oficial do ZapChat — nunca repasse a terceiros!</span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
