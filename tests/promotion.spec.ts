import { test, expect, type Page } from "@playwright/test";
import { PNG } from "pngjs";
import jsQR from "jsqr";
import { readFile } from "node:fs/promises";
const click = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click();
async function organizer(p: Page) {
  await p.goto("/?demo=1");
  await p.getByRole("dialog").getByText("Ban tổ chức", { exact: true }).click();
}
test("QR poster, sinh viên đăng ký rồi tạo sự kiện, BTC đo kênh và thu hồi", async ({
  page: p,
  browser,
}) => {
  await organizer(p);
  await click(p, "Dùng ví dụ");
  await click(p, "Tạo kế hoạch và poster");
  await click(p, "Duyệt bản nháp");
  await click(p, "Công bố workshop");
  await click(p, "Tạo liên kết theo dõi");
  await click(p, "Poster QR");
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    click(p, "Tải poster có QR"),
  ]);
  const png = PNG.sync.read(await readFile(await file.path()));
  const code = jsQR(
    new Uint8ClampedArray(png.data),
    png.width,
    png.height,
  )?.data;
  expect(code).toMatch(/\/p\/[a-f0-9-]+\?via=poster$/);
  const other = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  try {
    await other.goto(code!);
    await expect(other.locator(".event-credit")).toContainText(
      "Organized with Hustly Campus",
    );
    await click(other, "Đăng ký với vai sinh viên");
    await other.locator("select[name=campus]").selectOption("uit");
    await other.getByRole("radio", { name: "AI", exact: true }).check();
    await click(other, "Lưu và quay lại đăng ký");
    await click(other, "Đăng ký ngay");
    await other.getByText("Tổ chức sự kiện của bạn").click();
    await click(other, "Dùng ví dụ");
    await click(other, "Tạo kế hoạch và poster");
    await other.getByLabel("Tiêu đề").waitFor();
    await click(p, "Hiệu quả");
    await expect(p.locator(".campaign tbody td")).toHaveText([
      "Poster QR",
      "1",
      "1",
      "1",
      "1",
    ]);
    p.once("dialog", (d) => d.accept());
    await click(p, "Ngừng liên kết");
    await expect(p.getByText("Tạo liên kết theo dõi")).toBeVisible();
    await other.goto(code!);
    await expect(other.locator("main")).toContainText("hết hạn");
  } finally {
    await other.close();
  }
});
test("Hồ sơ nhà tài trợ mở ở trình duyệt riêng, chỉ phản hồi một lần", async ({
  page: p,
  browser,
}) => {
  await organizer(p);
  await click(p, "Dùng ví dụ");
  await click(p, "Tạo kế hoạch và poster");
  await p.waitForURL("**/organizer/new");
  await p.getByRole("button", { name: "Đối tác", exact: true }).click();
  await p.getByText("Soạn lời mời").first().click();
  await p.getByLabel("Nội dung thư mời").fill("NỘI BỘ - không công khai");
  await click(p, "Gửi đề xuất demo");
  await p.getByText("Hồ sơ tài trợ riêng").click();
  await click(p, "Tạo link hồ sơ tài trợ");
  const url = await p.getByLabel("Link hồ sơ tài trợ").inputValue();
  const other = await browser.newPage();
  try {
    await other.goto(url);
    await expect(other.locator("main")).toContainText("Mây Việt Lab");
    await expect(other.locator("main")).not.toContainText("NỘI BỘ");
    await click(other, "Đồng ý hợp tác");
    await expect(other.getByText("Đã đồng ý hợp tác")).toBeVisible();
    await other.reload();
    await expect(other.getByText("Đã đồng ý hợp tác")).toBeVisible();
    const retry = await p.request.post("/api/campaign", {
      data: { action: "reply", code: url.split("/").pop(), answer: "no" },
    });
    expect((await retry.json()).decision).toBe("yes");
    await click(p, "Cập nhật phản hồi");
    await expect(p.locator(".resource-list")).toContainText("Đã chấp nhận");
    await other.getByText("Khám phá sự kiện khác cần tài trợ").click();
    await expect(other.locator("h1")).toHaveText("Cơ hội tài trợ");
  } finally {
    await other.close();
  }
});
test("Chia sẻ dùng thử theo kênh, không yêu cầu chọn vai", async ({
  page: p,
  browser,
}) => {
  await organizer(p);
  await p.locator(".task-nav").getByText("Quảng bá").click();
  await p.getByLabel("Mục tiêu quảng bá").selectOption("trial");
  await click(p, "Tạo liên kết theo dõi");
  await p.getByLabel("Kênh chia sẻ").selectOption("group");
  const url = (await p.getByLabel("Bài đăng mẫu").inputValue())
    .split("\n")
    .at(-1)!;
  const other = await browser.newPage();
  try {
    await other.goto(url);
    await other.locator(".planner").waitFor();
    await other.reload();
    await other.locator(".planner").waitFor();
    await expect(other.getByRole("dialog")).toHaveCount(0);
    await click(p, "Hiệu quả");
    await expect(p.locator(".campaign tbody td")).toHaveText([
      "Nhóm CLB",
      "1",
      "1",
      "0",
    ]);
  } finally {
    await other.close();
  }
});
