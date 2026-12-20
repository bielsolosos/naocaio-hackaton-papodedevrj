import { expect, test } from '@playwright/test';
import { grantTelemetryConsent } from './support/consent';

test('erro ao iniciar uma sessão não troca o episódio por uma demo local', async ({ page }) => {
  await grantTelemetryConsent(page);
  let attempts = 0;
  await page.route('**/api/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/api/episodes') {
      await route.fulfill({ json: [{ id: 'official-1', slug: 'sexta-feira-no-zap', title: 'Sexta-Feira no Zap', subtitle: 'Treino oficial', official: true }] });
    } else if (pathname === '/api/sessions' && route.request().method() === 'POST') {
      attempts += 1;
      expect(route.request().postDataJSON()).toMatchObject({ episodeSlug: 'sexta-feira-no-zap' });
      if (attempts === 1) await route.abort('failed');
      else await route.fulfill({ json: { sessionId: 'recovered', episodeId: 'official-1', episodeTitle: 'Sexta-Feira no Zap', episodeSubtitle: 'Treino oficial', attemptNumber: 1, resolvedCount: 0, totalDecisionCount: 1, threads: [], smsMessages: [], unreadSmsCount: 0, bankTransactions: [] } });
    } else await route.fulfill({ status: 404, json: { detail: 'Rota não simulada' } });
  });

  await page.goto('/simulador');
  await page.getByRole('button', { name: /Sexta-Feira no Zap/ }).click();
  await page.getByRole('button', { name: 'Começar treino' }).click();
  await expect(page.getByRole('heading', { name: 'Não conseguimos abrir o treino' })).toBeVisible();
  await expect(page.getByText('Demo Local')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.getByRole('button', { name: 'Abrir celular e começar' })).toBeVisible();
  expect(attempts).toBe(2);
});

test('API de episódios indisponível mostra tentativa de recuperação em vez de catálogo falso', async ({ page }) => {
  let attempts = 0;
  let recovered = false;
  await page.route('**/api/episodes', async (route) => {
    attempts += 1;
    if (!recovered) await route.fulfill({ status: 503, json: { detail: 'Indisponível' } });
    else await route.fulfill({ json: [] });
  });
  await page.goto('/simulador');
  await expect(page.getByRole('heading', { name: 'Não conseguimos preparar os treinos' })).toBeVisible();
  recovered = true;
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.getByText('Nenhum treino está disponível no momento.')).toBeVisible();
  expect(attempts).toBeGreaterThanOrEqual(2);
});
