export type TelemetryConsent = 'granted' | 'denied';

const STORAGE_KEY = 'naocaio_telemetry_consent_v1';

export function readTelemetryConsent(): TelemetryConsent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'granted' || raw === 'denied') return raw;
    return null;
  } catch {
    return null;
  }
}

export function writeTelemetryConsent(consent: TelemetryConsent): void {
  try {
    localStorage.setItem(STORAGE_KEY, consent);
  } catch {
    // Sem armazenamento do navegador a escolha é pedida de novo.
  }
}
