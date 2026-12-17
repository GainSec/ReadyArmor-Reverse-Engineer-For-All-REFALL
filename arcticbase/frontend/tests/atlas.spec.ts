import { expect, test } from "@playwright/test";

const atlas = new URL("../../../docs/index.html", import.meta.url).href;

for (const width of [1280, 390]) {
  test(`architecture guide links and diagram work offline at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: 840 });
    await page.goto(atlas + "#chapter-docsarchitecture");
    const guide = page.locator("#chapter-docsarchitecture");
    await expect(guide.locator("h2").first()).toBeInViewport();
    await expect(guide.locator(".graph-node")).toHaveCount(11);
    await guide.locator('[data-node="Backend"]').click();
    await expect(guide.locator(".graph-edge.is-related")).toHaveCount(2);
    await guide.locator('[data-node="Scheduler"]').press("Enter");
    await expect(guide.locator("figcaption")).toContainText("Standing loop → Module scheduler");

    await guide.getByRole("link", { name: "Research architecture", exact: true }).first().click();
    await expect(page).toHaveURL(atlas + "#chapter-docsresearch-architecture");
    await page.goBack();
    await expect(page).toHaveURL(atlas + "#chapter-docsarchitecture");

    await page.locator("#search-open").click();
    await page.locator("#atlas-search").fill("service flow");
    const target = "#chapter-docsarchitecture-service-flow";
    await page.locator(`#search-results a[href="${target}"]`).click();
    await expect(page.locator(target)).toBeInViewport();
    await page.locator("#chapter-docsfeatures [data-source]").first().click();
    await expect(page.locator("#source-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    if (width < 850) await page.locator("#menu-toggle").click();
    await page.locator('.sidebar [href="#chapter-docsarchitecture"]').click();
    await expect(guide.locator("h2").first()).toBeInViewport();
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    expect(errors).toEqual([]);
  });
}
