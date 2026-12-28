import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("the kitten responds on the desk and in Walk without playing audio", async t => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  await page.route("**/api/weather", route => route.fulfill({ status: 204 }));
  await page.goto(`http://127.0.0.1:${process.env.PORT || 3000}/?season=default#workspace`, { waitUntil: "domcontentloaded" });

  const desk = page.locator("#workspace");
  await desk.locator("[data-ready]").waitFor();
  await desk.locator("[data-object=cat]").click();
  await desk.getByText(/Mrrp/).waitFor();
  await desk.getByRole("button", { name: "Pet kitten" }).press("Enter");
  await desk.getByText(/Purr/).waitFor();
  await desk.getByRole("button", { name: "Walk", exact: true }).click();
  const walk = page.getByRole("dialog", { name: "Inside my workspace" });
  const cat = walk.getByRole("button", { name: "Pet kitten" });
  await walk.locator("canvas").waitFor();
  await page.keyboard.down("ArrowRight");
  try {
    await cat.waitFor({ timeout: 5000 });
  } finally {
    await page.keyboard.up("ArrowRight");
  }
  await cat.click();
  await walk.getByText(/Mrrp/).waitFor();
  assert.equal(await page.locator("#background-music").evaluate(audio => audio.paused), true);
});
