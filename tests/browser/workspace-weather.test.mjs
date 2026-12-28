import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("the workspace loads weather on demand and updates a still skyline", async t => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  let requested = false, release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route("**/api/weather", async route => {
    requested = true;
    await pending;
    await route.fulfill({ json: { temperature: 27.6, code: 95 } });
  });
  const url = `http://127.0.0.1:${process.env.PORT || 3000}/?season=default`;
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Seasonal theme: Default" }).waitFor();
  assert.equal(requested, false);
  const desk = page.locator("#workspace");
  await desk.scrollIntoViewIfNeeded();
  await desk.locator("[data-ready]").waitFor();
  const canvas = desk.locator("canvas");
  const sceneTop = () => canvas.evaluate(el => el.getBoundingClientRect().top + window.scrollY);
  const before = await canvas.screenshot();
  const top = await sceneTop();
  release();
  await desk.getByText("Ho Chi Minh City · 28°C · Thunderstorm").waitFor();
  await desk.locator('a[href="https://open-meteo.com/"]').waitFor();
  assert.ok(!before.equals(await canvas.screenshot()));
  assert.equal(await sceneTop(), top);

  await page.setViewportSize({ width: 1280, height: 840 });
  await desk.getByRole("button", { name: "Walk", exact: true }).click();
  const walk = page.getByRole("dialog", { name: "Inside my workspace" });
  await walk.getByText("HCMC · 28°C · Thunderstorm").waitFor();
  await page.setViewportSize({ width: 320, height: 740 });
  await walk.getByRole("link", { name: "Open-Meteo" }).waitFor();
  assert.ok(await walk.locator("header").evaluate(el => el.scrollWidth <= el.clientWidth));
  await page.keyboard.press("Escape");
  await walk.waitFor({ state: "hidden" });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);

  await page.route("**/api/weather", route => route.fulfill({ status: 204 }));
  const unavailable = page.waitForResponse(response => response.url().endsWith("/api/weather") && response.status() === 204);
  await page.reload({ waitUntil: "domcontentloaded" });
  await desk.scrollIntoViewIfNeeded();
  await unavailable;
  await desk.locator("[data-ready]").waitFor();
  assert.equal(await desk.getByText("Open-Meteo").count(), 0);
  assert.deepEqual(errors, []);
});
