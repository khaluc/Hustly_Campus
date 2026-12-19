import { test, expect, type Page } from "@playwright/test";
import { ai } from "../lib/server";
import { initialBrief, planSchema } from "../lib/model";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
async function role(p: Page, name: string) {
  await p.locator("footer button").click();
  await p
    .getByRole("dialog")
    .getByRole("button", { name, exact: true })
    .click();
}
const state = (p: Page) =>
  p.evaluate(() => JSON.parse(localStorage.getItem("hustly-campus-v1")!));
async function onboarding(p: Page) {
  await p.locator("select[name=campus]").selectOption("hust");
  await p.getByRole("radio", { name: "AI", exact: true }).check();
  await p
    .locator("form button[type=submit], form button.primary")
    .first()
    .click();
}
test("BTC → link CLB → sinh viên → check-in → minh chứng → mentor → mời bạn → funnel", async ({
  page: p,
}) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await p.goto("/");
  await button(p, "Tổ chức cùng Hustly").click();
  await p.getByRole("link", { name: "Tạo workshop" }).click();
  await p.getByLabel("Chủ đề").fill("AI từ con số 0");
  await button(p, "Tạo bản nháp bằng AI").click();
  await expect(p.getByText(/Chế độ mô phỏng · Bản nháp/)).toBeVisible({
    timeout: 18000,
  });
  await p.getByLabel("Tiêu đề").fill("AI từ con số 0 – CLB thử nghiệm");
  await p.reload();
  await expect(p.getByLabel("Tiêu đề")).toHaveValue(/CLB thử nghiệm/);
  await button(p, "Xem trước").click();
  await button(p, "Duyệt bản nháp").click();
  await button(p, "Công bố workshop").click();
  await expect(p.getByText(/Đã công bố workshop/)).toBeVisible();
  await p.locator(".quick-share summary").click();
  const href = await p.getByLabel("Liên kết giới thiệu").inputValue();
  expect(href).toContain("?ref=club");
  await expect(p.locator(".share svg").first()).toBeVisible();
  await p.getByText("Mở trang công khai").click();
  await button(p, "Đăng ký với vai sinh viên").click();
  await onboarding(p);
  await button(p, "Đăng ký ngay").click();
  await expect(p.getByText(/Đăng ký thành công/)).toBeVisible();
  await p.reload();
  await expect(p.getByText("Vé tham dự demo")).toBeVisible();
  await expect(button(p, "Đăng ký ngay")).toHaveCount(0);
  await role(p, "CLB / BTC");
  await button(p, "Check-in demo").click();
  await expect(p.getByText("Đã check-in")).toBeVisible();
  await role(p, "Sinh viên");
  await expect(p.getByText(/Minh chứng tham dự/)).toBeVisible();
  await expect(p.getByText(/Gợi ý theo hồ sơ/)).toBeVisible({ timeout: 20000 });
  await expect(p.locator(".cards article")).toHaveCount(3);
  await p.getByRole("link", { name: "Tìm mentor" }).click();
  await button(p, "Gửi yêu cầu cố vấn").first().click();
  await expect(p.getByText(/Yêu cầu · Đang chờ/)).toBeVisible();
  await role(p, "Mentor");
  await button(p, "Chấp nhận").click();
  await role(p, "Sinh viên");
  await expect(p.getByText(/An Nhiên · Đã chấp nhận/)).toBeVisible();
  await p.getByText("Vé & mời bạn").click();
  await button(p, "Sao chép").click();
  await expect(p.getByRole("status")).toContainText("Đã sao chép");
  await role(p, "CLB / BTC");
  await expect(p.locator(".metrics strong")).toHaveText([
    "1",
    "1",
    "1",
    "1",
    "1",
    "1",
    "1",
    "100%",
    "100%",
  ]);
  await expect(
    p.getByRole("row").filter({ hasText: "Câu lạc bộ" }).locator("td"),
  ).toHaveText(["Câu lạc bộ", "1", "1", "1", "0"]);
  await role(p, "Đại diện CLB");
  await expect(p.locator("main")).not.toContainText("SV01");
  await p.locator("footer button").click();
  await button(p, "Đặt lại demo").click();
  await button(p, "Xác nhận đặt lại").click();
  await expect(p.locator(".hero")).toBeVisible();
  expect((await state(p)).events).toHaveLength(10);
  expect(errors).toEqual([]);
});
test("Phiên cũ giữ vé, phân tách nguồn đã ngừng và giữ mã CLB đang dùng", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.locator(".hero").waitFor();
  await p.evaluate(() => {
    const key = "hustly-campus-v1";
    const s = JSON.parse(localStorage.getItem(key)!);
    s.role = "obsolete";
    s.refs = { "hd-0": "old-source", "hd-1": "club-7", "hd-2": "friend" };
    s.logs.forEach((l: { referralCode: string }) => {
      l.referralCode = "old-source";
    });
    s.registrations[0].ref = "old-source";
    s.tasks = ["hack-1", "skip-mentor-2", "hd-8Chuẩn bị nội dung giới thiệu"];
    s.proposals = ["Vai cũ · Đề xuất học bổng"];
    localStorage.setItem(key, JSON.stringify(s));
  });
  await p.reload();
  await p.locator(".hero").waitFor();
  const data = await state(p);
  expect(data.role).toBe("guest");
  expect(data.registrations[0].ref).toBe("retired");
  expect(data.logs[0].referralCode).toBe("retired");
  expect(data.refs).toEqual({ "hd-1": "club-7", "hd-2": "friend" });
  expect(data.tasks).toEqual(["hack-1", "skip-mentor-2"]);
  expect(data.proposals[0]).toContain("Đề xuất học bổng");
  await p.locator("footer button").click();
  await expect(p.locator("dialog .rolegrid button")).toHaveCount(8);
});
test("hủy vé, hết chỗ, đóng, trang ngoài, bộ lọc và tìm kiếm", async ({
  page: p,
}) => {
  await p.goto("/events/hd-0");
  await button(p, "Đăng ký với vai sinh viên").click();
  await onboarding(p);
  await button(p, "Đăng ký ngay").click();
  await button(p, "Hủy đăng ký").click();
  await button(p, "Xác nhận hủy").click();
  await expect(button(p, "Đăng ký ngay")).toBeVisible();
  await p.goto("/events/hd-8");
  await expect(button(p, "Hết chỗ")).toBeDisabled();
  await p.goto("/events/hd-7");
  await expect(button(p, "Đã đóng")).toBeDisabled();
  await p.goto("/events/hd-9");
  const link = p.getByRole("link", { name: "Mở trang chính thức" });
  await expect(link).toHaveAttribute(
    "href",
    "https://www.kaggle.com/competitions",
  );
  await p
    .context()
    .route("https://www.kaggle.com/**", (r) => r.fulfill({ body: "Kaggle" }));
  await link.click();
  expect((await state(p)).registrations).toHaveLength(1);
  await p.goto("/events");
  await p.getByLabel("Tìm hoạt động", { exact: true }).last().fill("xxxyyyzzz");
  await expect(p.locator(".empty")).toBeVisible();
  await p.goto("/");
  await p.getByLabel("Tìm campus", { exact: true }).fill("bach khoa ha noi");
  await button(p, "Tìm kiếm").click();
  await expect(p.locator(".cards a")).toHaveCount(1);
});
test("server validates JSON, rejects malformed output and survives timeout", async () => {
  const call = (value: unknown, env = {}) =>
    ai(
      new Request("https://campus.test/api/ai/event-plan", {
        method: "POST",
        body: JSON.stringify(value),
      }),
      env,
    );
  expect((await call({})).status).toBe(400);
  const expected = await (await call(initialBrief())).json();
  expect(planSchema.safeParse(expected.plan).success).toBe(true);
  const original = global.fetch;
  try {
    for (const mode of ["timeout", "bad-json", "ok"]) {
      global.fetch = async () => {
        if (mode === "timeout")
          throw new DOMException("Timeout", "TimeoutError");
        return Response.json({
          choices: [
            {
              message: {
                content: mode === "ok" ? JSON.stringify(expected.plan) : "{}",
              },
            },
          ],
        });
      };
      const data = await (
        await call(initialBrief(), { AI_API_KEY: "test", AI_MODEL: "test" })
      ).json();
      expect(data.mode).toBe(mode === "ok" ? "AI" : "Chế độ mô phỏng");
    }
  } finally {
    global.fetch = original;
  }
});
test("responsive, keyboard and public routes", async ({ page: p }) => {
  for (const width of [1440, 1280, 768, 390, 360]) {
    await p.setViewportSize({ width, height: width > 900 ? 1000 : 844 });
    for (const path of [
      "/",
      "/campus",
      "/campus/hust",
      "/events",
      "/events/hd-0",
      "/mentors",
      "/teams",
      "/competitions",
      "/hack",
      "/onboarding",
      "/partners",
    ]) {
      await p.goto(path);
      await p.locator("main").waitFor();
      await p.evaluate(() => document.fonts.ready);
      expect(
        await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        path + " " + width,
      ).toBeLessThanOrEqual(0);
      if (path === "/") {
        const poster = p.locator(".campus-poster img");
        await expect(poster).toBeVisible();
        await expect(p.locator(".hero .hat")).toHaveCount(0);
        await expect(p.locator(".upcoming + .hat-divider svg")).toBeVisible();
        await expect(p.locator("header .logo svg")).toBeVisible();
        await poster.evaluate((el: HTMLImageElement) => el.decode());
        await p.screenshot({
          path: "qa/home-" + width + ".png",
          fullPage: true,
        });
      }
    }
  }
  await p.goto("/");
  await button(p, "Mở menu").click();
  await p.keyboard.press("Escape");
  await expect(p.getByRole("dialog")).not.toBeVisible();
});
