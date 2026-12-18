import { expect, test } from "@playwright/test";

test("Trang khởi động khi tiện ích thêm thuộc tính trước lúc React tải", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" && /hydrat|server rendered/i.test(msg.text()))
      errors.push(msg.text().slice(0, 140));
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (!document.querySelector("body > .loading, #app")) return;
      observer.disconnect();
      document.body.setAttribute("bis_register", "test");
      document.body.setAttribute(
        "__processed_7d7b3a5b-93f9-4ca2-9c9a-183b3f3226fc__",
        "true",
      );
      window.addEventListener("load", () => {
        document.body.setAttribute("bis_skin_checked", "1");
      });
      for (const node of document.querySelectorAll("body > div"))
        node.setAttribute("bis_skin_checked", "1");
      performance.mark("extension-markers-added");
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(
    await page.evaluate(
      () => performance.getEntriesByName("extension-markers-added").length,
    ),
  ).toBe(1);
  await expect(page.locator("body")).toHaveAttribute("bis_register", "test");
  await expect(page.locator("body")).toHaveAttribute("bis_skin_checked", "1");
  expect(errors).toEqual([]);
});
