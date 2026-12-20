import { expect, test } from '@playwright/test';

test('criador monta rascunho com episódio oficial e publica a campanha', async ({ page }) => {
  const campaigns: Array<Record<string, unknown>> = [];
  let drafted = false;
  let published = false;

  await page.addInitScript(() => {
    localStorage.setItem('naocaio_auth_v1', JSON.stringify({
      accessToken: 'campaign-e2e-access',
      refreshToken: 'campaign-e2e-refresh',
      user: { id: 'creator-e2e', email: 'creator@naocaio.test', displayName: 'Criador E2E', role: 'CREATOR' },
    }));
  });
  await page.route('**/api/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    const method = route.request().method();
    if (pathname === '/api/users/me' && method === 'GET') {
      await route.fulfill({ json: { id: 'creator-e2e', email: 'creator@naocaio.test', displayName: 'Criador E2E', role: 'CREATOR' } });
    } else if (pathname === '/api/episodes' && method === 'GET') {
      await route.fulfill({ json: [{ id: 'official-1', slug: 'codigo-que-nao-pedi', title: 'O código que eu não pedi', subtitle: 'Pratique antes de compartilhar códigos.', official: true }] });
    } else if (pathname === '/api/builder/episodes' && method === 'GET') {
      await route.fulfill({ json: [] });
    } else if (pathname === '/api/builder/campaigns' && method === 'GET') {
      await route.fulfill({ json: campaigns });
    } else if (pathname === '/api/builder/campaigns/draft' && method === 'POST') {
      drafted = true;
      const body = route.request().postDataJSON() as Record<string, unknown>;
      campaigns.push({ ...body, published: false, official: false });
      await route.fulfill({ json: campaigns[0] });
    } else if (pathname === '/api/builder/campaigns/treino-em-familia/publish-demo' && method === 'POST') {
      published = true;
      campaigns[0] = { ...campaigns[0], published: true, official: false };
      await route.fulfill({ json: campaigns[0] });
    } else {
      await route.fulfill({ status: 404, json: { detail: 'Rota não mockada no teste.' } });
    }
  });

  await page.goto('/builder/campanhas');
  await expect(page.getByRole('heading', { name: 'Montar campanha' })).toBeVisible();
  await expect(page.getByRole('note')).toContainText('episódios oficiais ou de sua própria autoria');
  await page.getByLabel('Identificador (slug)').fill('treino-em-familia');
  await page.getByLabel('Título', { exact: true }).fill('Vamos conferir este código?');
  await page.getByLabel('Descrição').fill('Um treino curto para conversar com a família.');
  await page.getByLabel('Público-alvo').fill('Famílias');
  await page.getByLabel('Nome da organização').fill('Rede do Bairro (fictícia)');
  await page.getByLabel('Adicionar episódio').selectOption('codigo-que-nao-pedi');
  await page.getByRole('button', { name: 'Adicionar objetivo' }).click();
  await page.getByRole('textbox', { name: 'Objetivo 1' }).fill('Verificar a origem de códigos inesperados.');
  await page.getByRole('button', { name: 'Adicionar fonte' }).click();
  await page.getByLabel('Título', { exact: true }).last().fill('Autenticação');
  await page.getByLabel('Organização', { exact: true }).fill('CERT.br');
  await page.getByLabel('URL', { exact: true }).fill('https://cartilha.cert.br/fasciculos/#autenticacao');
  await page.getByRole('button', { name: 'Salvar rascunho' }).click();
  await expect(page.getByRole('status')).toContainText('Rascunho');
  expect(drafted).toBe(true);
  expect(await page.evaluate(() => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  })).toBe(false);

  await page.getByRole('button', { name: 'Publicar campanha' }).click();
  await expect(page.getByRole('status')).toContainText('publicada.');
  await expect(page.getByRole('link', { name: 'Ver campanha pública' })).toBeVisible();
  expect(published).toBe(true);
});

test('campanha não salva pede confirmação ao sair e aviso nativo no reload', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('naocaio_auth_v1', JSON.stringify({
      accessToken: 'draft-access', refreshToken: 'draft-refresh',
      user: { id: 'creator-e2e', email: 'creator@naocaio.test', displayName: 'Criador E2E', role: 'CREATOR' },
    }));
  });
  await page.route('**/api/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/api/users/me') await route.fulfill({ json: { id: 'creator-e2e', email: 'creator@naocaio.test', displayName: 'Criador E2E', role: 'CREATOR' } });
    else if (pathname === '/api/builder/campaigns' || pathname === '/api/builder/episodes' || pathname === '/api/episodes') await route.fulfill({ json: [] });
    else await route.fulfill({ status: 404, json: { detail: 'Rota não simulada' } });
  });
  await page.goto('/builder');
  await page.getByRole('link', { name: 'Criar campanha com episódios oficiais' }).click();
  await expect(page.getByRole('heading', { name: 'Montar campanha' })).toBeVisible();
  await page.getByLabel('Título', { exact: true }).fill('Rascunho importante');
  expect(await page.evaluate(() => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  })).toBe(true);

  await page.goBack();
  const dialog = page.getByRole('alertdialog', { name: 'Sair sem salvar?' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Continuar editando' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Continuar editando' }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/builder\/campanhas$/);
  await expect(page.getByLabel('Título', { exact: true })).toHaveValue('Rascunho importante');
  await page.getByRole('link', { name: 'Campanhas' }).click();
  await dialog.getByRole('button', { name: 'Descartar e sair' }).click();
  await expect(page).toHaveURL(/\/campanhas$/);
});
