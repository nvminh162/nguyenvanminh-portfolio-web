import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("workspace badges reward each action once and work without storage or WebGL", async t => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  const page = await browser.newPage({
    viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    await browser.close();
    assert.deepEqual(errors, []);
  });
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return type === "webgl2" ? null : original.call(this, type, ...args);
    };
  });
  await page.goto(`http://127.0.0.1:${process.env.PORT || 3000}/?season=default#workspace`, { waitUntil: "domcontentloaded" });
  const desk = page.locator("#workspace");
  const button = name => desk.getByRole("button", { name, exact: true });
  const collection = page.getByRole("dialog", { name: "Workspace badges" });
  await desk.locator("[data-fallback=true]").waitFor();
  await button("Pet kitten").tap();
  await button("Pet kitten").tap();
  await button("Coffee break").tap();
  await button("Badges").tap();
  await collection.getByText("2 of 6 collected").waitFor();
  assert.equal(await collection.getByText("Locked").count(), 4);
  assert.ok(await collection.evaluate(el => el.scrollWidth <= el.clientWidth));
  await page.keyboard.press("Escape");
  await collection.waitFor({ state: "hidden" });
  await page.reload({ waitUntil: "domcontentloaded" });
  await desk.locator("[data-fallback=true]").waitFor();
  assert.match(await button("Badges").innerText(), /2\/6/);
  for (const name of ["Open MinhOS", "Open MacBook", "Open iPhone"]) {
    await button(name).tap();
    await page.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).tap();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
  }
  const start = Date.now();
  await page.clock.setFixedTime(start);
  await button("Focus").tap();
  await page.getByRole("dialog", { name: "Focus timer" }).getByRole("button", { name: "Start" }).tap();
  await page.keyboard.press("Escape");
  await page.clock.setFixedTime(start + 25 * 60000);
  await button("Focus done").waitFor();
  await button("Badges").tap();
  await collection.getByText("Collection complete!").waitFor();
  assert.equal(await collection.getByText("Collected", { exact: true }).count(), 6);

  await page.addInitScript(() => {
    for (const method of ["getItem", "setItem"]) {
      const original = Storage.prototype[method];
      Storage.prototype[method] = function(key, ...args) {
        if (key === "portfolio:workspace-badges") throw new DOMException("Storage blocked", "SecurityError");
        return original.call(this, key, ...args);
      };
    }
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await desk.locator("[data-fallback=true]").waitFor();
  await button("Coffee break").tap();
  await button("Coffee break").tap();
  await button("Badges").tap();
  await collection.getByText("Barista").waitFor();
  assert.equal(await collection.getByText("Collected", { exact: true }).count(), 1);
});
