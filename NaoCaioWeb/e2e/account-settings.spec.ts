import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const currentUser = {
  id: 'master-e2e',
  email: 'master@naocaio.test',
  displayName: 'Master inicial',
  role: 'MASTER',
  totalSessions: 3,
  completedSessions: 2,
};

async function mockAccountApi(page: Page) {
  let profile = { ...currentUser };

  await page.addInitScript(() => {
    localStorage.setItem('naocaio_auth_v1', JSON.stringify({
      accessToken: 'e2e-access',
      refreshToken: 'e2e-refresh',
      user: {
        id: 'master-e2e',
        email: 'master@naocaio.test',
        displayName: 'Master inicial',
        role: 'MASTER',
        totalSessions: 3,
        completedSessions: 2,
      },
    }));
  });

  await page.route('**/api/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/api/users/me' && route.request().method() === 'GET') {
      await route.fulfill({ json: profile });
      return;
    }
    if (pathname === '/api/users/me' && route.request().method() === 'PATCH') {
      const body = route.request().postDataJSON() as { displayName: string };
      profile = { ...profile, displayName: body.displayName };
      await route.fulfill({ json: profile });
      return;
    }
    if (pathname === '/api/users/me/password' && route.request().method() === 'PUT') {
      const body = route.request().postDataJSON() as { currentPassword: string; newPassword: string };
      if (body.currentPassword !== 'current-password') {
        await route.fulfill({ status: 400, json: { detail: 'A senha atual está incorreta.' } });
        return;
      }
      await route.fulfill({ json: {
        accessToken: 'rotated-access',
        refreshToken: 'rotated-refresh',
        user: profile,
      } });
      return;
    }
    if (pathname === '/api/admin/overview') {
      await route.fulfill({ json: { episodes: 4, communityEpisodes: 2 } });
      return;
    }
    if (pathname === '/api/episodes/community') {
      await route.fulfill({ json: [] });
      return;
    }
    await route.fulfill({ status: 404, json: { detail: 'Rota não mockada no teste.' } });
  });
}

test('conta permite atualizar apelido e senha e revela a Curadoria para MASTER', async ({ page }) => {
  await mockAccountApi(page);
  await page.goto('/entrar');

  await expect(page.getByRole('heading', { name: 'Sua conta' })).toBeVisible();
  const moderationLink = page.getByRole('link', { name: 'Abrir Curadoria' });
  await expect(moderationLink).toBeVisible();

  await page.getByLabel('Nome de exibição').fill('Biel da família');
  await page.getByRole('button', { name: 'Salvar apelido' }).click();
  await expect(page.getByRole('status')).toContainText('Apelido atualizado');

  await page.getByLabel('Senha atual').fill('current-password');
  await page.getByLabel('Nova senha', { exact: true }).fill('changed-password-123');
  await page.getByLabel('Confirmar nova senha').fill('changed-password-123');
  await page.getByRole('button', { name: 'Atualizar senha' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'As outras sessões foram encerradas' })).toBeVisible();

  await moderationLink.click();
  await expect(page.getByRole('heading', { name: 'Administração da Plataforma' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Episódios Publicados & Convites' })).toBeVisible();
});
