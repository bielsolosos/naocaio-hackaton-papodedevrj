import type { Page } from '@playwright/test';

export async function grantTelemetryConsent(page: Page): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem('naocaio_telemetry_consent_v1', 'granted');
  });
}
