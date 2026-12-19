import { test, expect } from "@playwright/test";
import { initialBrief, fallback, publish } from "../lib/model";
import { fragment } from "../lib/share";

test.skip(
  process.env.TEST_DATABASE !== "1",
  "Run against a dedicated PostgreSQL test database",
);
test("Chia sẻ liên thiết bị, xác minh quyền BTC và đồng bộ minh chứng", async ({
  page: host,
  browser,
  request,
  baseURL,
}) => {
  await host.goto("/");
  await host.getByRole("button", { name: "Tổ chức cùng Hustly" }).click();
  await host.getByRole("link", { name: "Tạo workshop" }).click();
  await host.getByLabel("Chủ đề").fill("Phân tích dữ liệu");
  await host.getByRole("button", { name: "Tạo bản nháp bằng AI" }).click();
  await host.getByLabel("Tiêu đề").fill("Hustly QA đồng bộ");
  await host.getByRole("button", { name: "Xem trước" }).click();
  await host.getByRole("button", { name: "Duyệt bản nháp" }).click();
  await host.getByRole("button", { name: "Công bố workshop" }).click();
  await host.locator(".quick-share summary").click();
  const link = new URL(
    await host.getByLabel("Liên kết giới thiệu").inputValue(),
  );
  const id = link.pathname.split("/").at(-1)!;
  const learner = await browser.newPage({ baseURL });
  await learner.goto(link.origin + link.pathname);
  await expect(learner.locator("h1")).toHaveText("Hustly QA đồng bộ", {
    timeout: 15000,
  });
  await learner
    .getByRole("button", { name: "Đăng ký với vai sinh viên" })
    .click();
  await learner.locator("select[name=campus]").selectOption("hust");
  await learner
    .getByRole("button", { name: "Lưu và quay lại đăng ký" })
    .first()
    .click();
  await learner.getByRole("button", { name: "Đăng ký ngay" }).click();
  await expect(learner.locator(".ticket")).toContainText(/Vé [A-F0-9]{8}/, {
    timeout: 12000,
  });
  const read = await request.post("/api/attendance", {
    data: { id, action: "get", visitor: crypto.randomUUID() },
  });
  expect(await read.json()).toMatchObject({ count: 1, rows: [] });
  const invalid = await request.post("/api/attendance", {
    data: {
      id,
      action: "attend",
      visitor: crypto.randomUUID(),
      ticket: crypto.randomUUID(),
    },
  });
  expect(invalid.status()).toBe(403);
  await host.goto("/organizer?tab=manage");
  await host.getByRole("button", { name: "Cập nhật danh sách" }).click();
  await host
    .getByRole("button", { name: "Check-in", exact: true })
    .first()
    .click();
  await expect(host.getByText("Đã check-in", { exact: true })).toBeVisible({
    timeout: 12000,
  });
  await expect(host.locator(".metrics strong")).toHaveText(["1", "1", "100%"]);
  await expect(host.locator(".metrics")).not.toContainText("Lượt xem riêng biệt");
  let refreshes = 0;
  await learner.route("**/api/attendance", async (route) => {
    refreshes++;
    const response = await route.fetch();
    await learner.evaluate(() =>
      window.dispatchEvent(new PageTransitionEvent("pageshow")),
    );
    await route.fulfill({ response });
  });
  await learner.goto("/me");
  const proof = learner.locator("article").filter({ hasText: "Hustly QA đồng bộ" });
  await expect(proof).toContainText("Minh chứng tham dự", { timeout: 12000 });
  expect(refreshes).toBe(1);
  await learner.close();
});
test("Khóa ghế cuối và cho phép đăng ký lại sau khi hủy", async ({
  request,
}) => {
  const id = "db-qa-" + crypto.randomUUID().slice(0, 8);
  const b = { ...initialBrief(), capacity: 1, topic: "Demo Supabase" };
  const event = publish(b, fallback(b), id);
  const call = (visitor: string, action: string, extra = {}) =>
    request.post("/api/attendance", {
      data: { id, action, visitor, ...extra },
    });
  const created = await call(crypto.randomUUID(), "publish", {
    fragment: fragment(event),
  });
  expect(created.ok()).toBeTruthy();
  const visitors = [crypto.randomUUID(), crypto.randomUUID()];
  const results = await Promise.all(visitors.map((v) => call(v, "register")));
  expect(results.map((r) => r.status()).sort()).toEqual([200, 409]);
  const winner = results.findIndex((r) => r.ok());
  expect((await call(visitors[winner], "cancel")).ok()).toBeTruthy();
  expect((await call(visitors[1 - winner], "register")).ok()).toBeTruthy();
});
