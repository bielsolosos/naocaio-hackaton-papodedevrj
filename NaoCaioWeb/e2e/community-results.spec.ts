import { expect, test } from '@playwright/test';

test('painel distingue falha, ausência de decisões e resultados reais', async ({ page }) => {
  let calls = 0;
  let recovered = false;
  await page.addInitScript(() => {
    localStorage.setItem('naocaio_auth_v1', JSON.stringify({
      accessToken: 'results-access', refreshToken: 'results-refresh',
      user: { id: 'player', email: 'player@naocaio.test', displayName: 'Pessoa E2E', role: 'USER' },
    }));
  });
  await page.route('**/api/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/api/users/me') await route.fulfill({ json: { id: 'player', email: 'player@naocaio.test', displayName: 'Pessoa E2E', role: 'USER' } });
    else if (pathname === '/api/analytics/summary') {
      calls += 1;
      if (!recovered) await route.fulfill({ status: 503, json: { detail: 'Indisponível' } });
      else await route.fulfill({ json: { sessionsStarted: 4, sessionsCompleted: 3, sessionCompletionRatePercentage: 75, totalDecisions: 3, inspectedDecisions: 1, overallSuccessRatePercentage: 67, firstAttemptSuccessPercentage: 50, retrySuccessPercentage: null, cases: [{ episodeId: 'ep-1', episodeRevision: 1, threadId: 'case-1', caseTitle: 'Pedido de código', wasScam: true, totalDecisions: 3, successRatePercentage: 67, inspectedDecisions: 1 }] } });
    } else if (pathname === '/api/campaigns' || pathname === '/api/episodes/community') await route.fulfill({ json: [] });
    else await route.fulfill({ status: 404, json: { detail: 'Rota não simulada' } });
  });

  await page.goto('/estatisticas');
  await expect(page.getByRole('heading', { name: 'Resultados dos treinos' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Não conseguimos carregar os resultados' })).toBeVisible();
  await expect(page.getByText('42 decisões registradas')).toHaveCount(0);
  recovered = true;
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.getByText('3', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pedido de código' })).toBeVisible();
  await expect(page.getByText('67% de acertos')).toBeVisible();
});
