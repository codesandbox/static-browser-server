import { expect, Page, test } from "@playwright/test";

const INDEX = "<!DOCTYPE html><html><body><h1>Hello from the preview</h1></body></html>";

async function startPreview(
  page: Page,
  baseUrl: string,
  files: Record<string, string>
): Promise<string> {
  await page.goto("/");
  return page.evaluate(
    ([baseUrl, files]) => window.startPreview(baseUrl, files),
    [baseUrl, files] as const
  );
}

async function mountPreview(page: Page, url: string, id: string) {
  await page.evaluate(([url, id]) => window.mountPreview(url, id), [url, id]);
  return page.frameLocator(`#${id}`);
}

test.describe("subdomain mode (default)", () => {
  test("serves each preview from <id>-<host>", async ({ page }) => {
    const url = await startPreview(page, "http://preview.localhost:3100/", {
      "/index.html": INDEX,
    });

    expect(url).toMatch(/^http:\/\/[0-9a-f]+-preview\.localhost:3100\/$/);
    const frame = await mountPreview(page, url, "preview");
    await expect(frame.locator("h1")).toHaveText("Hello from the preview");
  });
});

test.describe("path mode ({id} in the base URL)", () => {
  const BASE_URL = "http://localhost:3100/p/{id}/";

  test("serves each preview under /p/<id>/ on the base host", async ({
    page,
  }) => {
    const url = await startPreview(page, BASE_URL, { "/index.html": INDEX });

    expect(url).toMatch(/^http:\/\/localhost:3100\/p\/[0-9a-f]+\/$/);
    const frame = await mountPreview(page, url, "preview");
    await expect(frame.locator("h1")).toHaveText("Hello from the preview");
  });

  test("serves relative subresources and nested pages", async ({ page }) => {
    const url = await startPreview(page, BASE_URL, {
      "/index.html":
        '<!DOCTYPE html><html><head><link rel="stylesheet" href="css/site.css"></head>' +
        '<body><h1>Index</h1><a href="sub/page.html">next</a></body></html>',
      "/css/site.css": "h1 { color: rgb(255, 0, 0); }",
      "/sub/page.html": "<!DOCTYPE html><html><body><h1>Nested</h1></body></html>",
    });

    const frame = await mountPreview(page, url, "preview");
    await expect(frame.locator("h1")).toHaveCSS("color", "rgb(255, 0, 0)");
    await frame.locator("a").click();
    await expect(frame.locator("h1")).toHaveText("Nested");
  });

  test("serves root-relative subresources from the preview's files", async ({
    page,
  }) => {
    const url = await startPreview(page, BASE_URL, {
      "/index.html":
        '<!DOCTYPE html><html><head><link rel="stylesheet" href="/css/site.css"></head>' +
        "<body><h1>Index</h1></body></html>",
      "/css/site.css": "h1 { color: rgb(255, 0, 0); }",
    });

    const frame = await mountPreview(page, url, "preview");
    await expect(frame.locator("h1")).toHaveCSS("color", "rgb(255, 0, 0)");
  });

  test("keeps previews that run at the same time apart", async ({ page }) => {
    const first = await startPreview(page, BASE_URL, {
      "/index.html": "<!DOCTYPE html><html><body><h1>First</h1></body></html>",
    });
    const second = await page.evaluate(
      ([baseUrl]) =>
        window.startPreview(baseUrl, {
          "/index.html": "<!DOCTYPE html><html><body><h1>Second</h1></body></html>",
        }),
      [BASE_URL]
    );

    expect(second).not.toBe(first);
    const firstFrame = await mountPreview(page, first, "first");
    const secondFrame = await mountPreview(page, second, "second");
    await expect(firstFrame.locator("h1")).toHaveText("First");
    await expect(secondFrame.locator("h1")).toHaveText("Second");
  });
});
