import { expect, test } from './fixtures';

test('예약 목록이 보인다', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '예약 관리' })).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(5);
});

test('진료 30시간 전 예약은 화면에서 취소할 수 있다', async ({ page }) => {
  await page.goto('/');
  const row = page.getByTestId('row-R-1003');
  await row.getByRole('button', { name: '예약 취소' }).click();
  await expect(page.getByRole('status')).toHaveText('예약을 취소했습니다. 예약금은 결제 수단으로 환불됩니다.');
  await expect(row).toContainText('취소됨');
});

test('[AC-8] 진료 5시간 전 예약을 화면에서 취소한다', async ({ page }) => {
  await page.goto('/');
  const row = page.getByTestId('row-R-1002');
  const cancel = row.getByRole('button', { name: '예약 취소' });
  await expect(cancel).toBeVisible();
  await cancel.click();
  await expect(row).toContainText('취소됨');
});

test('[AC-9] 진료 2시간 전 예약에는 취소 버튼이 없다', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('row-R-1001').getByRole('button')).toHaveCount(0);
});
