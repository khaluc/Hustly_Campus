import { test, expect } from "@playwright/test";
import { makeDraft, partners, requestedPrize } from "../lib/planner";
import { balance } from "../lib/resources";

const idea =
  "EdTech Hackathon: Tổ chức hackathon xây dựng nền tảng cá nhân hóa việc học cho học sinh vùng sâu vùng xa, có mentor hỗ trợ và tổng giải thưởng 100 triệu đồng.";

test("Quỹ giải thưởng tách biệt vốn BTC và số người tham gia", () => {
  for (const amount of ["100 triệu đồng", "100tr", "100.000.000 đ", "100,000,000 VND", "0,1 tỷ", "100 000 000 đồng"]) {
    expect(requestedPrize("Ngân sách 20 triệu, tổng giá trị giải thưởng: " + amount)).toBe(100_000_000);
  }
  expect(requestedPrize("100 người, ngân sách 100 triệu đồng")).toBeUndefined();
  expect(requestedPrize("Không có giải thưởng")).toBe(0);
  const input = { kind: "Hackathon" as const, city: "TP. Hồ Chí Minh", size: 120, text: idea, funds: 20_000_000 };
  const { brief } = makeDraft(input);
  expect(brief.prizePool).toBe(100_000_000);
  expect(brief.topic).toMatch(/^EdTech · xây dựng/);
  expect(partners(brief).budget).toContain("Dự phòng 10% · 10.660.000 đ");
  expect(balance(brief)).toMatchObject({ estimated: 117_260_000, own: 20_000_000, gap: 97_260_000 });
  expect(makeDraft({ ...input, prizePool: 0 }).brief.prizePool).toBe(0);
  expect(makeDraft({ ...input, kind: "Workshop" }).brief.prizePool).toBeUndefined();
});

test("EdTech Hackathon giữ quỹ giải qua tải lại, sửa và xem đối tác", async ({ page }) => {
  await page.goto("/try");
  await page.getByLabel("Ý tưởng sự kiện").fill(idea);
  await expect(page.getByRole("status").filter({ hasText: "Tổng giải thưởng" })).toContainText("100.000.000 đ");
  await page.getByRole("button", { name: "Tạo kế hoạch và poster" }).click();
  await page.waitForURL("**/organizer/new");
  await page.locator(".plan-kit").waitFor();
  await page.reload();
  await page.getByText("Ngân sách và nhà tài trợ đề xuất").click();
  await expect(page.locator(".plan-kit")).toContainText("Giải thưởng · 100.000.000 đ");
  await expect(page.locator(".plan-kit")).toContainText("Tổng dự kiến · 117.260.000 đ");
  await page.getByRole("button", { name: "Sửa thông tin chung" }).click();
  await page.getByLabel("Tổng giải thưởng").fill("50000000");
  await page.getByRole("button", { name: "Cập nhật kế hoạch và poster" }).click();
  await page.getByRole("button", { name: "Đối tác", exact: true }).click();
  await expect(page.locator(".cash-strip")).toContainText("62.260.000 đ");
});
