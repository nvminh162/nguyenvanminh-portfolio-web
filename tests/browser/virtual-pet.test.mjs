import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

const baseURL = `http://127.0.0.1:${process.env.PORT || 3000}`;

test("petting, season changes, music and dismissal share one cat", async t => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  await page.goto("/?season=default", { waitUntil: "domcontentloaded" });
  const pet = page.getByRole("button", { name: "Pet the cat" });
  const stage = page.locator("[data-ready][data-season]");
  await pet.tap();
  assert.equal(await stage.getAttribute("data-happy"), "");
  await page.getByRole("button", { name: /Seasonal theme/ }).tap();
  await page.getByRole("menuitemradio", { name: "Christmas" }).tap();
  await pet.waitFor();
  assert.equal(await pet.textContent(), "🎄");
  await page.getByRole("button", { name: "Play Hello Vietnam" }).tap();
  await page.locator("[data-dancing]").waitFor({ state: "attached" });
  await page.getByRole("button", { name: "Pause", exact: true }).tap();
  await page.locator("[data-dancing]").waitFor({ state: "detached" });
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await pet.waitFor();
  assert.equal(await stage.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  await pet.tap();
  await page.getByRole("button", { name: "Hide cat" }).tap();
  assert.equal(await pet.count(), 0);

  await page.setViewportSize({ width: 1440, height: 860 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await pet.waitFor();
  await page.getByRole("button", { name: "Open menu" }).click();
  await pet.waitFor({ state: "hidden" });
  await page.keyboard.press("Escape");
  await pet.press("Enter");
  assert.equal(await stage.getAttribute("data-happy"), "");
  await page.keyboard.press("Escape");
  assert.equal(await pet.count(), 0);
});
