import { useState } from 'react';
import { Copy, Send, Share2 } from 'lucide-react';

interface ShareLinksProps {
  url: string;
  title: string;
  message: string;
  primaryLabel?: string;
  showNative?: boolean;
}

export function ShareLinks({ url, title, message, primaryLabel = 'Compartilhar…', showNative = true }: ShareLinksProps) {
  const [feedback, setFeedback] = useState('');
  const fullUrl = new URL(url, window.location.origin).toString();
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${message} ${fullUrl}`)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(fullUrl)}&text=${encodeURIComponent(message)}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setFeedback('Link copiado. Agora você pode enviá-lo por mensagem.');
    } catch {
      setFeedback('Não foi possível copiar o link. Tente compartilhar pelo WhatsApp ou Telegram.');
    }
  }

  async function share() {
    if (!navigator.share) {
      await copyLink();
      return;
    }
    try {
      await navigator.share({ title, text: message, url: fullUrl });
      setFeedback('Convite pronto para compartilhar.');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setFeedback('Não foi possível abrir o compartilhamento. Tente copiar o link.');
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--brand-teal-dark)]">WhatsApp<span className="sr-only"> (abre em nova aba)</span></a>
        <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-[var(--brand-teal)] hover:bg-[var(--brand-teal-soft)]"><Send className="h-4 w-4" aria-hidden="true" />Telegram<span className="sr-only"> (abre em nova aba)</span></a>
        {showNative && <button type="button" onClick={() => void share()} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-canvas)]"><Share2 className="h-4 w-4" aria-hidden="true" />{primaryLabel}</button>}
        <button type="button" onClick={() => void copyLink()} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-canvas)]"><Copy className="h-4 w-4" aria-hidden="true" />Copiar link</button>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-[var(--ink-secondary)]">{feedback}</p>
    </div>
  );
}
