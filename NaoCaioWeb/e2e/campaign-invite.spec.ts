import { expect, test, type Page } from '@playwright/test';

const publicCampaign = {
  slug: 'codigos-em-familia', title: 'Códigos em família', description: 'Pratique com sua família.',
  audience: 'Famílias', organizerName: 'ConectaBairro', organizerFictional: true, estimatedMinutes: 8,
  episodeSlugs: ['codigo-que-nao-pedi'], sources: [], learningGoals: ['Conferir o código'],
  published: true, reviewed: false, visibility: 'PUBLIC',
};
const invitedCampaign = {
  ...publicCampaign, slug: 'teste-por-convite', title: 'Treino por convite', visibility: 'UNLISTED',
};

async function mockCampaignApi(page: Page) {
  let joined = false;
  let joins = 0;
  await page.route('**/api/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    const method = route.request().method();
    if (pathname === '/api/campaigns' && method === 'GET') {
      await route.fulfill({ json: [publicCampaign] });
    } else if (pathname === '/api/campaigns/mine' && method === 'GET') {
      await route.fulfill({ json: joined ? [{ ...invitedCampaign, joined: true }] : [] });
    } else if (pathname === '/api/campaigns/invite/test-token' && method === 'GET') {
      await route.fulfill({ json: { ...invitedCampaign, joined } });
    } else if (pathname === '/api/campaigns/invite/test-token/join' && method === 'POST') {
      joined = true;
      joins++;
      await route.fulfill({ json: { ...invitedCampaign, joined: true } });
    } else if (pathname === '/api/campaigns/teste-por-convite' && method === 'GET') {
      await route.fulfill(joined
        ? { json: { ...invitedCampaign, joined: true } }
        : { status: 404, json: { detail: 'Campanha não encontrada' } });
    } else if (pathname === '/api/episodes' && method === 'GET') {
      await route.fulfill({ json: [
        { id: 'official-1', slug: 'codigo-que-nao-pedi', title: 'O código que eu não pedi', subtitle: 'Treino', official: true },
      ] });
    } else if (pathname === '/api/users/me' && method === 'GET') {
      await route.fulfill({ json: { id: 'person-e2e', email: 'person@naocaio.test', displayName: 'Pessoa E2E', role: 'USER', totalSessions: 0, completedSessions: 0 } });
    } else if (pathname === '/api/auth/login' && method === 'POST') {
      await route.fulfill({ json: {
        accessToken: 'invite-access', refreshToken: 'invite-refresh',
        user: { id: 'person-e2e', email: 'person@naocaio.test', displayName: 'Pessoa E2E', role: 'USER', totalSessions: 0, completedSessions: 0 },
      } });
    } else {
      await route.fulfill({ status: 404, json: { detail: 'Rota não mockada no teste.' } });
    }
  });
  return () => joins;
}

test('convite não lista campanha e só a salva na conta após participação explícita', async ({ page }) => {
  const joinCount = await mockCampaignApi(page);
  await page.goto('/campanhas');
  await expect(page.getByRole('heading', { name: 'Treino por convite' })).toHaveCount(0);
  await page.goto('/campanhas/teste-por-convite');
  await expect(page.getByRole('heading', { name: 'Treino por convite' })).toHaveCount(0);

  await page.goto('/convite/test-token');
  await expect(page.getByRole('heading', { name: 'Treino por convite' })).toBeVisible();
  await page.getByRole('link', { name: 'Entrar para participar' }).click();
  await page.getByLabel('E-mail').fill('person@naocaio.test');
  await page.getByLabel('Senha').fill('senha-valida-123');
  await page.locator('form').getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL(/\/convite\/test-token$/);
  expect(joinCount()).toBe(0);
  await page.getByRole('button', { name: 'Participar desta campanha' }).click();
  await expect(page).toHaveURL(/\/campanhas\/teste-por-convite$/);
  expect(joinCount()).toBe(1);

  await page.goto('/campanhas');
  const mine = page.getByRole('heading', { name: 'Minhas campanhas' }).locator('..');
  await expect(mine.getByRole('heading', { name: 'Treino por convite' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Treino por convite' })).toBeVisible();
  await page.goto('/convite/test-token');
  await expect(page.getByRole('link', { name: 'Continuar campanha' })).toBeVisible();
  expect(joinCount()).toBe(1);
});
