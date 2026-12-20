import { useState } from 'react';
import { AlertTriangle, ArrowLeft, Landmark, Search, ShieldCheck } from 'lucide-react';
import type { BankTransaction, PixLookupResult } from '../../domain/episode/types';

interface BankAppViewProps {
  transactions: BankTransaction[];
  onLookupPix: (key: string) => Promise<PixLookupResult>;
  onBack: () => void;
}

export function BankAppView({ transactions, onLookupPix, onBack }: BankAppViewProps) {
  const [pixInput, setPixInput] = useState('');
  const [lookupResult, setLookupResult] = useState<PixLookupResult | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLookup(keyToCheck?: string) {
    const query = keyToCheck ?? pixInput;
    if (!query.trim() || loading) return;
    setPixInput(query);
    setLookupError(null);
    setLoading(true);
    try {
      const result = await onLookupPix(query);
      setLookupResult(result);
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : 'Não foi possível consultar esta chave. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full flex-col bg-[#f5f7f6]">
      <div className="bg-[var(--brand-teal)] px-4 py-3.5 text-white">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
             className="flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-white/15"
            aria-label="Voltar"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Landmark className="h-5 w-5" />
          <div>
            <p className="text-sm font-bold leading-tight">Banco Seguro</p>
             <p className="text-xs text-teal-100">Extrato & Consulta Pix</p>
          </div>
        </div>
        <div className="mt-3 rounded-xl bg-white/10 p-3">
           <p className="text-xs uppercase tracking-wider text-teal-100">Saldo disponível</p>
          <p className="font-display text-2xl font-extrabold">R$ 2.340,00</p>
        </div>
      </div>

       <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-3.5 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--brand-teal)]">
            <Search className="h-3.5 w-3.5" />
            <span>Consultar titular de Chave Pix</span>
          </div>
           <div className="mt-2.5 flex flex-wrap gap-2">
            <label htmlFor="pix-lookup-key" className="sr-only">Chave Pix para consulta</label>
            <input
              id="pix-lookup-key"
              type="text"
              value={pixInput}
              onChange={(e) => setPixInput(e.target.value)}
              placeholder="Ex: 2198841-0092"
              aria-describedby={lookupError ? 'pix-lookup-error' : undefined}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  void handleLookup();
                }
              }}
               className="font-mono-code min-h-11 min-w-40 flex-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-2 text-sm text-[var(--ink-primary)] focus-visible:border-[var(--brand-teal)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-teal)]"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => handleLookup()}
               className="min-h-11 rounded-lg bg-[var(--brand-teal)] px-3 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-teal-dark)] disabled:opacity-60"
            >
              {loading ? 'Consultando…' : 'Checar'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => void handleLookup('2198841-0092')}
            disabled={loading}
             className="mt-2 min-h-11 text-left text-sm font-medium text-[var(--brand-teal)] underline"
          >
            Testar chave recebida no ZapChat (2198841-0092)
          </button>

          {lookupError && <p id="pix-lookup-error" role="alert" className="mt-2 text-xs font-semibold text-[var(--alert-coral)]">{lookupError}</p>}

          {lookupResult && (
             <div role="status" aria-live="polite" className="mt-3 rounded-xl border border-amber-300 bg-[var(--clue-amber-soft)] p-3 text-sm">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--clue-amber)]" />
                <div>
                  <p className="font-bold text-[var(--ink-primary)]">{lookupResult.holderName}</p>
                  <p className="text-[var(--ink-secondary)]">{lookupResult.institution}</p>
                  <p className="mt-1 font-medium text-amber-900">{lookupResult.warning}</p>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--ink-primary)]">
              Extrato recente
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-teal-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--brand-teal)]">
              <ShieldCheck className="h-3 w-3" />
              Oficial
            </span>
          </div>
          <ul className="mt-2.5 divide-y divide-[var(--border-subtle)]">
            {transactions.map((tx) => (
              <li key={tx.id} className="flex items-center justify-between py-2 text-xs">
                <div>
                  <p className="font-semibold text-[var(--ink-primary)]">{tx.title}</p>
                  <p className="text-[11px] text-[var(--ink-secondary)]">{tx.date}</p>
                </div>
                <span
                  className={`font-mono-code font-semibold ${
                    tx.type === 'info' ? 'text-[var(--brand-teal)]' : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {tx.amount}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
