import { test, expect } from "@playwright/test";
import { seed } from "../lib/model";
import { campusPosts, sendInvite, respond } from "../lib/outreach";

test("Mời CLB, duyệt tin, đăng ký qua campus và đo check-in theo CLB", async ({
  page: p,
}) => {
  const click = (name: string) =>
    p.getByRole("button", { name, exact: true }).click();
  await p.goto("/?demo=1");
  await p.getByRole("dialog").getByText("Ban tổ chức", { exact: true }).click();
  await p.getByLabel("Loại sự kiện").selectOption("Cuộc thi");
  await p
    .getByLabel("Ý tưởng sự kiện")
    .fill("Cuộc thi AI tại TP.HCM cho 100 sinh viên thi theo đội");
  await click("Tạo kế hoạch và poster");
  await p.getByLabel("Tiêu đề").fill("Thử thách AI liên trường");
  await click("Duyệt bản nháp");
  await click("Công bố cuộc thi");
  await p.locator(".club-share summary").click();
  const row = p
    .locator(".outreach-row")
    .filter({ hasText: "CLB Sáng tạo kỹ thuật" });
  await row.getByText("Mời CLB").click();
  await p
    .getByLabel("Lời nhắn cho CLB")
    .fill("Mời giới thiệu đến sinh viên kỹ thuật.");
  await click("Gửi lời mời demo");
  await p.reload();
  await expect(row).toContainText("Chờ CLB phản hồi");
  await row.getByText("Xem với vai CLB →").click();
  await expect(p.locator("blockquote")).toContainText("sinh viên kỹ thuật");
  await p.setViewportSize({ width: 390, height: 844 });
  await click("Đồng ý đăng trên campus");
  await expect(p.getByLabel("Liên kết giới thiệu")).toHaveValue(/ref=club-7#/);
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await p.getByText("Xem tin trên campus HCMUT").click();
  await p.locator("#tin-clb a").click();
  await expect(p.locator(".ticket")).toContainText(
    "Giới thiệu bởi CLB Sáng tạo kỹ thuật",
  );
  await click("Đăng ký với vai sinh viên");
  await p.locator("select[name=campus]").selectOption("hcmut");
  await p.getByRole("radio", { name: "AI", exact: true }).check();
  await click("Lưu và quay lại đăng ký");
  await click("Đăng ký ngay");
  await expect(p.getByText("Vé tham dự demo")).toBeVisible();
  await p.locator("footer button").click();
  await click("CLB / BTC");
  await click("Check-in demo");
  await p.reload();
  await p.locator(".task-nav").getByText("Quảng bá").click();
  await expect(row).toContainText("1 lượt xem · 1 đăng ký · 1 tham dự");
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});
test("Lời mời cần đúng vai, không gửi trùng hoặc tự đăng khi bị từ chối", () => {
  const s = seed();
  const invite = () => sendInvite(s, "hd-2", "club-7", "Mời chia sẻ");
  invite();
  expect(s.outreach).toBeUndefined();
  s.role = "org";
  invite();
  invite();
  sendInvite(s, "hd-9", "club-7", "Hoạt động ngoài");
  expect(s.outreach).toHaveLength(1);
  respond(s, "hd-2", "club-7", true);
  expect(s.outreach?.[0].status).toBe("Đang chờ");
  s.role = "club";
  respond(s, "hd-2", "club-7", false);
  respond(s, "hd-2", "club-7", true);
  expect(campusPosts(s, ["hcmut"])).toHaveLength(0);
});
