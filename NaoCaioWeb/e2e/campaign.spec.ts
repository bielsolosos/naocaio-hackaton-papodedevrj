import { expect, test } from '@playwright/test';
import { grantTelemetryConsent } from './support/consent';

const campaign = {
  visibility: 'PUBLIC',
  slug: 'codigos-em-familia',
  title: 'Um código chegou. Você sabe por quê?',
  description: 'Um treino curto para praticar em família.',
  audience: 'Familiares que compartilham conteúdos com pais e avós',
  organizerName: 'ConectaBairro',
  organizerFictional: true,
  official: true,
  estimatedMinutes: 8,
  episodeSlugs: ['codigo-que-nao-pedi', 'sexta-feira-no-zap'],
  sources: [{ title: 'Autenticação', organization: 'CERT.br', url: 'https://cartilha.cert.br/fasciculos/#autenticacao' }],
  learningGoals: ['Nunca compartilhar códigos recebidos por SMS.'],
};

test('landing abre a campanha e permite iniciar o episódio gratuito com o contexto da jornada', async ({ page }) => {
  await grantTelemetryConsent(page);
  await page.route('**/api/campaigns**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({ json: route.request().url().endsWith('/api/campaigns') ? [campaign] : campaign });
  });
  await page.route('**/api/episodes', async (route) => {
    await route.fulfill({ json: [
      { id: 'code-episode', slug: 'codigo-que-nao-pedi', title: 'O código que eu não pedi', subtitle: 'Não compartilhe códigos inesperados.', official: true },
      { id: 'family-episode', slug: 'sexta-feira-no-zap', title: 'Sexta-Feira no Zap', subtitle: 'Cruze pistas entre aplicativos.', official: true },
    ] });
  });
  await page.route('**/api/sessions', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    await route.fulfill({ json: {
      sessionId: 'campaign-session', episodeId: 'code-episode', episodeTitle: 'O código que eu não pedi',
      episodeSubtitle: 'Não compartilhe códigos inesperados.',
      scenarioIntro: {
        persona: 'Você é Vera, uma avó fictícia que usa o ZapChat para conversar com a família.',
        situation: 'Uma pessoa que diz ser Rafa pede o código que acabou de chegar por SMS.',
        objective: 'Descobrir de onde veio o código e decidir se deve compartilhá-lo.',
      },
      attemptNumber: 1, resolvedCount: 0,
      totalDecisionCount: 1, threads: [], smsMessages: [], unreadSmsCount: 1, bankTransactions: [],
    } });
  });

  await page.goto('/');
  await page.getByRole('link', { name: 'Campanhas' }).click();
  await expect(page.getByRole('status', { name: 'Carregando campanhas' })).toBeVisible();
  await expect(page).toHaveURL(/\/campanhas$/);
  await expect(page.getByRole('heading', { name: 'Percursos de aprendizagem' })).toBeVisible();
  await page.getByRole('link', { name: 'Começar com um episódio independente' }).click();
  await expect(page).toHaveURL(/\/simulador$/);
  await expect(page.getByRole('heading', { name: 'Escolha seu treino' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Começar treino/ })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Quero praticar agora' })).toHaveAttribute('href', '/simulador?episode=codigo-que-nao-pedi&campaign=codigos-em-familia');
  await page.getByRole('link', { name: 'Quero convidar alguém' }).click();

  await expect(page.getByRole('status', { name: 'Carregando detalhes da campanha' })).toBeVisible();
  await expect(page.getByRole('heading', { name: campaign.title })).toBeVisible();
  await expect(page.getByText('ConectaBairro · organização fictícia')).toBeVisible();
  await expect(page.getByText('Campanha oficial')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Convidar alguém da família' })).toBeVisible();
  const share = page.getByRole('region', { name: 'Compartilhar campanha' });
  await expect(share.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /wa\.me\/\?text=.*codigos-em-familia/);
  await expect(share.getByRole('link', { name: /Telegram/ })).toHaveAttribute('href', /t\.me\/share\/url\?url=.*codigos-em-familia/);
  await expect(share.getByRole('button', { name: 'Copiar link' })).toBeVisible();
  await page.getByRole('link', { name: 'Começar primeiro episódio' }).click();

  await expect(page).toHaveURL(/\/simulador\?episode=codigo-que-nao-pedi&campaign=codigos-em-familia/);
  await expect(page.getByRole('status', { name: 'Preparando os episódios' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Escolha seu treino' })).toHaveCount(0);
  await expect(page.getByText('Você é Vera, uma avó fictícia que usa o ZapChat para conversar com a família.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Abrir celular e começar' })).toBeVisible();
  await expect(page.getByText(/Episódio 1 · O código que eu não pedi/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Abrir celular e começar' }).click();
  await expect(page.getByText(/etapa 1 de 2/)).toBeVisible();
  await expect(page.getByText(/Episódio 1 · O código que eu não pedi/)).toBeVisible();
});

test('landing apresenta o projeto e mantém as duas entradas legíveis no celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Um pedido de código. Uma decisão sua.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Quero praticar agora' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Quero convidar alguém' })).toBeVisible();
  await expect(page.getByText('Pista: o SMS diz para não compartilhar o código.')).toBeVisible();

  await page.getByRole('button', { name: 'Ativar fonte maior' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-a11y', 'large');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole('link', { name: 'Sobre o projeto' }).click();
  await expect(page.getByRole('heading', { name: 'Sobre o NãoCaio' })).toBeVisible();
  await expect(page.getByText(/Gabriel Coutinho \(bielsolosos\)/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Instagram @papodedevrjj/ })).toHaveAttribute('href', 'https://www.instagram.com/papodedevrjj/');
});
