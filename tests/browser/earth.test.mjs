import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";

let browser;
before(async () => {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
});
after(async () => browser?.close());

async function open(t, hash, { mobile = false, fallback = false } = {}) {
  const page = await browser.newPage({
    baseURL: `http://127.0.0.1:${process.env.PORT || 3000}`,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    hasTouch: mobile, isMobile: mobile,
    reducedMotion: mobile ? "reduce" : "no-preference",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.route("**/api/contact", route => route.fulfill({ json: { success: true } }));
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  if (fallback) await page.route("**/assets/earth/day.webp", route => route.abort());
  await page.goto("/?season=default" + hash, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Seasonal theme/ }).waitFor();
  return page;
}

test("Earth loads near Contact and flies once after a successful message", async t => {
  const page = await open(t, "");
  assert.equal(await page.evaluate(() => performance.getEntriesByType("resource")
    .filter(r => r.name.includes("/assets/earth/")).length), 0);
  await page.getByLabel("Full name").fill("Test");
  await page.getByLabel("Email Address").fill("test@example.invalid");
  await page.getByLabel("Your Message").fill("A local test message");
  await page.locator('form button[type="submit"]').click();
  await page.getByText("Sent!", { exact: true }).waitFor();
  const plane = page.locator("#contact .lucide-send");
  assert.equal(await plane.count(), 0);
  const surface = page.locator("#contact canvas");
  await surface.evaluate(el => el.scrollIntoView({ block: "center" }));
  await plane.waitFor();
  await plane.waitFor({ state: "detached" });
  await page.getByRole("button", { name: "Return to Vietnam" }).waitFor();
  const box = await surface.boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 75, y + 18, { steps: 6 });
  await page.mouse.up();
  const pin = await page.locator("#contact canvas + div").boundingBox();
  assert.ok(pin.x > x + 50);
  const beforeScroll = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, -300);
  await page.waitForFunction(top => scrollY < top - 20, beforeScroll);
});

test("reduced motion preserves keyboard rotation, touch controls and Vietnam time", async t => {
  const page = await open(t, "#contact", { mobile: true });
  const surface = page.locator("#contact canvas");
  const pin = page.locator("#contact canvas + div");
  await page.getByRole("button", { name: "Return to Vietnam" }).waitFor();
  const initial = await pin.boundingBox();
  await surface.press("ArrowRight");
  const rotated = await pin.boundingBox();
  assert.ok(rotated.x > initial.x + 20);
  await page.getByRole("button", { name: "Zoom in on Earth" }).tap();
  assert.ok((await pin.boundingBox()).x > rotated.x);
  await page.getByRole("button", { name: "Return to Vietnam" }).tap();
  assert.equal((await pin.boundingBox()).x, initial.x);
  assert.equal(await surface.evaluate(el => getComputedStyle(el).touchAction), "pan-y pinch-zoom");
  assert.ok(await page.locator("#contact time").evaluate(el => {
    const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });
    return [Date.now(), Date.now() - 1000].some(now => el.textContent === clock.format(now));
  }));
});

test("a missing texture keeps the static globe, time and contact links available", async t => {
  const page = await open(t, "#contact", { fallback: true });
  await page.locator('#contact [data-fallback="true"]').waitFor();
  assert.match(await page.locator("#contact time").innerText(), /^\d\d:\d\d$/);
  assert.ok(await page.locator('#contact a[href^="mailto:"]').isVisible());
  assert.equal(await page.getByRole("button", { name: "Return to Vietnam" }).count(), 0);
});
