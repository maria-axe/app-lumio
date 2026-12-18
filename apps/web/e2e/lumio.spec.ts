import { expect, test } from '@playwright/test';

test.describe('Lumio SDD — E2E Full Stack (Spec 07)', () => {
  test('carrega o novo layout do Lumio em /, gera desafio Genkit HITL e abre a Central Enterprise', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'student_profile',
        JSON.stringify({ name: 'Mary', age: 25 }),
      );
    });

    await page.goto('/');
    await expect(page).toHaveTitle(/Lumio/i);
    await expect(page.getByText('Quadros de Estudo')).toBeVisible();
    await expect(page.getByText('SSE Streaming')).toBeVisible();
    await expect(page.getByText('Desafios Curados pela Coordenação')).toBeVisible();

    // Gera desafio Genkit + Grounding + HITL direto na Home do Lumio
    await page.getByRole('button', { name: '+ Gerar Desafio (Genkit)' }).click();
    await expect(page.getByText('PENDING_APPROVAL').first()).toBeVisible({ timeout: 10000 });

    // Abre a Central Lumio Enterprise (CASL / Quota / FinOps / Socket.IO / SAP)
    await page.getByTitle(/Abrir Central Enterprise/i).click();
    await expect(page.getByText('Central Lumio Enterprise')).toBeVisible();
  });

  test('carrega /lab e valida Healthcheck, Quota (Postgres/Redis), CASL e SSE', async ({ page }) => {
    await page.goto('/lab');
    await expect(page.getByText('Lumio Full Stack Lab')).toBeVisible();
    await expect(page.getByTestId('api-status-badge')).toContainText('Stack Online');
    await expect(page.getByTestId('credits-value')).toBeVisible();

    await page.getByRole('button', { name: 'Iniciar Streaming SSE' }).click();
    await expect(page.getByTestId('sse-output')).toContainText('DOC-EN-B1-01', { timeout: 8000 });
  });
});
