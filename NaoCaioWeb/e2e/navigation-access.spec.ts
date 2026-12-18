import { expect, test, type Page } from '@playwright/test';

const profile = (role: 'USER' | 'CREATOR' | 'MASTER') => ({
  id: `profile-${role}`, email: `${role.toLowerCase()}@naocaio.test`,
  displayName: `Pessoa ${role}`, role, totalSessions: 0, completedSessions: 0,
});

async function mockApi(page: Page, role: 'USER' | 'CREATOR' | 'MASTER' = 'USER') {
  await page.route('**/api/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/api/auth/login') {
      await route.fulfill({ json: { user: profile(role), accessToken: 'navigation-access', refreshToken: 'navigation-refresh' } });
    } else if (pathname === '/api/users/me') {
      await route.fulfill({ json: profile(role) });
    } else if (pathname === '/api/analytics/summary') {
      await route.fulfill({ json: {
        totalDecisions: 0, overallSuccessRatePercentage: 0,
        firstAttemptSuccessPercentage: null, retrySuccessPercentage: null, cases: [],
      } });
    } else if (pathname === '/api/episodes/community' || pathname === '/api/campaigns') {
      await route.fulfill({ json: [] });
    } else {
      await route.fulfill({ status: 404, json: { detail: 'Rota não simulada.' } });
    }
  });
}

test('Comunidade pede login e retorna à página após entrar; USER não vê nem abre Builder', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Comunidade', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Criar cenário' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Comunidade', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Entre para acessar esta área' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Painel de Impacto da Comunidade' })).toHaveCount(0);

  await page.getByRole('link', { name: 'Entrar na conta' }).click();
  await page.getByLabel('E-mail').fill('user@naocaio.test');
  await page.getByLabel('Senha').fill('senha-valida-123');
  await page.locator('form').getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/estatisticas$/);
  await expect(page.getByRole('heading', { name: 'Painel de Impacto da Comunidade' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Criar cenário' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Criar novo cenário no Builder/ })).toHaveCount(0);

  await page.goto('/builder');
  await expect(page.getByRole('heading', { name: 'Área disponível para criadores' })).toBeVisible();
  await page.goto('/builder/campanhas');
  await expect(page.getByRole('heading', { name: 'Área disponível para criadores' })).toBeVisible();
});

for (const role of ['CREATOR', 'MASTER'] as const) {
  test(`${role} vê Criar na navegação e acessa o Builder`, async ({ page }) => {
    await mockApi(page, role);
    await page.addInitScript((user) => {
      localStorage.setItem('naocaio_auth_v1', JSON.stringify({
        user, accessToken: 'navigation-access', refreshToken: 'navigation-refresh',
      }));
    }, profile(role));
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Criar cenário' })).toBeVisible();
    await page.getByRole('link', { name: 'Criar cenário' }).click();
    await expect(page.getByRole('heading', { name: 'Criar Episódio Comunitário' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Área disponível para criadores' })).toHaveCount(0);
  });
}
