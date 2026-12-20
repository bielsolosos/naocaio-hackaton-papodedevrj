interface LogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function Logo({ size = 34, showWordmark = true }: LogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width={size}
        height={size}
        role="img"
        aria-label="NãoCaio"
        className="shrink-0"
      >
        <path
          d="M 28 134 L 80 186 L 166 64"
          fill="none"
          stroke="#0F766E"
          strokeWidth="28"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 224 64 L 164 149"
          fill="none"
          stroke="#D9483B"
          strokeWidth="28"
          strokeLinecap="round"
        />
        <circle cx="138" cy="186" r="15" fill="#D9483B" />
      </svg>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-xl font-extrabold tracking-tight text-[var(--ink-primary)]">
            Não<span className="text-[var(--brand-teal)]">Caio</span>
          </span>
          <span className="hidden text-[11px] font-medium tracking-wide text-[var(--ink-secondary)] lg:block">
            SIMULADOR ANTI-GOLPE
          </span>
        </div>
      )}
    </div>
  );
}
