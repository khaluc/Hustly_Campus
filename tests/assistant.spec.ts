import { test, expect } from "@playwright/test";
import { ai } from "../lib/server";
test("Hỏi AI và điền workshop từ trang chủ mà không tự công bố", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.locator(".open-ai").click();
  await p
    .getByRole("textbox", { name: "Hỏi Hustly AI" })
    .fill("Mình muốn tìm mentor AI");
  await p.getByRole("button", { name: "Hỏi AI", exact: true }).click();
  await expect(p.locator(".ai-reply")).toContainText("Chế độ mô phỏng");
  await expect(p.locator(".ai-reply")).toContainText("An Nhiên");
  await p.getByRole("button", { name: "Tìm mentor", exact: true }).click();
  await expect(p).toHaveURL(/\/mentors$/);
  await p.goto("/");
  await p.locator(".open-ai").click();
  await p.getByRole("button", { name: "Soạn workshop" }).click();
  await p.getByRole("button", { name: "Dùng ví dụ" }).click();
  await p.getByRole("button", { name: "Điền bằng AI", exact: true }).click();
  await p.getByRole("button", { name: "Mở Studio với vai BTC" }).click();
  await expect(p.getByLabel("Chủ đề")).toHaveValue("Python");
  await expect(p.getByLabel("Sức chứa")).toHaveValue("50");
  await expect(p.getByLabel("Thời lượng")).toHaveValue("90");
  await p.reload();
  await expect(p.getByLabel("Đối tượng")).toHaveValue("sinh viên năm nhất");
  await p.getByText("Điền biểu mẫu bằng AI").click();
  await p
    .getByLabel("Mô tả workshop cho AI")
    .fill("Workshop Git cho 36 sinh viên trong 2 giờ");
  await p.getByRole("button", { name: "Điền bằng AI", exact: true }).click();
  await p.getByRole("button", { name: "Áp dụng vào biểu mẫu" }).click();
  await expect(p.getByLabel("Chủ đề")).toHaveValue("Git");
  await expect(p.getByLabel("Sức chứa")).toHaveValue("36");
  await expect(p.getByLabel("Thời lượng")).toHaveValue("120");
  await expect(
    p.getByRole("button", { name: "Tạo bản nháp bằng AI" }),
  ).toBeVisible();
});
test("Từ chối câu hỏi rỗng, trường riêng tư và liên kết lạ từ model", async () => {
  const call = (body: unknown) =>
    ai(
      new Request("http://campus.test/api/ai/assistant", {
        method: "POST",
        body: JSON.stringify(body),
      }),
      { AI_API_KEY: "demo", AI_MODEL: "demo" },
    );
  expect((await call({ kind: "ask", text: "  " })).status).toBe(400);
  expect(
    (await call({ kind: "ask", text: "Tìm đội", telegram: "private" })).status,
  ).toBe(400);
  const original = global.fetch;
  try {
    global.fetch = async () =>
      Response.json({
        choices: [
          {
            message: {
              content: JSON.stringify({
                answer: "Xem thêm",
                page: "https://example.org/",
              }),
            },
          },
        ],
      });
    const out = await (await call({ text: "Tìm đội", kind: "ask" })).json();
    expect(out.mode).toBe("Chế độ mô phỏng");
    expect(out.reply.page).toBe("teams");
  } finally {
    global.fetch = original;
  }
});
