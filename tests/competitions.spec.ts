import { test, expect } from "@playwright/test";
import { localAnswer } from "../lib/assistant";

test("Menu cuộc thi mở danh sách, tách nguồn, lọc và quay về từ chi tiết", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("header nav")
    .getByText("Cuộc thi", { exact: true })
    .click();
  await expect(page).toHaveURL(/\/competitions$/);
  const cards = page.locator(".contest-list .event-card");
  await expect(cards).toHaveCount(3);
  await expect(page.locator("main")).not.toContainText("AI từ con số 0");
  await expect(page.getByText("Kaggle Competitions")).toBeVisible();
  await page.getByLabel("Trạng thái").selectOption("Hết chỗ");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Thử thách thiết kế trải nghiệm");
  await page.getByLabel("Tìm cuộc thi").fill("khong tim thay");
  await page.getByText("Xóa bộ lọc").click();
  await page.getByLabel("Tìm cuộc thi").fill("y tuong");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Pitch ý tưởng trong 3 phút");
  await page.getByLabel("Tìm cuộc thi").fill("campus sprint");
  await cards.locator("h3 a").click();
  await expect(page.locator("header nav .active")).toHaveText("Cuộc thi");
  await page.getByText("← Tất cả cuộc thi").click();
  await page.getByText("HACK@HUSTLY 2026", { exact: true }).click();
  await expect(page).toHaveURL(/\/hack$/);
  await page.getByText("← Tất cả cuộc thi").click();
  await page.getByLabel("Trạng thái").selectOption("Trang ngoài");
  await expect(cards).toHaveCount(0);
  await page.getByText("Kaggle Competitions").click();
  await expect(page.locator("h1")).toContainText("Kaggle");
  expect(localAnswer("Có cuộc thi nào?").page).toBe("competitions");
  expect(localAnswer("HACK@HUSTLY").page).toBe("hack");
});
