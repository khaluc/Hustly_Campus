import { test, expect } from "@playwright/test";

test("Chọn track, cập nhật hồ sơ, giữ liên hệ riêng và tự theo dõi bài thi", async ({
  page: p,
}) => {
  const sent: string[] = [];
  await p.route("**/api/ai/recommendations", (r) => {
    sent.push(r.request().postData() || "");
    return r.fulfill({ json: { items: [], mode: "Chế độ mô phỏng" } });
  });
  await p.goto("/hack");
  await p.getByRole("button", { name: /01 · Enhance/ }).click();
  await p.getByRole("button", { name: "Xem ý tưởng" }).first().click();
  await p.getByRole("button", { name: "Lưu vào hồ sơ" }).click();
  await expect(p.locator("[name=track]")).toHaveValue("Enhance");
  await p.locator("select[name=campus]").selectOption("hust");
  await p.locator("[name=nickname]").fill("Sinh viên A");
  await p.locator("[name=telegram]").fill("@demo12345");
  await p.locator("[name=github]").fill("https://github.com/test-sv-demo");
  await p.locator("[name=bio]").fill("Mô tả riêng của sinh viên");
  await p.locator("[name=year]").selectOption("Năm 4");
  await p.getByRole("button", { name: "Avatar 7", exact: true }).click();
  for (let i = 0; i < 8; i++)
    await p.locator(".skill-picker button").nth(i).click();
  await expect(p.locator(".skill-picker button").nth(8)).toBeDisabled();
  await p.locator("[name=looking]").check();
  await p.getByRole("button", { name: "Lưu hồ sơ" }).click();
  await expect(p.locator(".identity")).toContainText("Đang tìm đội");
  await expect(p.locator(".profile-ledger")).toContainText(
    "Track 01 · Enhance · Đọc nhanh thể lệ",
  );
  await p.getByText(/Gợi ý theo hồ sơ/).waitFor();
  expect(Object.keys(JSON.parse(sent[0]).profile).sort()).toEqual([
    "campus",
    "goal",
    "major",
    "skills",
    "time",
  ]);
  await p.locator(".notices summary").first().click();
  await expect(p.getByText("2 tin chưa đọc")).toBeVisible();
  await p.getByRole("button", { name: "Sửa liên kết" }).click();
  await p
    .getByLabel("Link thư mục Google Drive")
    .fill("https://drive.google.com/drive/folders/demo-folder");
  await p.getByRole("button", { name: "Lưu bản nháp" }).click();
  await p.locator(".ledger-row input[type=checkbox]").first().check();
  await expect(p.getByText("1/5 việc đã hoàn thành")).toBeVisible();
  await p.getByRole("button", { name: "Sửa hồ sơ" }).click();
  await p.locator("[name=nickname]").fill("Không lưu");
  await p.getByRole("button", { name: "Hủy", exact: true }).click();
  await expect(p.locator(".identity h1")).toHaveText("Sinh viên A");
  expect(sent).toHaveLength(1);
  await p.reload();
  await expect(p.getByText("Đã lưu bản nháp", { exact: true })).toBeVisible();
  await expect(p.getByText("1/5 việc đã hoàn thành")).toBeVisible();
  await p.getByRole("button", { name: "Sửa hồ sơ" }).click();
  await expect(p.locator("[name=telegram]")).toHaveValue("@demo12345");
  await expect(
    p.locator(".face-grid button[aria-pressed=true]"),
  ).toHaveAttribute("aria-label", "Avatar 7");
  await p.locator("[name=track]").selectOption("Pivot");
  await p.locator("dialog .editor button.primary").click();
  await expect(p.locator(".profile-ledger")).toContainText("Track 03 · Pivot");
  await expect(p.locator(".profile-ledger")).not.toContainText(
    "Đọc nhanh thể lệ",
  );
});

test("Ảnh tải từ máy, nhập trường ngoài danh mục và xem mentor trên điện thoại", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("/onboarding");
  await p.locator("select[name=campus]").selectOption("other");
  await p.locator("[name=customSchool]").fill("Trường thử nghiệm");
  await p.locator("input[type=file]").setInputFiles({
    name: "avatar.png",
    mimeType: "image/png",
    buffer: await p.locator(".face-grid button").nth(2).screenshot(),
  });
  await expect(p.locator(".add-photo .face")).toBeVisible();
  await p.locator(".editor button.primary").click();
  await expect(p.locator(".identity")).toContainText("Trường thử nghiệm");
  await p.reload();
  await expect(p.locator(".identity .face")).toHaveAttribute(
    "style",
    /data:image\/webp/,
  );
  for (const path of ["/mentors", "/", "/campus/hust"]) {
    await p.goto(path);
    const marks = p.locator(".mentor-mark");
    const count = path === "/campus/hust" ? 2 : 6;
    await expect(marks).toHaveCount(count);
    for (const mark of await marks.all()) {
      await expect(mark).toBeVisible();
      await expect(mark).toHaveCSS("background-image", /\/mentors\.webp/);
    }
    const positions = await marks.evaluateAll((nodes) =>
      nodes.map((el) => getComputedStyle(el).backgroundPosition),
    );
    expect(new Set(positions).size).toBe(count);
    const decoded = await p.evaluate(async () => {
      const image = new Image();
      image.src = "/mentors.webp";
      await image.decode();
      return image.naturalWidth > 0 && image.naturalHeight > 0;
    });
    expect(decoded).toBe(true);
  }
});
