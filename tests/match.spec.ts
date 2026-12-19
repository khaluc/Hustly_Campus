import { test, expect } from "@playwright/test";
import { peers } from "../lib/peers";

test("Tìm đội mở thẳng gợi ý, cập nhật đội khi nhận lời và khi rời", async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route("**/api/ai/peers", (route) => {
    requests.push(route.request().postData() || "");
    const ids = peers.map((x) => x.id).reverse();
    return route.fulfill({ json: { ids, mode: "AI" } });
  });
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto("/");
  await page.locator('header a[href="/match"]:visible').first().click();
  await page.locator("select[name=campus]").selectOption("uit");
  await page.locator("input[name=nickname]").fill("Minh An");
  await page.getByRole("radio", { name: "AI", exact: true }).check();
  await page.getByRole("button", { name: "Lưu hồ sơ" }).click();
  await expect(page.locator(".peer-cover")).toContainText("AI đề xuất");
  await expect(page.locator(".peer-card h2")).toHaveText("Nhật Minh");
  expect(JSON.parse(requests[0]).needs).toContain("Backend");
  const dialog = page.getByRole("dialog");
  const open = page.getByRole("button", { name: "Mở đội", exact: true });
  await open.click();
  await expect(dialog).toContainText("1/3 thành viên");
  await dialog.getByText("Sửa đội").click();
  await dialog.locator("input[name=name]").fill("Cá voi xanh");
  await dialog.locator("[name=idea]").fill("Học bổng cho sinh viên");
  await dialog.getByText("Frontend", { exact: true }).click();
  await dialog.getByText("Lưu đội").click();
  await expect(dialog).toContainText("Cá voi xanh");
  await expect
    .poll(() => JSON.parse(requests.at(-1)!).needs)
    .toEqual(["Frontend"]);
  expect(requests.join(" ")).not.toMatch(
    /Minh An|Cá voi xanh|Học bổng cho sinh viên|telegram|avatar|github/,
  );
  await dialog.getByText("Xem gợi ý").click();
  const accept = page.locator(".invite").first().getByText("Đồng ý ghép đội");
  await accept.click();
  await page.goto("/me");
  await open.click();
  await expect(dialog).toContainText("2/3 thành viên");
  await expect(dialog.locator(".team-member")).toHaveCount(2);
  await expect(dialog).toContainText("Mai Anh");
  await expect(dialog).toContainText("Trưởng đội");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/match?team=1");
  await expect(dialog).toContainText("Cá voi xanh");
  await expect(dialog).toContainText("Frontend");
  await expect(dialog.locator(".team-member p").first()).toBeVisible();
  await expect(dialog.getByText("Học bổng cho sinh viên")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBe(0);
  await dialog.getByText("Xem gợi ý").click();
  await accept.click();
  await expect(page.getByText("Đội đã đủ 3 thành viên")).toBeVisible();
  await open.click();
  await expect(dialog).toContainText("3/3 thành viên");
  await dialog.getByText("Rời đội", { exact: true }).click();
  await expect(dialog.getByRole("alert").locator("p")).toBeVisible();
  await dialog.getByText("Hủy").click();
  await expect(dialog.locator(".team-member")).toHaveCount(3);
  await dialog.getByText("Rời đội", { exact: true }).click();
  await dialog.getByText("Xác nhận rời đội").click();
  await expect(page.locator(".thread")).toHaveCount(0);
  await expect(page.locator(".match-inbox")).not.toContainText("Đã ghép với");
  await page.reload();
  await open.click();
  await expect(dialog).toContainText("1/3 thành viên");
});
