import { test, expect } from "@playwright/test";
import { seed, publish, eventTypes } from "../lib/model";
import {
  balance,
  requestResource,
  replyResource,
  scenario,
  candidates,
  fundsOf,
} from "../lib/resources";
import { makeDraft } from "../lib/planner";
import { fragment, fromLink } from "../lib/share";
import { ai } from "../lib/server";
const input = {
  kind: "Hackathon" as const,
  city: "TP. Hồ Chí Minh",
  text: "Ứng dụng AI cho sinh viên",
  size: 150,
  funds: 5000000,
};
test("Doanh nghiệp khởi tạo, BTC mời đối tác, đối tác duyệt, công bố và báo cáo", async ({
  page: p,
}) => {
  const click = (name: string) =>
    p.getByRole("button", { name, exact: true }).click();
  const board = p.locator("#nguon-luc");
  await p.goto("/connect");
  await expect(p.locator(".need-preview h2")).toHaveText("Hackathon");
  await p
    .getByLabel("Mục tiêu hợp tác")
    .selectOption({ label: "Giải bài toán kinh doanh" });
  await expect(p.locator(".need-preview h2")).toHaveText(
    "Business Case Competition",
  );
  await p
    .getByLabel("Mục tiêu hợp tác")
    .selectOption({ label: "Thử nghiệm sản phẩm" });
  for (const width of [1440, 768, 390, 360]) {
    await p.setViewportSize({ width, height: 930 });
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
      width,
    );
    await p.screenshot({
      path: "qa/connect-" + width + ".jpg",
      quality: 83,
      fullPage: true,
    });
  }
  await click("Nhờ AI chọn phương án");
  await expect(p.getByText(/AI chưa khả dụng/)).toBeVisible();
  await click("Gửi đề xuất cho BTC");
  await click("Xem đề xuất trong vai BTC");
  await click("Nhận đề xuất và lập kế hoạch");
  await p.waitForURL("**/organizer/new");
  await click("Đối tác");
  await expect(board).toContainText("Tài khoản thử nghiệm");
  await expect(board.locator(".cash-strip")).toContainText("6.550.000 đ");
  await click("Phân tích với AI");
  await expect(board).toContainText("Chế độ mô phỏng");
  await p.reload();
  await expect(board).toContainText("Mây Việt Lab");
  for (const width of [390, 1440]) {
    await p.setViewportSize({ width, height: 930 });
    await p.locator("#nguon-luc").scrollIntoViewIfNeeded();
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
      width,
    );
    await board.screenshot({
      path: "qa/resources-" + width + ".jpg",
      quality: 84,
    });
  }
  for (const [group, role, answer] of [
    ["Tài trợ", "Doanh nghiệp", true],
    ["Địa điểm", "Nhà trường", true],
    ["Chuyên môn", "Mentor", false],
    ["Đồng tổ chức", "Đại diện CLB", true],
  ] as const) {
    await click(group);
    await board.getByText("Soạn lời mời").first().click();
    await expect(p.getByLabel("Nội dung thư mời")).toHaveValue(/150 người/);
    await click("Gửi đề xuất demo");
    if (group === "Tài trợ")
      await expect(board.locator(".cash-strip")).toContainText("6.550.000 đ");
    await click("Xem vai " + role + " →");
    await expect(p.locator("#thu-hop-tac")).toContainText("150 người");
    await click(answer ? "Đồng ý hợp tác" : "Từ chối hợp tác");
    await click("Về kế hoạch của BTC →");
    await expect(board.locator(".resource-list")).toContainText(
      answer ? "Đã chấp nhận" : "Đã từ chối",
    );
  }
  await expect(board.locator(".cash-strip>div").last()).toContainText("0 đ");
  await click("Duyệt bản nháp");
  await click("Công bố hackathon");
  await p.locator(".task-nav").getByText("Đối tác").click();
  await p
    .getByText("Báo cáo tài trợ", { exact: false })
    .filter({ visible: true })
    .last()
    .click();
  await p.getByLabel("BTC xác nhận đã thực hiện quyền lợi").check();
  await p.reload();
  await board.locator("summary").last().click();
  await expect(
    p.getByLabel("BTC xác nhận đã thực hiện quyền lợi"),
  ).toBeChecked();
  const [report] = await Promise.all([
    p.waitForEvent("download"),
    p.getByText("Tải báo cáo riêng").click(),
  ]);
  expect(report.suggestedFilename()).toMatch(/bao-cao-sponsor/);
  await p.goto("/connect");
  await p.getByText("Xem sự kiện đã công bố →").click();
  await expect(p.locator("main")).not.toContainText("6.550.000");
});
test("Quyền phê duyệt, chống trùng, ngân sách, nội dung riêng và loại sự kiện", async () => {
  const s = seed(),
    draft = makeDraft(input);
  s.studio = draft;
  const send = () =>
    requestResource(s, undefined, "sponsor-0", "Một thư riêng");
  send();
  expect(s.studio.network).toBeUndefined();
  s.role = "org";
  send();
  send();
  const net = s.studio.network!;
  expect(net.invites).toHaveLength(1);
  expect(balance(draft.brief, net).promised).toBe(0);
  expect(
    candidates(draft.brief, net).find((x) => x.id === "sponsor-4")?.amount,
  ).toBe(0);
  replyResource(s, undefined, "sponsor-0", true);
  expect(net.invites[0].status).toBe("Đang chờ");
  s.role = "partner";
  replyResource(s, undefined, "sponsor-0", false);
  replyResource(s, undefined, "sponsor-0", true);
  expect(balance(draft.brief, net).gap).toBe(6550000);
  expect(scenario(s, draft.brief)).toBeNull();
  expect(fundsOf("20 triệu đồng")).toBe(20000000);
  expect(fundsOf("chưa xác định")).toBeNull();
  for (const kind of eventTypes) {
    const d = makeDraft({ ...input, kind });
    const e = publish(d.brief, d.plan, "thu-nghiem-9876abcd");
    const other = fromLink(e.id, fragment(e));
    expect(other?.kind).toBe(kind);
    expect(other?.budget).toBe("");
  }
  const result = await ai(
    new Request("https://demo.test/api/ai/planner", {
      method: "POST",
      body: JSON.stringify({ action: "match", brief: draft.brief }),
    }),
    {},
  );
  expect(await result.json()).toEqual({ mode: "Chế độ mô phỏng" });
});
test("AI chỉ dùng đối tác trong danh mục, từ chối dữ liệu sai và giữ kín đề xuất", async () => {
  const draft = makeDraft({ ...input, contribution: "MÃ-NỘI-BỘ" });
  const event = publish(draft.brief, draft.plan, "noi-bo-12345678");
  expect(draft.notes).toContain("MÃ-NỘI-BỘ");
  expect(JSON.stringify(fromLink(event.id, fragment(event)))).not.toContain(
    "MÃ-NỘI-BỘ",
  );
  const original = global.fetch;
  const run = async (payload: unknown) =>
    (
      await ai(
        new Request("https://demo.test/api/ai/planner", {
          method: "POST",
          body: JSON.stringify(payload),
        }),
        { AI_API_KEY: "mock", AI_MODEL: "mock" },
      )
    ).json();
  try {
    let response: unknown = {
      kind: "Talkshow",
      format: "Trực tuyến",
      reason: "Doanh nghiệp có thể giới thiệu dự án qua buổi hỏi đáp.",
    };
    global.fetch = async () =>
      Response.json({
        choices: [{ message: { content: JSON.stringify(response) } }],
      });
    const chosen = await run({ action: "strategy", request: input });
    expect(chosen.mode).toBe("AI");
    expect(chosen.strategy.kind).toBe("Talkshow");
    const strategy = { kind: "Workshop", format: "Trực tiếp" };
    response = { ...strategy, reason: "Giải thích. ".repeat(32) };
    expect((await run({ action: "strategy", request: input })).mode).toBe("AI");
    response = { ...strategy, reason: "x".repeat(601) };
    expect((await run({ action: "strategy", request: input })).mode).toBe("Chế độ mô phỏng");
    const preparation = "Phân công tình nguyện viên kiểm tra thiết bị.";
    const { capacity, duration, format, audience, goal } = draft.brief;
    const generated = {
      capacity, duration, format, audience, goal,
      plan: { ...draft.plan, preparation },
    };
    response = generated;
    const repaired = await run(input);
    expect(repaired.mode).toBe("AI");
    expect(repaired.notes).toContain(preparation);
    expect(repaired.plan).not.toHaveProperty("preparation");
    response = { ...generated, preparation: "Thông tin mâu thuẫn" };
    expect((await run(input)).mode).toBe("Chế độ mô phỏng");
    const matches = candidates(draft.brief).map((c) => ({
      id: c.id,
      pitch: "Hướng dẫn các đội sinh viên thử nghiệm ý tưởng.",
    }));
    response = { matches };
    const request = { action: "match", brief: draft.brief };
    expect((await run(request)).mode).toBe("AI");
    matches[0].id = "ngoai-danh-muc";
    expect((await run(request)).mode).toBe("Chế độ mô phỏng");
    response = { kind: "bịa" };
    expect((await run({ action: "strategy", request: input })).mode).toBe(
      "Chế độ mô phỏng",
    );
  } finally {
    global.fetch = original;
  }
});
