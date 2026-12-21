import { expect, test } from '@playwright/test';
import type { Page, Route } from '@playwright/test';
import { grantTelemetryConsent } from './support/consent';

const catalog = [
  {
    id: 'community-1',
    slug: 'golpe-da-encomenda',
    title: 'Golpe da encomenda',
    subtitle: 'Uma cobrança falsa tenta apressar você.',
    official: false,
  },
  {
    id: 'official-1',
    slug: 'sexta-feira-no-zap',
    title: 'Sexta-Feira no Zap',
    subtitle: 'Cruze pistas no ZapChat, SMS e Banco/Pix.',
    official: true,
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

async function mockInteractiveApi(page: Page, failFirstReply = false) {
  let hasReplied = false;
  let isResolved = false;
  let shouldFailReply = failFirstReply;
  const sms = {
    id: 'sms-e2e-1',
    sender: 'ZapChat',
    senderCode: '27300',
    body: 'Seu código de verificação é 731204. Não compartilhe este código.',
    timestamp: '14:22',
    category: '2FA',
    unread: true,
  };
  const chatBeforeReply = {
    threadId: 'fake-contact',
    title: 'Número desconhecido',
    subtitle: 'Contato não verificado',
    avatarId: 'lucas',
    isGroup: false,
    requiresDecision: true,
    messages: [
      {
        id: 'message-1',
        from: 'contact',
        text: 'Seu acesso foi bloqueado. Me diga o código que chegou por SMS.',
        timestamp: '14:21',
        inspectable: {
          id: 'clue-1',
          label: 'Inspecionar o pedido de código',
          highlightText: 'código que chegou por SMS',
          clueText: 'Códigos de verificação não devem ser compartilhados com outras pessoas.',
        },
      },
    ],
    choices: [
      { choiceId: 'choice-ask', label: 'Perguntar como confirmar pelo canal oficial' },
    ],
    isResolved: false,
  };
  const chatAfterReply = {
    ...chatBeforeReply,
    messages: [
      ...chatBeforeReply.messages,
      {
        id: 'message-player',
        from: 'player',
        text: 'Vou conferir pelo app oficial.',
        timestamp: '14:22',
      },
      {
        id: 'message-2',
        from: 'contact',
        text: 'Não precisa, me passe o código agora para evitar o bloqueio.',
        timestamp: '14:23',
      },
    ],
    choices: [
      { choiceId: 'choice-block', label: 'Não compartilhar e bloquear o contato' },
    ],
  };

  await page.route('**/api/**', async (route: Route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    if (path === '/api/episodes' && request.method() === 'GET') {
      await route.fulfill({ json: catalog });
    } else if (path === '/api/sessions' && request.method() === 'POST') {
      await route.fulfill({ json: sessionSnapshot });
    } else if (path === '/api/sessions/session-e2e-1' && request.method() === 'GET') {
      await route.fulfill({
        json: {
          ...sessionSnapshot,
          resolvedCount: isResolved ? 1 : 0,
          smsMessages: hasReplied ? [sms] : [],
          unreadSmsCount: hasReplied ? 1 : 0,
        },
      });
    } else if (path === '/api/sessions/session-e2e-1/threads/fake-contact/open') {
      await route.fulfill({ json: hasReplied ? chatAfterReply : chatBeforeReply });
    } else if (path === '/api/sessions/session-e2e-1/threads/fake-contact/reply') {
      const { choiceId } = request.postDataJSON() as { choiceId: string };
      if (shouldFailReply) {
        shouldFailReply = false;
        await route.fulfill({ status: 503, json: { detail: 'Serviço temporariamente indisponível.' } });
        return;
      }
      if (choiceId === 'choice-ask') {
        hasReplied = true;
        await route.fulfill({ json: { thread: chatAfterReply, incomingSmsPush: sms } });
      } else {
        isResolved = true;
        await route.fulfill({
          json: {
            thread: {
              ...chatAfterReply,
              choices: [],
              isResolved: true,
              resolvedActionLabel: 'Bloqueou o contato sem compartilhar o código',
            },
          },
        });
      }
    } else if (path === '/api/sessions/session-e2e-1/bank/check' && request.method() === 'POST') {
      await route.fulfill({ status: 204 });
    } else if (path === '/api/sessions/session-e2e-1/bank/pix' && request.method() === 'GET') {
      await route.fulfill({
        json: {
          key: url.searchParams.get('key'),
          holderName: 'Titular Fictício',
          institution: 'Banco de Demonstração',
          warning: 'Nunca compartilhe códigos recebidos por SMS.',
        },
      });
    } else if (path === '/api/sessions/session-e2e-1/threads/fake-contact/inspect' && request.method() === 'POST') {
      await route.fulfill({ status: 204 });
    } else if (path === '/api/sessions/session-e2e-1/dossier' && request.method() === 'GET') {
      await route.fulfill({
        json: {
          sessionId: 'session-e2e-1',
          episodeTitle: 'Sexta-Feira no Zap',
          attemptNumber: 1,
          scorePct: 100,
          correctCount: 1,
          totalCases: 1,
          shieldLevel: 'Escudo de Ouro',
          shieldMessage: 'Você protegeu sua conta.',
          cards: [],
        },
      });
    } else {
      await route.fulfill({ status: 404, json: { detail: `Rota não mockada no teste: ${path}` } });
    }
  });
}

test('só inicia após confirmação e trava o episódio durante o treino', async ({ page }) => {
  await grantTelemetryConsent(page);
  const startRequestCount = await mockApi(page);
  await page.goto('/simulador');

  await expect(page.getByRole('heading', { name: 'Escolha seu treino' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Começar treino/ })).toBeVisible();
  const episodeCards = page.locator('[data-episode-card="true"]');
  await expect(episodeCards.nth(0)).toContainText('Oficial · sem cadastro');
  const lockedEpisodeCard = page.locator('article[aria-disabled="true"]');
  await expect(lockedEpisodeCard).toContainText('Bloqueado · requer conta');
  await expect(lockedEpisodeCard).toContainText('indisponível até você entrar na sua conta');
  await expect(lockedEpisodeCard.getByRole('link', { name: 'Entrar para desbloquear' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Golpe da encomenda/ })).toHaveCount(0);
  expect(startRequestCount()).toBe(0);

  await page.getByRole('button', { name: /Sexta-Feira no Zap/ }).click();
  await page.getByRole('button', { name: /Começar treino/ }).click();

  await expect(page.getByRole('button', { name: 'Abrir celular e começar' })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir celular e começar' }).click();
  await expect(page.getByText('Sexta-Feira no Zap', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: /Sair e escolher outro treino/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Golpe da encomenda/ })).toHaveCount(0);
  expect(startRequestCount()).toBe(1);

  const exitTrigger = page.getByRole('button', { name: /Sair e escolher outro treino/ });
  await exitTrigger.click();
  const exitDialog = page.getByRole('alertdialog');
  await expect(exitDialog).toBeVisible();
  const continueTraining = exitDialog.getByRole('button', { name: 'Continuar jogando' });
  await expect(continueTraining).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(exitDialog).toBeHidden();
  await expect(exitTrigger).toBeFocused();
  await exitTrigger.click();
  await exitDialog.getByRole('button', { name: 'Continuar jogando' }).click();
  await expect(exitTrigger).toBeFocused();
  await expect(exitTrigger).toBeVisible();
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
  await expect(page.getByRole('link', { name: /Entrar para liberar este episódio/ })).toBeVisible();
  expect(startRequestCount()).toBe(0);

  await page.getByRole('link', { name: /Entrar para liberar este episódio/ }).click();
  await expect(page).toHaveURL(/\/entrar$/);
});

test('percorre conversa, SMS, consulta Pix, bloqueio seguro e Dossiê', async ({ page }) => {
  await grantTelemetryConsent(page);
  await mockInteractiveApi(page);
  await page.goto('/simulador');

  await page.getByRole('button', { name: /Sexta-Feira no Zap/ }).click();
  await page.getByRole('button', { name: /Começar treino/ }).click();
  await expect(page.getByRole('button', { name: 'Abrir celular e começar' })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir celular e começar' }).click();
  await page.getByRole('button', { name: /Número desconhecido/ }).click();

  await page.getByRole('button', { name: 'Inspecionar o pedido de código' }).click();
  await expect(page.getByText(/Códigos de verificação não devem ser compartilhados/)).toBeVisible();
  await page.getByRole('button', { name: 'Perguntar como confirmar pelo canal oficial' }).click();

  const smsNotification = page.getByRole('button', { name: /Novo SMS de ZapChat/ });
  await expect(smsNotification).toBeVisible();
  await smsNotification.click();
  await expect(page.getByText(/Seu código de verificação é 731204/)).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();

  await page.getByRole('button', { name: 'Abrir App do Banco/Pix' }).click();
  await page.getByRole('button', { name: /Testar chave recebida no ZapChat/ }).click();
  await expect(page.getByText('Titular Fictício')).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();

  await page.getByRole('button', { name: 'Não compartilhar e bloquear o contato' }).click();
  await expect(page.getByText(/Bloqueou o contato sem compartilhar o código/)).toBeVisible();
  await page.getByRole('button', { name: /Abrir Flashcards da Autópsia/ }).click();
  await expect(page.getByRole('heading', { name: /100% — Escudo de Ouro/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /simulador%3Fepisode%3Dsexta-feira-no-zap/);
  await expect(page.getByRole('link', { name: /Telegram/ })).toHaveAttribute('href', /simulador%3Fepisode%3Dsexta-feira-no-zap/);
  await expect(page.getByRole('link', { name: 'Voltar para escolher uma campanha' })).toHaveAttribute('href', '/campanhas');
});

test('link de episódio oficial abre o mesmo treino diretamente', async ({ page }) => {
  await grantTelemetryConsent(page);
  await mockApi(page);
  await page.goto('/simulador?episode=sexta-feira-no-zap');
  await expect(page.getByRole('button', { name: 'Abrir celular e começar' })).toBeVisible();
});

test('convite no Dossiê preserva o episódio e a campanha no link compartilhado', async ({ page }) => {
  await grantTelemetryConsent(page);
  await mockInteractiveApi(page);
  await page.route('**/api/campaigns/codigos-em-familia', async (route: Route) => {
    await route.fulfill({ json: {
      slug: 'codigos-em-familia', title: 'Códigos em Família', episodeSlugs: ['sexta-feira-no-zap'], visibility: 'PUBLIC',
    } });
  });
  await page.goto('/simulador?episode=sexta-feira-no-zap&campaign=codigos-em-familia');
  await page.getByRole('button', { name: 'Abrir celular e começar' }).click();
  await page.getByRole('button', { name: /Número desconhecido/ }).click();
  await page.getByRole('button', { name: 'Perguntar como confirmar pelo canal oficial' }).click();
  await page.getByRole('button', { name: 'Não compartilhar e bloquear o contato' }).click();
  await page.getByRole('button', { name: /Abrir Flashcards da Autópsia/ }).click();
  await expect(page.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /simulador%3Fepisode%3Dsexta-feira-no-zap%26campaign%3Dcodigos-em-familia/);
  await expect(page.getByRole('link', { name: 'Voltar para a campanha' })).toHaveAttribute('href', '/campanhas/codigos-em-familia');
});

test('fonte maior mantém pistas e decisões legíveis no celular', async ({ page }) => {
  await grantTelemetryConsent(page);
  await page.setViewportSize({ width: 390, height: 667 });
  await mockInteractiveApi(page);
  await page.goto('/simulador');
  await page.getByRole('button', { name: 'Ativar fonte maior' }).click();
  await page.getByRole('button', { name: /Sexta-Feira no Zap/ }).click();
  await page.getByRole('button', { name: /Começar treino/ }).click();
  await page.getByRole('button', { name: 'Abrir celular e começar' }).click();
  await page.getByRole('button', { name: /Número desconhecido/ }).click();

  const choice = page.getByRole('button', { name: 'Perguntar como confirmar pelo canal oficial' });
  const clue = page.getByRole('button', { name: 'Inspecionar o pedido de código' });
  await expect(choice).toBeVisible();
  await expect(clue).toBeVisible();
  expect(await choice.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(17);
  expect(await choice.evaluate((element) => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await clue.click();
  await expect(page.getByText(/Códigos de verificação não devem ser compartilhados/)).toBeVisible();
  await choice.click();
  await expect(page.getByRole('button', { name: /Novo SMS de ZapChat/ })).toBeVisible();
});

test('permite tentar enviar a resposta novamente após uma falha da API', async ({ page }) => {
  await grantTelemetryConsent(page);
  await mockInteractiveApi(page, true);
  await page.goto('/simulador');
  await page.getByRole('button', { name: /Sexta-Feira no Zap/ }).click();
  await page.getByRole('button', { name: /Começar treino/ }).click();
  await page.getByRole('button', { name: 'Abrir celular e começar' }).click();
  await page.getByRole('button', { name: /Número desconhecido/ }).click();

  const reply = page.getByRole('button', { name: 'Perguntar como confirmar pelo canal oficial' });
  await reply.click();
  await expect(page.getByRole('alert')).toContainText('temporariamente indisponível');
  await expect(reply).toBeEnabled();

  await reply.click();
  await expect(page.getByRole('button', { name: /Novo SMS de ZapChat/ })).toBeVisible();
});

test('retorna ao cenário comunitário solicitado depois do login', async ({ page }) => {
  let startRequests = 0;
  await page.route('**/api/**', async (route: Route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/episodes' && route.request().method() === 'GET') {
      await route.fulfill({ json: catalog });
    } else if (url.pathname === '/api/sessions' && route.request().method() === 'POST') {
      startRequests += 1;
      await route.fulfill({ json: sessionSnapshot });
    } else if (url.pathname === '/api/auth/login' && route.request().method() === 'POST') {
      await route.fulfill({
        json: {
          accessToken: 'access-e2e-token',
          refreshToken: 'refresh-e2e-token',
          user: {
            id: 'user-e2e',
            email: 'player@example.com',
            displayName: 'Jogador E2E',
            role: 'USER',
            totalSessions: 0,
            completedSessions: 0,
          },
        },
      });
    } else {
      await route.fulfill({ status: 404, json: { detail: 'Rota não mockada no teste.' } });
    }
  });

  await page.goto('/simulador?episode=golpe-da-encomenda');
  await page.getByRole('link', { name: /Entrar para liberar este episódio/ }).click();
  await page.getByLabel('E-mail').fill('player@example.com');
  await page.getByLabel('Senha').fill('senha-segura-123');
  await page.locator('form').getByRole('button', { name: 'Entrar' }).click();

  await expect(page).toHaveURL(/\/simulador\?episode=golpe-da-encomenda$/);
  await expect(page.getByRole('heading', { name: 'Escolha seu treino' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Começar treino/ })).toBeVisible();
  expect(startRequests).toBe(0);
});

test('pede autorização e não registra as decisões de quem recusa', async ({ page }) => {
  const bodies: Array<{ telemetryConsent?: boolean }> = [];
  await page.route('**/api/**', async (route: Route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/episodes' && route.request().method() === 'GET') {
      await route.fulfill({ json: catalog });
      return;
    }
    if (url.pathname === '/api/sessions' && route.request().method() === 'POST') {
      bodies.push(route.request().postDataJSON() as { telemetryConsent?: boolean });
      await route.fulfill({ json: sessionSnapshot });
      return;
    }
    await route.fulfill({ status: 404, json: { detail: 'Rota não mockada no teste.' } });
  });

  await page.goto('/simulador');
  await page.getByRole('button', { name: /Sexta-Feira no Zap/ }).click();
  await page.getByRole('button', { name: /Começar treino/ }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('anônima');
  expect(bodies).toHaveLength(0);

  await dialog.getByRole('button', { name: 'Prefiro não usar' }).click();

  await expect(page.getByRole('button', { name: 'Abrir celular e começar' })).toBeVisible();
  expect(bodies).toHaveLength(1);
  expect(bodies[0].telemetryConsent).toBe(false);
});

test('registra as decisões de quem autoriza o uso anônimo', async ({ page }) => {
  const bodies: Array<{ telemetryConsent?: boolean }> = [];
  await page.route('**/api/**', async (route: Route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/episodes' && route.request().method() === 'GET') {
      await route.fulfill({ json: catalog });
      return;
    }
    if (url.pathname === '/api/sessions' && route.request().method() === 'POST') {
      bodies.push(route.request().postDataJSON() as { telemetryConsent?: boolean });
      await route.fulfill({ json: sessionSnapshot });
      return;
    }
    await route.fulfill({ status: 404, json: { detail: 'Rota não mockada no teste.' } });
  });

  await page.goto('/simulador');
  await page.getByRole('button', { name: /Sexta-Feira no Zap/ }).click();
  await page.getByRole('button', { name: /Começar treino/ }).click();

  await page.getByRole('dialog').getByRole('button', { name: 'Pode usar, de forma anônima' }).click();

  await expect(page.getByRole('button', { name: 'Abrir celular e começar' })).toBeVisible();
  expect(bodies).toHaveLength(1);
  expect(bodies[0].telemetryConsent).toBe(true);
});

test('oferece um link de teclado para pular a navegação', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Um pedido de código. Uma decisão sua.' })).toBeVisible();
  await page.keyboard.press('Tab');

  const skipLink = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('cria e edita um ponto no fluxo do Builder', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('naocaio_auth_v1', JSON.stringify({
      accessToken: 'access-builder-token',
      refreshToken: 'refresh-builder-token',
      user: {
        id: 'builder-user',
        email: 'builder@example.com',
        displayName: 'Criador E2E',
        role: 'CREATOR',
        totalSessions: 0,
        completedSessions: 0,
      },
    }));
  });
  await page.route('**/api/**', async (route: Route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/users/me' && route.request().method() === 'GET') {
      await route.fulfill({ json: {
        id: 'builder-user',
        email: 'builder@example.com',
        displayName: 'Criador E2E',
        role: 'CREATOR',
        totalSessions: 0,
        completedSessions: 0,
      } });
    } else if (url.pathname === '/api/builder/episodes' && route.request().method() === 'GET') {
      await route.fulfill({ json: [] });
    } else if (url.pathname === '/api/builder/episodes/validate' && route.request().method() === 'POST') {
      await route.fulfill({ json: { valid: true, issues: [] } });
    } else {
      await route.fulfill({ status: 404, json: { detail: 'Rota não mockada no teste.' } });
    }
  });

  await page.goto('/builder');
  await expect(page.getByRole('heading', { name: 'Criar Episódio Comunitário' })).toBeVisible();
  await page.getByRole('button', { name: 'Central Segurança Banco Interativo · 2 nós' }).click();

  const flow = page.getByRole('region', { name: 'Fluxo da conversa' });
  await expect(flow.getByRole('button', { name: /Ponto inicial/ })).toBeVisible();
  await flow.getByRole('button', { name: /Adicionar ponto/ }).click();
  await expect(flow.getByRole('button', { name: /Ponto n3/ })).toBeVisible();
  await flow.getByRole('button', { name: /Ponto n3/ }).click();

  await page.getByLabel('Mensagem recebida pelo jogador').fill('A pessoa pede um código por mensagem.');
  await page.getByLabel('Ativar pista de inspeção (lupa)').check();
  await page.getByLabel('Trecho que será destacado').fill('código por mensagem');
  await page.getByRole('button', { name: 'Adicionar resposta' }).click();
  await page.getByLabel('Opção apresentada ao jogador').last().fill('Não vou compartilhar o código');
  await page.getByLabel('Mensagem que aparece no chat').last().fill('Vou confirmar no app oficial.');
  await page.getByLabel('Próximo passo').last().selectOption('NEXT');

  await expect(flow.getByRole('button', { name: /Não vou compartilhar o código/ })).toBeVisible();
  await page.getByRole('link', { name: 'Campanhas' }).click();
  await expect(page.getByRole('alertdialog', { name: 'Sair sem salvar?' })).toBeVisible();
  await page.getByRole('button', { name: 'Continuar editando' }).click();
  await expect(page).toHaveURL(/\/builder$/);
  await page.getByRole('button', { name: 'Validar Grafo' }).click();
  await expect(page.getByText('Grafo válido! Nenhum erro estrutural ou dado pessoal encontrado.')).toBeVisible();
});
