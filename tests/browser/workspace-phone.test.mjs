import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";
import { availableSeasons } from "../../src/components/seasonal/config.ts";

test("the phone shares the portfolio player, browses portraits and returns to Contact", async t => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true, isMobile: true, reducedMotion: "reduce", timezoneId: "UTC",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  await page.goto(`http://127.0.0.1:${process.env.PORT || 3000}/?season=birthday#workspace`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Seasonal theme: Birthday" }).waitFor();
  await page.locator("#workspace").getByRole("button", { name: "Open phone" }).tap();
  const phone = page.getByRole("dialog", { name: /phone/i });
  const button = name => phone.getByRole("button", { name, exact: true });
  const time = await phone.locator("time").innerText();
  const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" });
  assert.ok(time === format.format() || time === format.format(Date.now() - 60000));
  await button("Unlock phone").tap();
  await button("Play music").tap();
  await button("Pause music").waitFor();
  await phone.getByRole("slider", { name: "Music volume" }).press("ArrowRight");
  await button("Photos").tap();
  assert.equal(await button("Birthday").getAttribute("aria-pressed"), "true");
  for (const season of availableSeasons) await button(season.name).waitFor();
  await button("Christmas").tap();
  await phone.locator('figure img[src$="christmas.webp"]').evaluate(image => image.decode());
  await button("Back to home").tap();
  await phone.locator('img[src$="birthday.webp"]').waitFor();
  await button("Pause music").tap();
  await button("Social").tap();
  assert.match(await phone.getByRole("link", { name: "GitHub" }).getAttribute("href"), /^https:\/\/github\.com\//);
  await button("Back to home").tap();
  await button("Lock").tap();
  await button("Unlock phone").press("Enter");
  await button("Contacts").tap();
  assert.equal(await phone.locator('img[src$="birthday.webp"]').evaluate(image => getComputedStyle(image).filter), "none");
  assert.equal(await phone.locator('a[href^="mailto:"], a[href^="tel:"]').count(), 2);
  await phone.getByRole("link", { name: "Go to Contact" }).tap();
  await phone.waitFor({ state: "hidden" });
  await page.waitForURL(/#contact$/);
  await page.locator("header").getByRole("button", { name: "Play Hello Vietnam" }).tap();
  assert.equal(await page.getByRole("slider", { name: "Music volume" }).inputValue(), "51");
  assert.deepEqual(errors, []);
});
