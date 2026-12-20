import type { ReactNode } from 'react';
import { Battery, Signal, Wifi } from 'lucide-react';

interface PhoneFrameProps {
  children: ReactNode;
  onHome?: () => void;
  showHomeButton?: boolean;
}

export function PhoneFrame({ children, onHome, showHomeButton = false }: PhoneFrameProps) {
  return (
    <div className="mx-auto w-full max-w-[390px] rounded-[2.5rem] border-[6px] border-[#141824] bg-[#141824] shadow-2xl sm:border-[8px]">
      <div className="flex h-[min(760px,82dvh)] min-h-[560px] flex-col overflow-hidden rounded-[2rem] bg-[#f8f7f4]">
        {/* Status bar */}
        <div className="flex items-center justify-between bg-[#141824] px-5 py-2 text-xs font-semibold text-white">
          <span>14:24</span>
          <div className="h-3.5 w-20 rounded-full bg-black/50" />
          <div className="flex items-center gap-1.5">
            <Signal className="h-3.5 w-3.5" />
            <Wifi className="h-3.5 w-3.5" />
            <Battery className="h-3.5 w-3.5" />
          </div>
        </div>

        {/* Screen content */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>

        {/* Bottom home bar */}
        <div className="flex items-center justify-center border-t border-[var(--border-subtle)] bg-white py-2.5">
          {showHomeButton && onHome ? (
            <button
              type="button"
              onClick={onHome}
              className="min-h-11 rounded-full bg-[#141824]/10 px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] transition hover:bg-[#141824]/20"
            >
              Tela Inicial do Celular
            </button>
          ) : (
            <div className="h-1.5 w-28 rounded-full bg-[#141824]/25" />
          )}
        </div>
      </div>
    </div>
  );
}
