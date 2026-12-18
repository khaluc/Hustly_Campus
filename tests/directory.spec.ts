import { expect, test } from "@playwright/test";
import { campuses, organizers, briefSchema, initialBrief } from "../lib/model";
import { findCampuses, locations, matchesField } from "../lib/directory";

test("Mỗi cơ sở có ID duy nhất và có thể tổ chức workshop demo", () => {
  expect(campuses.length).toBeGreaterThan(300);
  expect(new Set(campuses.map((c) => c.id)).size).toBe(campuses.length);
  expect(new Set(campuses.map((c) => c.name)).size).toBe(campuses.length);
  expect(locations.length).toBeGreaterThanOrEqual(31);
  for (const c of campuses) {
    expect(c.id).toMatch(/^[a-z0-9-]+$/);
    expect(c.name).not.toMatch(
      /Cao đẳng|Đại học Sông Hồng|Đại học Đông Hải|Đại học Nam Việt|Học viện Phù Sa/,
    );
    const organizerId = organizers.find((row) => row.campus.id === c.id)?.id;
    expect(
      briefSchema.safeParse({ ...initialBrief(), organizerId }).success,
    ).toBeTruthy();
  }
  expect(findCampuses("DFA")[0].id).toBe("ma-hty");
  expect(findCampuses("bách khoa hà nội")[0].id).toBe("hust");
  expect(findCampuses("HUST")[0].id).toBe("hust");
  expect(findCampuses("PTIT")).toHaveLength(2);
  expect(findCampuses("FTU")).toHaveLength(3);
  for (const city of locations) {
    expect(findCampuses(city)).toEqual(campuses.filter((c) => c.city === city));
  }
  expect(findCampuses("HCM")).toEqual(findCampuses("TP. Hồ Chí Minh"));
  expect(findCampuses("TPHCM")).toEqual(findCampuses("Sài Gòn"));
  expect(findCampuses("ĐH Bách khoa TP.HCM")[0].id).toBe("hcmut");
  expect(matchesField(campuses[0], "Y")).toBeFalsy();
});
test("Tra cứu học viện, chọn trường khi onboarding và tổ chức hoạt động", async ({
  page: p,
}) => {
  await p.goto("/campus");
  await expect(p.locator(".school-card")).toHaveCount(12);
  await p.getByRole("button", { name: /Xem thêm/ }).click();
  await expect(p.locator(".school-card")).toHaveCount(36);
  await p.getByLabel("Loại hình").selectOption("Học viện");
  await p.getByLabel("Từ khóa").fill("hoc vien ngoai giao");
  await expect(p.locator(".school-card")).toHaveCount(1);
  await p.locator(".school-card").click();
  await expect(p.getByRole("heading", { level: 1 })).toHaveText(
    "Học viện Ngoại giao",
  );
  await p.getByRole("button", { name: "Tham gia campus" }).click();
  await expect(p.locator("select[name=campus]")).toHaveValue("ma-hqt");
  await p.getByLabel("Tìm trường hoặc học viện").fill("VinUni");
  await p.locator("select[name=campus]").selectOption("vinuni");
  await expect(p.locator("select[name=campus]")).toHaveValue("vinuni");
  await p.goto("/campus/song-hong");
  await expect(p.locator("h1")).toHaveText("Đại học Bách khoa Hà Nội");
  await p.goto("/");
  await p.getByText("Tổ chức cùng Hustly", { exact: true }).first().click();
  await p.getByRole("link", { name: "Tạo workshop" }).click();
  await p.getByLabel("Tìm trường hoặc học viện").fill("FTU");
  await p.locator("select[name=campus]").selectOption("ma-nth");
  await p.getByRole("button", { name: "Tạo bản nháp bằng AI" }).click();
  await p.getByRole("button", { name: "Duyệt bản nháp" }).click();
  await p.getByRole("button", { name: "Công bố workshop" }).click();
  await p.getByText(/Đã công bố workshop/).waitFor();
  await p.goto("/campus/ma-nth");
  await expect(p.locator(".event-card")).toHaveCount(1);
});
