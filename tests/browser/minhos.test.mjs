import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

async function workspace(t, { reducedMotion = "reduce", webgl = true } = {}) {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  const page = await browser.newPage({ viewport: { width: 1280, height: 840 }, reducedMotion });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    await browser.close();
    assert.deepEqual(errors, []);
  });
  if (!webgl) await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return type === "webgl2" ? null : getContext.call(this, type, ...args);
    };
  });
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  await page.route("**/api/contact", route => route.fulfill({ status: 503, json: { error: "Try again later." } }));
  await page.goto(`http://127.0.0.1:${process.env.PORT || 3000}/?season=default#workspace`, { waitUntil: "domcontentloaded" });
  const desk = page.locator("#workspace");
  await desk.locator(webgl ? "[data-ready]" : "[data-fallback=true]").waitFor();
  const dialog = page.getByRole("dialog");
  const button = name => dialog.getByRole("button", { name, exact: true });
  return { page, desk, dialog, button };
}

test("the 3D monitor boots MinhOS and keeps minimized apps and portfolio settings in sync", async t => {
  const { page, desk, dialog, button } = await workspace(t, { reducedMotion: "no-preference" });
  await desk.locator('[data-object="monitor"]').click();
  await button("Power on MinhOS").click();
  await button("Open Terminal").click();
  await button("Window").click();
  await page.getByRole("menuitem", { name: "Show desktop" }).click();
  await dialog.getByLabel("Terminal command").waitFor({ state: "hidden" });
  await button("Go").click();
  await page.getByRole("menuitem", { name: "Terminal" }).click();
  const command = dialog.getByLabel("Terminal command");
  await command.fill("whoami");
  await command.press("Enter");
  await dialog.getByText(/Nguyen Van Minh/).waitFor();
  await button("Minimize Terminal").click();
  await command.waitFor({ state: "hidden" });
  await button("Open Terminal").click();
  await dialog.getByText(/Nguyen Van Minh/).waitFor();
  await command.fill("code");
  await command.press("Enter");
  const editor = dialog.getByLabel("Edit profile.ts");
  const sample = await editor.inputValue();
  await editor.fill("minh");
  assert.equal(await page.getByRole("dialog").count(), 1);
  await button("Maximize Code").click();
  await button("Reset").click();
  assert.equal(await editor.inputValue(), sample);
  await button("Restore Code").click();
  await button("Open Settings").click();
  assert.equal(await button("Wave").getAttribute("aria-pressed"), "true");
  await button("Forest").click();
  assert.equal(await button("Forest").getAttribute("aria-pressed"), "true");
  await dialog.getByLabel("Seasonal theme").selectOption("birthday");
  await button("Apple menu").click();
  await page.getByRole("menuitem", { name: "Shut down MinhOS" }).click();
  await page.getByRole("button", { name: "Seasonal theme: Birthday" }).waitFor();
  await desk.locator("canvas").waitFor();
});

test("MacBook reads the local draft, preserves both panes across layouts and resets on exit", async t => {
  const { page, desk, dialog, button } = await workspace(t);
  await desk.locator('[data-object="laptop"]').click();
  const editor = dialog.getByLabel("Edit profile.ts");
  const command = dialog.getByLabel("Terminal command");
  const original = await editor.inputValue();
  await command.waitFor();
  await editor.fill("const draft = '<b>local</b>'");
  await button("cat profile.ts").click();
  const log = dialog.getByRole("log");
  await log.getByText(await editor.inputValue(), { exact: true }).waitFor();
  await page.setViewportSize({ width: 360, height: 740 });
  await command.waitFor({ state: "hidden" });
  await button("Terminal").click();
  await log.getByText(/local/).waitFor();
  await command.fill("code");
  await command.press("Enter");
  await editor.and(page.locator(":focus")).waitFor();
  assert.match(await editor.inputValue(), /local/);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await desk.getByRole("button", { name: "Open MacBook" }).click();
  assert.equal(await editor.inputValue(), original);
  await button("Terminal").click();
  assert.equal(await log.innerText(), "");
});

test("Walk reuses the desk, allows movement, sitting and keyboard interaction", async t => {
  const { page, desk, dialog, button } = await workspace(t);
  const canvas = await desk.locator("canvas").elementHandle();
  const walk = desk.getByRole("button", { name: "Walk", exact: true });
  await walk.click();
  await dialog.locator("canvas").waitFor();
  assert.ok(await canvas.evaluate(el => el.closest('[role="dialog"]') !== null));
  const monitor = button("Open MinhOS");
  const start = await monitor.boundingBox();
  await page.keyboard.down("a");
  await page.waitForFunction(x => document.querySelector("[data-marker=monitor]").getBoundingClientRect().x > x + 12, start.x);
  await page.keyboard.up("a");
  await button("Sit down").click();
  await dialog.locator("[data-marker=monitor][data-nearest]").waitFor();
  await page.keyboard.press("e");
  await button("Power on MinhOS").waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  // Radix restores focus on the next task after the dialog unmounts.
  await walk.and(page.locator(":focus")).waitFor({ timeout: 2500 });
  assert.ok(await canvas.evaluate(el => el.closest("#workspace") !== null));
});

test("without WebGL visitors can still open the desktop and retry a failed mail draft", async t => {
  const { desk, dialog, button } = await workspace(t, { webgl: false });
  await desk.getByRole("button", { name: "Open MinhOS" }).click();
  await button("Power on MinhOS").click();
  await button("Open Mail").click();
  const name = dialog.getByLabel("Full name");
  await name.fill("Test");
  await dialog.getByLabel("Email Address").fill("test@example.invalid");
  await dialog.getByLabel("Your Message").fill("A local test message");
  await dialog.locator('form button[type="submit"]').click();
  await dialog.getByText("Try again later.").waitFor();
  assert.equal(await name.inputValue(), "Test");
  await button("Open Files").click();
  await dialog.getByRole("link", { name: /Portfolio \/ Projects/ }).click();
  await dialog.waitFor({ state: "hidden" });
  await desk.page().waitForURL(/#projects$/);
});
