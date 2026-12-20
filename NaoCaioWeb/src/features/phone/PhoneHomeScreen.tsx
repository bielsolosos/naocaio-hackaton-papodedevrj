import { Landmark, MessageCircle, MessageSquareText } from 'lucide-react';

interface PhoneHomeScreenProps {
  pendingThreads: number;
  unreadSms: number;
  allResolved: boolean;
  dossierLoading: boolean;
  onOpenChats: () => void;
  onOpenSms: () => void;
  onOpenBank: () => void;
  onOpenDossier: () => void;
}

export function PhoneHomeScreen({
  pendingThreads,
  unreadSms,
  allResolved,
  dossierLoading,
  onOpenChats,
  onOpenSms,
  onOpenBank,
  onOpenDossier,
}: PhoneHomeScreenProps) {
  return (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#1e293b] via-[#172536] to-[#0f172a] p-5 text-white">
      <div className="pt-4 text-center">
        <p className="text-xs text-slate-300">Sexta-feira, 17 de dezembro</p>
        <p className="font-display mt-1 text-4xl font-extrabold">14:24</p>
        {allResolved && (
          <button
            type="button"
            onClick={onOpenDossier}
            disabled={dossierLoading}
             className="mt-5 min-h-11 w-full rounded-2xl bg-[var(--alert-coral)] p-3 text-sm font-bold text-white shadow-lg disabled:opacity-60"
          >
            {dossierLoading ? 'Abrindo Dossiê…' : 'Abrir Flashcards Finais'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 rounded-3xl bg-white/10 p-3.5 backdrop-blur">
        <button
          type="button"
          onClick={onOpenChats}
          className="relative flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-white/10"
          aria-label={`Abrir ZapChat${pendingThreads ? `, ${pendingThreads} conversas aguardando` : ''}`}
        >
          {pendingThreads > 0 && (
            <span aria-hidden="true" className="absolute right-2 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--alert-coral)] text-[10px] font-bold">
              {pendingThreads}
            </span>
          )}
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#25D366] shadow-md">
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
          </div>
           <span className="text-xs font-semibold">ZapChat</span>
        </button>

        <button
          type="button"
          onClick={onOpenSms}
          className="relative flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-white/10"
          aria-label={`Abrir SMS${unreadSms ? `, ${unreadSms} não lidas` : ''}`}
        >
          {unreadSms > 0 && (
            <span aria-hidden="true" className="absolute right-2 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--alert-coral)] text-[10px] font-bold">
              {unreadSms}
            </span>
          )}
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3b82f6] shadow-md">
            <MessageSquareText className="h-6 w-6" aria-hidden="true" />
          </div>
           <span className="text-xs font-semibold">SMS / 2FA</span>
        </button>

        <button
          type="button"
          onClick={onOpenBank}
          className="flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-white/10"
          aria-label="Abrir Banco e Pix"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-teal)] shadow-md">
            <Landmark className="h-6 w-6" aria-hidden="true" />
          </div>
           <span className="text-xs font-semibold">Banco/Pix</span>
        </button>
      </div>
    </div>
  );
}
