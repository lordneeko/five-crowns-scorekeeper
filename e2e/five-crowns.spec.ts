import { expect, test } from '@playwright/test';

test.describe('Five Crowns Scorekeeper E2E', () => {
  test('scores rounds with wild card picker, persists across reload, and archives completed game', async ({
    page,
  }) => {
    await page.goto('/');

    // Start a new game from Round 10 so we can test both progression and completion
    await page.getByRole('button', { name: /Start New Game/i }).click();
    await page.getByLabel('Game Name (Optional)').fill('E2E Royal Match');
    await page.getByLabel('Player 1 name').fill('Alice');
    await page.getByLabel('Player 2 name').fill('Bob');
    await page.getByLabel('Starting Round').selectOption('10');
    await page.getByRole('button', { name: 'Start Game' }).click();

    // Verify Round 10 banner (12 cards, Qs Wild)
    await expect(page.getByText('Round 10 of 11')).toBeVisible();
    await expect(page.getByText('Qs Wild (20)')).toBeVisible();

    // Alice goes out (0 pts)
    await page.getByRole('button', { name: 'Out (0)' }).first().click();

    // Bob scores leftover Q (wild = 20) + 5 (5) = 25 pts via tap-to-score picker
    await page.getByRole('button', { name: 'Score', exact: true }).nth(1).click();
    await page.getByRole('button', { name: /Q\s*20 pts/i }).click();
    await page.getByRole('button', { name: /^5\s*5 pts$/i }).click();
    await expect(page.getByRole('button', { name: 'Save 25 pts' })).toBeVisible();
    await page.getByRole('button', { name: 'Save 25 pts' }).click();

    // Complete Round 10 -> advances to Round 11
    await page.getByRole('button', { name: /Complete Round 10/i }).click();
    await expect(page.getByText('Round 11 of 11')).toBeVisible();
    await expect(page.getByText('Ks Wild (20)')).toBeVisible();

    // Simulate context switch / page reload: must still be on Round 11 with Bob at 25
    await page.reload();
    await expect(page.getByText('Round 11 of 11')).toBeVisible();
    await expect(page.getByText('Total: 25')).toBeVisible();

    // Complete Round 11
    await page.getByRole('button', { name: 'Out (0)' }).first().click();
    await page.getByRole('button', { name: 'Score', exact: true }).nth(1).click();
    await page.getByRole('button', { name: /JOKER\s*50 pts/i }).click();
    await page.getByRole('button', { name: 'Save 50 pts' }).click();
    await page.getByRole('button', { name: /Finish Game & Crown Winner/i }).click();

    // Winner summary screen
    await expect(page.getByText('Five Crowns Champion')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Alice' })).toBeVisible();
    await expect(page.getByText('Final Score: 0 points')).toBeVisible();

    // Return home and verify game is archived in Past Games
    await page.getByRole('button', { name: /All Games/i }).click();
    await expect(page.getByText('Past Games (1)')).toBeVisible();
    await expect(page.getByText('E2E Royal Match')).toBeVisible();
  });
});
