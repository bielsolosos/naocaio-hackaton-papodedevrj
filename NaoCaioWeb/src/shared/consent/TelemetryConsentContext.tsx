import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { TelemetryConsentDialog } from './TelemetryConsentDialog';
import { readTelemetryConsent, writeTelemetryConsent, type TelemetryConsent } from './telemetryConsent';

interface TelemetryConsentContextValue {
  consent: TelemetryConsent | null;
  ensureConsent: (onResolved: (granted: boolean) => void) => void;
  openPreferences: () => void;
}

const TelemetryConsentContext = createContext<TelemetryConsentContextValue | null>(null);

export function TelemetryConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<TelemetryConsent | null>(() => readTelemetryConsent());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [pending, setPending] = useState<((granted: boolean) => void) | null>(null);

  const ensureConsent = useCallback((onResolved: (granted: boolean) => void) => {
    const stored = readTelemetryConsent();
    if (stored) {
      onResolved(stored === 'granted');
      return;
    }
    setPending(() => onResolved);
    setDialogOpen(true);
  }, []);

  const openPreferences = useCallback(() => {
    setPending(() => () => undefined);
    setDialogOpen(true);
  }, []);

  const decide = useCallback((decision: TelemetryConsent) => {
    writeTelemetryConsent(decision);
    setConsent(decision);
    setDialogOpen(false);
    const callback = pending;
    setPending(null);
    callback?.(decision === 'granted');
  }, [pending]);

  const value = useMemo(
    () => ({ consent, ensureConsent, openPreferences }),
    [consent, ensureConsent, openPreferences],
  );

  return (
    <TelemetryConsentContext.Provider value={value}>
      {children}
      <TelemetryConsentDialog open={dialogOpen} current={consent} onDecision={decide} />
    </TelemetryConsentContext.Provider>
  );
}

export function useTelemetryConsent(): TelemetryConsentContextValue {
  const context = useContext(TelemetryConsentContext);
  if (!context) {
    throw new Error('useTelemetryConsent exige o TelemetryConsentProvider no caminho da aplicação.');
  }
  return context;
}
