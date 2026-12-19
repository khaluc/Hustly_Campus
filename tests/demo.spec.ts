import { test, expect } from "@playwright/test";
import { makeDraft, partners } from "../lib/planner";
import { ai } from "../lib/server";
import { publish } from "../lib/model";
import { fragment, fromLink } from "../lib/share";
import { PNG } from "pngjs";
test("BTC • lên kế hoạch cuộc thi, xuất poster, sửa, công bố và mở bằng link", async ({
  page: p,
  browser,
}) => {
  await p.goto("/");
  await p.getByText("Vào demo", { exact: true }).click();
  await p.getByRole("dialog").getByText("Ban tổ chức", { exact: true }).click();
  await p.getByLabel("Loại sự kiện").selectOption("Cuộc thi");
  await p
    .getByLabel("Ý tưởng sự kiện")
    .fill("Cuộc thi AI tại TP.HCM cho 100 sinh viên, online trong 4 giờ");
  await p.getByText("Tạo kế hoạch và poster").click();
  await expect(p.locator(".plan-kit")).toContainText("CS-UIT AI Club");
  await expect(p.locator(".plan-facts")).toContainText("Trực tuyến");
  await expect(p.locator(".plan-facts")).toContainText("100 người");
  await p.getByRole("button", { name: "Nội dung", exact: true }).click();
  await expect(p.getByLabel("Sản phẩm và tiêu chí chấm")).toHaveValue(/100/);
  await p.getByRole("button", { name: "Kế hoạch", exact: true }).click();
  await p.getByText("Ngân sách và nhà tài trợ đề xuất").click();
  await expect(p.locator(".plan-kit")).toContainText("Tổng dự kiến");
  const prev = await p
    .locator("canvas")
    .evaluate((el: HTMLCanvasElement) => el.toDataURL().length);
  await p.getByLabel("Tiêu đề").fill("Dữ liệu cho cộng đồng");
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.getByText("Tải poster PNG").click(),
  ]);
  const png = PNG.sync.read(
    await (await import("node:fs/promises")).readFile(await file.path()),
  );
  expect(png.width).toBe(1080);
  expect(png.height).toBe(1440);
  expect(
    await p
      .locator("canvas")
      .evaluate((el: HTMLCanvasElement) => el.toDataURL().length),
  ).not.toBe(prev);
  await p.reload();
  await expect(p.getByLabel("Tiêu đề")).toHaveValue("Dữ liệu cho cộng đồng");
  await p.getByText("Duyệt bản nháp", { exact: true }).click();
  await p.getByText("Công bố cuộc thi", { exact: true }).click();
  await p.locator(".quick-share summary").click();
  const url = await p.getByLabel("Liên kết giới thiệu").inputValue();
  const other = await browser.newPage();
  await other.goto(url);
  await expect(other.locator("h1")).toHaveText("Dữ liệu cho cộng đồng");
  await expect(other.locator(".info")).toContainText("Cuộc thi");
  await expect(other.locator("main")).not.toContainText("Tổng dự kiến");
  await other.close();
  await p.goto("/competitions");
  await expect(
    p.locator(".event-card h3").filter({ hasText: "Dữ liệu cho cộng đồng" }),
  ).toBeVisible();
});
test("Sinh viên • ghép đội theo sở thích, lướt thẻ, mời, thu hồi, nhắn sau khi ghép", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 800 });
  let body = "";
  p.on("request", (r) => {
    if (r.url().endsWith("/api/ai/peers")) body = r.postData() || "";
  });
  await p.goto("/");
  await p.getByText("Vào demo", { exact: true }).click();
  await p.getByRole("dialog").getByText("Sinh viên", { exact: true }).click();
  await p.locator("select[name=campus]").selectOption("uit");
  await p.locator("input[name=nickname]").fill("Hồ sơ riêng");
  await p.getByText("Hướng thi, ý tưởng và liên hệ").click();
  await p.locator("input[name=telegram]").fill("@demoprivate");
  await p.getByRole("radio", { name: "Thiết kế" }).check();
  await p.getByRole("button", { name: "Lưu hồ sơ" }).click();
  await expect(p.locator(".peer-cover")).toContainText("Chế độ mô phỏng");
  expect(body).toContain("Thiết kế");
  expect(body).not.toMatch(
    /demoprivate|Hồ sơ riêng|telegram|avatar|github|bio/,
  );
  await expect(p.locator(".peer-card")).toContainText("Cùng quan tâm Thiết kế");
  const first = await p.locator(".peer-card h2").innerText();
  await p.getByRole("button", { name: "Xem gợi ý tiếp theo" }).click();
  await expect(p.locator(".peer-card h2")).not.toHaveText(first);
  await p.getByRole("button", { name: "Xem gợi ý tiếp theo" }).click();
  if (await p.locator(".peer-card").getByText("Đã mời bạn").count())
    await p.locator(".peer-next").click();
  await p.locator(".peer-card").getByText("Mời vào đội").click();
  await p.getByText("Thu hồi").click();
  await expect(p.getByLabel("Tin nhắn demo")).toHaveCount(0);
  await p.locator(".invite").first().getByText("Đồng ý ghép đội").click();
  await p.getByLabel("Tin nhắn demo").fill("Mình cùng làm bản thử nhé!");
  await p.locator(".chatbox button").click();
  await p.locator(".invite").first().getByText("Bỏ qua").click();
  await p.reload();
  await expect(p.locator(".thread")).toContainText(
    "Mình cùng làm bản thử nhé!",
  );
  await expect(p.locator(".match-inbox")).toContainText("Đã xử lý hết lời mời");
  await p.getByRole("button", { name: "Menu tài khoản" }).click();
  await expect(p.locator(".account-links")).toContainText("Sửa hồ sơ");
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBe(0);
});
test("Kế hoạch dự phòng có đầu mối theo địa phương và giữ đúng hạn đăng ký", async () => {
  const contest = makeDraft({
    kind: "Cuộc thi",
    city: "TP. Hồ Chí Minh",
    text: "Cuộc thi thiết kế ứng dụng xanh cho 120 sinh viên, thi theo đội",
  });
  expect(contest.brief.start).toMatch(/T09:00$/);
  expect(Date.parse(contest.brief.closeAt!)).toBeLessThan(
    Date.parse(contest.brief.start + ":00+07:00"),
  );
  const input = {
    kind: "Workshop" as const,
    city: "TP. Hồ Chí Minh",
    text: "Workshop marketing cho 50 sinh viên",
  };
  const { brief, plan } = makeDraft(input);
  expect(partners(brief).school.id).toBe("ueh");
  const e = publish(brief, plan, "marketing-12345678");
  const other = fromLink(e.id, fragment(e));
  expect(other?.registrationDeadline).toBe(e.registrationDeadline);
  expect(Date.parse(e.registrationDeadline)).toBeLessThan(
    Date.parse(e.startAt),
  );
  expect(
    (
      await ai(
        new Request("https://demo.test/api/ai/peers", {
          method: "POST",
          body: JSON.stringify({ telegram: "secret" }),
        }),
        {},
      )
    ).status,
  ).toBe(400);
});
