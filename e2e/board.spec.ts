import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const TASK = 'Remember the filters on the payments list';

const column = (page: Page, name: RegExp) => page.getByRole('region', { name });
const card = (page: Page) => page.getByRole('article', { name: TASK });

const dragTo = async (page: Page, target: RegExp) => {
  const from = await card(page).boundingBox();
  const to = await column(page, target).boundingBox();
  if (!from || !to) throw new Error('Card or column is not visible');
  await page.mouse.move(from.x + 30, from.y + 15);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + 200, { steps: 12 });
  await page.mouse.up();
};

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
});

test('a card can be dragged to an allowed column and stays there after a reload', async ({
  page,
}) => {
  await dragTo(page, /In progress/);
  await expect(column(page, /In progress/).getByRole('article', { name: TASK })).toBeVisible();

  await page.reload();
  await expect(column(page, /In progress/).getByRole('article', { name: TASK })).toBeVisible();
});

test('a card dropped on a forbidden column goes back', async ({ page }) => {
  await dragTo(page, /Done/);
  await expect(column(page, /To do/).getByRole('article', { name: TASK })).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no detectable accessibility issues in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.getByRole('button', { name: 'New task' }).click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
