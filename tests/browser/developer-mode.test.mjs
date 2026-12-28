import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("island shortcuts, keyboard travel, section links and WebGL fallback", async t => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  await page.goto(`http://127.0.0.1:${process.env.PORT || 3000}/?season=christmas`, { waitUntil: "domcontentloaded" });
  await page.locator('#portrait-frame img[src$="christmas.webp"]').waitFor();
  const dialog = page.getByRole("dialog", { name: /Island/ });
  const field = page.locator("textarea").first();
  await field.pressSequentially("minh");
  assert.equal(await dialog.count(), 0);
  await field.blur();
  await page.keyboard.type("minh");
  await dialog.locator('img[src$="christmas.webp"]').waitFor();
  if (await dialog.locator("canvas").isVisible()) {
    for (const key of ["w", "ArrowUp", "a", "ArrowLeft"]) await page.keyboard.press(key);
    await dialog.locator('a[href="#projects"]').waitFor();
  }
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.evaluate(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : get.call(this, type, ...args);
    };
  });
  await page.locator("#nvm-logo").click({ clickCount: 5 });
  await dialog.getByText("Choose a destination.").waitFor();
  await dialog.getByRole("button", { name: "Skills" }).click();
  await dialog.locator('a[href="#skills"]').click();
  await dialog.waitFor({ state: "hidden" });
  await page.waitForURL("**/#skills");
  assert.deepEqual(errors, []);
});
