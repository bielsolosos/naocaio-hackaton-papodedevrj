import { expect, test } from '@playwright/test';
import type { Page, Route } from '@playwright/test';

const catalog = [
  {
    id: 'official-1',
    slug: 'sexta-feira-no-zap',
    title: 'Sexta-Feira no Zap',
    subtitle: 'Cruze pistas no ZapChat, SMS e Banco/Pix.',
    official: true,
  },
  {
    id: 'community-1',
    slug: 'golpe-da-encomenda',
    title: 'Golpe da encomenda',
    subtitle: 'Uma cobrança falsa tenta apressar você.',
    official: false,
  },
];

const sessionSnapshot = {
  sessionId: 'session-e2e-1',
  episodeId: 'episode-e2e-1',
  episodeTitle: 'Sexta-Feira no Zap',
  episodeSubtitle: 'Cruze pistas no ZapChat, SMS e Banco/Pix.',
  attemptNumber: 1,
  resolvedCount: 0,
  totalDecisionCount: 1,
  threads: [
    {
      threadId: 'fake-contact',
      title: 'Número desconhecido',
      subtitle: 'Contato não verificado',
      avatarId: 'lucas',
      isGroup: false,
      requiresDecision: true,
      previewText: 'Troquei de número. Faça um Pix urgente.',
      timestamp: '14:20',
      status: 'UNREAD',
      resolvedActionLabel: null,
    },
  ],
  smsMessages: [],
  unreadSmsCount: 0,
  bankTransactions: [],
};

async function mockApi(page: Page) {
  let startRequests = 0;

  await page.route('**/api/**', async (route: Route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/episodes' && route.request().method() === 'GET') {
      await route.fulfill({ json: catalog });
      return;
    }
    if (url.pathname === '/api/sessions' && route.request().method() === 'POST') {
      startRequests += 1;
      await route.fulfill({ json: sessionSnapshot });
      return;
    }
    await route.fulfill({ status: 404, json: { detail: 'Rota não mockada no teste.' } });
  });

  return () => startRequests;
}

test('só inicia após confirmação e trava o episódio durante o treino', async ({ page }) => {
  const startRequestCount = await mockApi(page);
  await page.goto('/simulador');

  await expect(page.getByRole('heading', { name: 'Escolha seu treino' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Começar treino/ })).toBeVisible();
  expect(startRequestCount()).toBe(0);

  await page.getByRole('button', { name: /Sexta-Feira no Zap/ }).click();
  await page.getByRole('button', { name: /Começar treino/ }).click();

  await expect(page.getByText('Sexta-Feira no Zap', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: /Sair e escolher outro treino/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Golpe da encomenda/ })).toHaveCount(0);
  expect(startRequestCount()).toBe(1);

  await page.getByRole('button', { name: /Sair e escolher outro treino/ }).click();
  const exitDialog = page.getByRole('alertdialog');
  await expect(exitDialog).toBeVisible();
  await exitDialog.getByRole('button', { name: 'Continuar jogando' }).click();
  await expect(page.getByRole('button', { name: /Sair e escolher outro treino/ })).toBeVisible();
  expect(startRequestCount()).toBe(1);

  await page.getByRole('button', { name: /Sair e escolher outro treino/ }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sair do treino' }).click();
  await expect(page.getByRole('heading', { name: 'Escolha seu treino' })).toBeVisible();
  expect(startRequestCount()).toBe(1);
});

test('episódio comunitário exige autenticação antes de iniciar', async ({ page }) => {
  const startRequestCount = await mockApi(page);
  await page.goto('/simulador?episode=golpe-da-encomenda');

  await expect(page.getByRole('heading', { name: 'Escolha seu treino' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Entrar para jogar este cenário/ })).toBeVisible();
  expect(startRequestCount()).toBe(0);

  await page.getByRole('link', { name: /Entrar para jogar este cenário/ }).click();
  await expect(page).toHaveURL(/\/entrar$/);
});
