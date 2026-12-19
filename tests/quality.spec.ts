import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { fromLink, fragment } from "../lib/share";
import { publish, initialBrief, fallback } from "../lib/model";
import { rank } from "../lib/matching";
test("QR opens the public workshop in a separate browser without profile or budget", async ({
  page: p,
  browser,
}) => {
  await p.goto("/");
  await p.getByText("Tổ chức cùng Hustly", { exact: true }).first().click();
  await p.getByRole("link", { name: "Tạo workshop" }).click();
  await p.getByLabel("Ngân sách").fill("INTERNAL-ONLY");
  await p.getByRole("button", { name: "Tạo bản nháp bằng AI" }).click();
  await p.getByLabel("Tiêu đề").fill("Buổi học thử");
  await p.getByRole("button", { name: "Duyệt bản nháp" }).click();
  await p.getByRole("button", { name: "Công bố workshop" }).click();
  await p.locator(".quick-share summary").click();
  const url = await p.getByLabel("Liên kết giới thiệu").inputValue();
  await p.getByRole("button", { name: "Phóng to mã QR" }).click();
  const qr = PNG.sync.read(
    await p.locator("dialog svg[role=img]").screenshot({ path: "qa/qr.png" }),
  );
  expect(jsQR(new Uint8ClampedArray(qr.data), qr.width, qr.height)?.data).toBe(
    url,
  );
  const other = await browser.newPage();
  await other.goto(url);
  await expect(other.locator("h1")).toHaveText("Buổi học thử");
  expect(
    await other.evaluate(() => localStorage.getItem("hustly-campus-v1")),
  ).not.toContain("INTERNAL-ONLY");
  await other.close();
});
test("mobile studio, role privacy, club and team decisions", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 780 });
  async function check(label: string) {
    await p.locator("main").waitFor();
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "qa/" + label + "-360.png", fullPage: true });
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      label,
    ).toBeLessThanOrEqual(0);
  }
  await p.goto("/");
  await p.getByText("Tổ chức cùng Hustly", { exact: true }).first().click();
  await p.locator(".planner").waitFor();
  await check("org");
  await p.getByRole("link", { name: "Tạo workshop" }).click();
  await p.getByLabel("Chủ đề").waitFor();
  await check("brief");
  await p.getByRole("button", { name: "Tạo bản nháp bằng AI" }).click();
  await p.getByLabel("Tiêu đề").waitFor();
  await check("draft");
  await p.getByRole("button", { name: "Duyệt bản nháp" }).click();
  await p.getByLabel("Tiêu đề").fill("Thực hành AI");
  await expect(p.getByRole("button", { name: "Công bố workshop" })).toHaveCount(
    0,
  );
  await p.goto("/onboarding");
  await p.locator("select[name=campus]").selectOption("hust");
  await p.getByRole("radio", { name: "AI", exact: true }).check();
  await p.getByLabel("Ngành học").fill("Ngành thử nghiệm");
  await p.locator("form button.primary").click();
  await p.getByText(/Gợi ý theo hồ sơ/).waitFor();
  await check("profile");
  await p.goto("/teams");
  await p.getByRole("button", { name: "Yêu cầu vào đội" }).first().click();
  await p.locator("footer button").click();
  await p.getByRole("button", { name: "CLB / BTC", exact: true }).click();
  await p.locator(".task-nav").getByText("Quản lý").click();
  await p.getByRole("button", { name: "Từ chối" }).click();
  await expect(p.getByText(/Đã từ chối/)).toBeVisible();
  await p.locator("footer button").click();
  await p.getByRole("button", { name: "Đại diện CLB", exact: true }).click();
  await p.getByLabel("CLB đang đại diện").waitFor();
  await check("club");
  for (const path of ["/onboarding", "/me", "/organizer"]) {
    await p.goto(path);
    await p.locator("main").waitFor();
    await expect(p.locator("main")).not.toContainText("Ngành thử nghiệm");
    await expect(p.locator("input[name=major]")).toHaveCount(0);
  }
});
test("invalid shared data, expired activities, schedule conflicts and eligibility", () => {
  const b = initialBrief(),
    activity = publish(b, fallback(b), "test-12345678");
  expect(fromLink(activity.id, fragment(activity))?.title).toBe(activity.title);
  expect(fromLink(activity.id, "#workshop=invalid12345")).toBeUndefined();
  const base = {
    id: "a",
    name: "A",
    kind: "event" as const,
    eligible: true,
    topic: "AI",
    time: "Buổi sáng",
    deadline: null,
  };
  const result = rank({
    profile: {
      goal: "AI",
      campus: "hust",
      skills: "",
      major: "",
      time: "Buổi sáng",
    },
    items: [
      base,
      { ...base, id: "b", deadline: 0 },
      { ...base, id: "c", time: "Buổi tối" },
      { ...base, id: "d", eligible: false },
    ],
  });
  expect(result.map((v) => v.id)).toEqual(["a"]);
});
test("automated WCAG contrast checks", async ({ page: p }) => {
  for (const path of [
    "/",
    "/events",
    "/onboarding",
    "/events/hd-0",
    "/hack",
    "/competitions",
    "/mentors",
  ]) {
    await p.goto(path);
    await p.locator("main").waitFor();
    const result = await new AxeBuilder({ page: p })
      .withRules(["color-contrast"])
      .analyze();
    expect(
      result.violations.flatMap((v) => v.nodes.map((n) => n.target)),
      path,
    ).toEqual([]);
  }
});
