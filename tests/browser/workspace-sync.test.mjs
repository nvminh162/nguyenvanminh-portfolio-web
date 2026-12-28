import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("MinhOS, MacBook and iPhone share wallpapers, appearance and playback on mobile", async t => {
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
  await page.goto(`http://127.0.0.1:${process.env.PORT || 3000}/#workspace`, { waitUntil: "domcontentloaded" });
  const desk = page.locator("#workspace");
  const button = (root, name) => root.getByRole("button", { name, exact: true });
  const dialog = name => page.getByRole("dialog", { name, exact: true });
  const desktop = dialog("MinhOS");
  const mac = dialog("MacBook");
  const controls = dialog("Control Center");
  const phone = dialog(/iPhone/i);
  const season = root => root.getByLabel("Seasonal theme");
  const selected = async (root, name) => assert.equal(await button(root, name).getAttribute("aria-pressed"), "true");

  await button(desk, "Open MinhOS").tap();
  await button(desktop, "Power on MinhOS").tap();
  await button(desktop, "Open Settings").tap();
  await selected(desktop, "Wave");
  await button(desktop, "Ocean").tap();
  await button(desktop, "Light").tap();
  await season(desktop).selectOption("birthday");
  await button(desktop, "Close").tap();

  await button(desk, "Open MacBook").tap();
  await mac.locator('[data-wallpaper="ocean"]').waitFor();
  await button(mac, "Control Center").tap();
  await selected(controls, "Ocean");
  await selected(controls, "Light");
  assert.equal(await season(controls).inputValue(), "birthday");
  await button(controls, "Forest").tap();
  await button(controls, "Play Hello Vietnam").tap();
  await button(controls, "Pause Hello Vietnam").waitFor();
  await controls.getByRole("slider", { name: "Music volume" }).press("ArrowRight");
  await page.keyboard.press("Escape");
  await button(mac, "Close").tap();

  await button(desk, "Open iPhone").tap();
  await phone.locator('[data-wallpaper="forest"]').waitFor();
  await button(phone, "Unlock iPhone").tap();
  await button(phone, "Pause music").waitFor();
  await button(phone, "Control Center").tap();
  assert.equal(await phone.getByRole("slider", { name: "Music volume" }).inputValue(), "51");
  await button(phone, "Done").tap();
  await button(phone, "Settings").tap();
  await selected(phone, "Forest");
  assert.equal(await season(phone).inputValue(), "birthday");
  await button(phone, "Dark").tap();
  await button(phone, "Bay").tap();
  await button(phone, "Close").tap();

  await button(desk, "Open MinhOS").tap();
  await button(desktop, "Power on MinhOS").tap();
  await desktop.locator('[data-wallpaper="bay"]').waitFor();
  await button(desktop, "Open Settings").tap();
  await selected(desktop, "Dark");
  await selected(desktop, "Bay");

  await page.reload({ waitUntil: "domcontentloaded" });
  await button(desk, "Open MacBook").tap();
  await mac.locator('[data-wallpaper="wave"]').waitFor();
  await button(mac, "Control Center").tap();
  assert.equal(await season(controls).inputValue(), "auto");
  await button(controls, "Play Hello Vietnam").waitFor();
});
