import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { availableSeasons } from "../../src/components/seasonal/config.ts";
import { PROJECTS } from "../../src/data/projects.ts";
import { planets } from "../../src/components/sections/skill-universe/planets.ts";

const baseURL = `http://127.0.0.1:${process.env.PORT || 3000}`;
let browser;

before(async () => {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
});

after(async () => browser?.close());

async function open(t, path, mobile = false) {
  const page = await browser.newPage({
    baseURL,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 860 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(10000);
  await page.route("**/api/contact", route => route.abort());
  await page.route("https://api.github.com/**", route => route.fulfill({ json: { followers: 10 } }));
  await page.goto(path, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.getByRole("button", { name: /Seasonal theme/ }).waitFor();
  return page;
}

async function checkPortrait(page, id) {
  const image = page.locator(`#portrait-frame img[src$="/assets/avatars/${id}.webp"]`);
  await image.evaluate(img => img.decode());
  assert.equal(await page.locator("#portrait-frame img").count(), 1);
}

test("homepage identity is present in HTML and stays off error routes", async () => {
  const html = await (await fetch(baseURL)).text();
  assert.match(html, /<h1\b[^>]*>Van Minh<\/h1>/);
  assert.deepEqual(
    Array.from(html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g), match => match[1]),
    ["hero", "summary", "skills", "projects", "resume", "collaborate", "contact", "workspace"],
  );
  const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/);
  const profile = JSON.parse(json[1])["@graph"].find(node => node["@type"] === "ProfilePage");
  assert.equal(profile.mainEntity.name, "Nguyen Van Minh");
  assert.equal(new URL(profile.mainEntity.image).pathname, "/assets/avatars/default.webp");
  const missing = await fetch(baseURL + "/not-a-portfolio-page");
  assert.equal(missing.status, 404);
  const errorPage = await missing.text();
  assert.match(errorPage, /content="noindex"/);
  assert.doesNotMatch(errorPage, /rel="canonical"|content="index, follow"/);
});

test("all sections remain readable without JavaScript", async t => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  t.after(() => page.close());
  await page.goto(baseURL);
  await checkPortrait(page, "default");
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth &&
    [...document.querySelectorAll("main h1, main h2")].every(el => el.checkVisibility({ opacityProperty: true }))));
  assert.equal(await page.locator("#projects article").first().evaluate(card =>
    getComputedStyle(card.parentElement.parentElement).overflowX), "auto");
});

test("the home logo tilts without shifting its link and respects reduced motion", async t => {
  const page = await open(t, "/?season=default");
  const home = page.getByRole("link", { name: "Nguyen Van Minh home" });
  await page.waitForFunction(() => document.querySelector("header").getBoundingClientRect().top === 0);
  const bounds = await home.boundingBox();
  const mark = home.locator("svg");
  const transform = () => mark.evaluate(svg => getComputedStyle(svg).transform);
  const rest = await transform();
  await home.hover({ position: { x: 70, y: 15 } });
  await page.waitForFunction(() => getComputedStyle(document.querySelector("#nvm-logo svg")).transform.startsWith("matrix3d"));
  assert.deepEqual(await home.boundingBox(), bounds);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await transform(), rest);
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  await home.press("Enter");
  await page.waitForFunction(() => window.scrollY === 0);
});

test("music is opt-in, loops and resets to 50% on reload", async t => {
  const page = await open(t, "/?season=default", true);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.getByRole("button", { name: "Seasonal theme: Default" }).waitFor();
  const player = page.locator("header audio");
  const header = page.locator("header");
  const play = header.getByRole("button", { name: "Play Hello Vietnam" });
  const logo = await page.getByRole("link", { name: "Nguyen Van Minh home" }).boundingBox();
  const speaker = await play.boundingBox();
  const calendar = await header.getByRole("button", { name: /Seasonal theme/ }).boundingBox();
  const theme = await header.getByRole("button", { name: "Toggle theme" }).boundingBox();
  assert.ok(logo.x + logo.width <= speaker.x);
  assert.equal(calendar.x - speaker.x, theme.x - calendar.x);
  const panel = header.getByRole("button", { name: "Music volume" });
  const slider = page.getByRole("slider", { name: "Music volume" });
  assert.equal(await player.evaluate(audio => audio.paused && !audio.src && audio.loop), true);
  assert.equal(await page.evaluate(() => performance.getEntriesByType("resource")
    .some(entry => entry.name.endsWith("hello-vietnam.mp3"))), false);

  await play.tap();
  assert.equal(await slider.inputValue(), "50");
  await page.waitForFunction(() => document.querySelector("header audio").currentTime > 0);
  await slider.press("ArrowLeft");
  assert.equal(await player.evaluate(audio => audio.volume), 0.49);
  await page.keyboard.press("Escape");
  await slider.waitFor({ state: "hidden" });
  await panel.tap();
  assert.ok(await player.evaluate(audio => !audio.paused));
  assert.equal(await slider.inputValue(), "49");
  await slider.press("End");
  assert.equal(await player.evaluate(audio => audio.volume), 1);
  await slider.press("Home");
  assert.equal(await player.evaluate(audio => audio.volume), 0);
  await page.getByRole("button", { name: "Pause", exact: true }).tap();
  assert.ok(await player.evaluate(audio => audio.paused && audio.currentTime > 0));

  await page.reload();
  await play.waitFor();
  assert.ok(await player.evaluate(audio => audio.paused && !audio.src));
  await play.tap();
  assert.equal(await slider.inputValue(), "50");
});

test("section titles reveal and stay pinned below the navigation while scrolling", async t => {
  const page = await open(t, "/#summary");
  for (const id of ["summary", "skills", "projects", "resume"]) {
    await page.evaluate(id => { location.hash = id; }, id);
    await page.waitForFunction(id => {
      const title = document.querySelector(`#${id} h2`);
      const top = title.getBoundingClientRect().top;
      return getComputedStyle(title).opacity === "1" && top > 70 && top < innerHeight;
    }, id);
    await page.evaluate(() => window.scrollBy({ top: 285, behavior: "instant" }));
    await page.waitForFunction(id => {
      const title = document.querySelector(`#${id} h2`);
      return getComputedStyle(title).opacity === "1" && Math.abs(title.getBoundingClientRect().top - 70) < 1;
    }, id);
  }
});

test("the initial anchor survives the Projects pin and keyboard navigation", async t => {
  const page = await open(t, "/?ref=test&season=default#resume");
  await page.getByRole("button", { name: "Seasonal theme: Default" }).waitFor();
  await page.waitForFunction(() => Math.abs(document.querySelector("#resume").getBoundingClientRect().top - 72) < 2);
  assert.equal(page.url(), baseURL + "/?ref=test#resume");
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.click();
  const skills = page.locator('header a[href="#skills"]');
  await skills.waitFor();
  assert.equal(await page.locator('header a[href^="#"]').last().getAttribute("href"), "#workspace");
  await skills.press("Enter");
  await skills.waitFor({ state: "hidden" });
  await page.waitForURL(/#skills$/);
  await menu.click();
  await skills.waitFor();
  await page.keyboard.press("Escape");
  await skills.waitFor({ state: "hidden" });
  assert.ok(await menu.evaluate(button => button === document.activeElement));
  await page.setViewportSize({ width: 1920, height: 1200 });
  // Let the resize handler realign Skills before scrolling away from it.
  await page.waitForFunction(() => Math.abs(document.querySelector("#skills").getBoundingClientRect().top - 72) < 2);
  await page.evaluate(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
    // Reproduce a resize delivered before the pending scroll event.
    window.dispatchEvent(new Event("resize"));
  });
  await page.waitForURL(/\?ref=test#workspace$/);
});

test("scroll to top reverses wheel momentum and reduced motion freezes the stars", async t => {
  const page = await open(t, "/?season=default");
  await page.getByText("#OpenToWork", { exact: true }).waitFor();
  await page.mouse.wheel(0, 1900);
  await page.waitForFunction(() => window.scrollY > 300);
  await page.getByRole("button", { name: "Scroll to top" }).click();
  await page.waitForFunction(() => window.scrollY === 0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  const stars = page.locator("canvas.size-full");
  const snapshot = () => stars.evaluate(canvas => canvas.toDataURL());
  await page.waitForFunction(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const still = await snapshot();
  await page.mouse.wheel(0, 480);
  await page.waitForFunction(() => window.scrollY > 0);
  assert.ok(still === await snapshot());
});

test("workspace objects share navigation, music, colour mode and season with the page", async t => {
  const page = await open(t, "/?season=default#workspace", true);
  await page.setViewportSize({ width: 320, height: 740 });
  const desk = page.locator("#workspace");
  const object = id => desk.locator(`[data-object="${id}"]`);
  await desk.locator("[data-ready]").waitFor();
  assert.equal(await object("book").locator("..").getAttribute("href"), "#resume");
  await object("laptop").tap();
  const mac = page.getByRole("dialog", { name: "MacBook" });
  assert.equal(await mac.getByRole("link", { name: "GitHub" }).getAttribute("href"),
    await page.locator('#contact a[href^="https://github.com/"]').getAttribute("href"));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
  await mac.getByRole("button", { name: "Close", exact: true }).tap();
  await mac.waitFor({ state: "hidden" });
  for (const id of ["projects", "contact"]) await desk.locator(`a[href="#${id}"]`).waitFor();
  await object("cup").tap();
  await desk.getByText(/418/).waitFor();
  const wasDark = await page.locator("html").evaluate(el => el.classList.contains("dark"));
  await object("lamp").tap();
  await page.waitForFunction(previous => document.documentElement.classList.contains("dark") !== previous, wasDark);
  await object("speaker").tap();
  await page.locator("header").getByRole("button", { name: "Music volume" }).waitFor();
  await object("calendar").tap();
  await page.getByRole("menuitemradio", { name: "Christmas" }).tap();
  await page.getByRole("button", { name: "Seasonal theme: Christmas" }).waitFor();
  await desk.getByRole("button", { name: "Pause music" }).press("Enter");
  await page.waitForFunction(() => document.querySelector("header audio").paused);
  await desk.getByRole("link", { name: "Contact" }).tap();
  await page.waitForURL(/#contact$/);
});

test("dragging workspace links rotates the room and wheel zoom requires Explore", async t => {
  const page = await open(t, "/?season=default#workspace");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const desk = page.locator("#workspace");
  const monitor = desk.locator('[data-object="monitor"]');
  const canvas = desk.locator("canvas");
  await monitor.waitFor();
  const start = await monitor.boundingBox();
  const x = start.x + start.width / 2, y = start.y + start.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 150, y + 30, { steps: 6 });
  await page.mouse.up();
  await page.waitForFunction(x => document.querySelector('[data-object="monitor"]').getBoundingClientRect().x < x - 10, start.x);
  assert.ok(page.url().endsWith("#workspace"));
  await canvas.dblclick({ position: { x: 85, y: 110 } });
  await page.waitForFunction(x => Math.abs(document.querySelector('[data-object="monitor"]').getBoundingClientRect().x - x) < 1, start.x);
  await desk.getByRole("button", { name: "Explore", exact: true }).click();
  const scroll = await page.evaluate(() => scrollY);
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -120);
  await page.waitForFunction(w => document.querySelector('[data-object="monitor"]').getBoundingClientRect().width > w * 1.3, start.width);
  assert.equal(await page.evaluate(() => scrollY), scroll);
  await page.keyboard.press("Escape");
  await desk.getByRole("button", { name: "Explore", exact: true }).waitFor();
  await page.mouse.wheel(0, -100);
  await page.waitForFunction(y => scrollY < y, scroll);
});

test("Skill Universe rotates, opens matching projects and restores keyboard focus", async t => {
  const page = await open(t, "/?season=default#skills");
  const panel = page.getByRole("region", { name: "Skill Universe" });
  await panel.getByRole("button", { name: "Reset orbits" }).waitFor();
  assert.equal(await panel.getByRole("button", { name: /^(Pause|Play) orbits$/ }).count(), 0);
  assert.equal(await panel.evaluate(el => getComputedStyle(el).backgroundColor), "rgba(0, 0, 0, 0)");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const java = panel.getByRole("button", { name: "Java", exact: true });
  const start = await java.boundingBox();
  await page.mouse.move(start.x + 22, start.y + 22);
  await page.mouse.down();
  await page.mouse.move(start.x + 110, start.y + 22, { steps: 5 });
  await page.mouse.up();
  assert.notEqual((await java.boundingBox()).y, start.y);
  await panel.getByRole("button", { name: "Reset orbits" }).click();
  for (const planet of planets) {
    const button = panel.getByRole("button", { name: planet.name, exact: true });
    await button.press("Enter");
    await panel.getByRole("heading", { name: planet.name, exact: true }).waitFor();
    const expected = PROJECTS.filter(project => project.techIds.includes(planet.id));
    assert.ok(expected.length > 0);
    assert.deepEqual(await panel.getByRole("link").evaluateAll(links => links.map(link => link.getAttribute("href"))),
      expected.map(project => project.url));
    await page.keyboard.press("Escape");
    await button.and(page.locator(":focus")).waitFor();
  }
});

test("project tilt loads near the track and respects reduced motion", async t => {
  const page = await open(t, "/?season=default");
  const glare = page.locator("#projects .js-tilt-glare");
  await page.getByRole("button", { name: "Seasonal theme: Default" }).waitFor();
  assert.equal(await glare.count(), 0);
  await page.evaluate(() => { location.hash = "projects"; });
  await glare.first().waitFor({ state: "attached" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await glare.first().waitFor({ state: "detached" });
});

test("the preview selector covers all events and a reload restores Auto", async t => {
  const page = await open(t, "/?season=default", true);
  const selector = page.getByRole("button", { name: /Seasonal theme/ });
  const portrait = page.locator("#portrait-frame");
  const availability = portrait.getByText("#OpenToWork", { exact: true });
  const wish = portrait.locator('p[aria-live="polite"]');
  const home = page.getByRole("link", { name: "Nguyen Van Minh home" });
  const tint = () => home.evaluate(link => getComputedStyle(link).getPropertyValue("--logo-tint"));
  await page.getByRole("button", { name: "Seasonal theme: Default" }).waitFor();
  await availability.waitFor();
  const defaultTint = await tint();
  const select = async name => {
    await selector.click();
    await page.getByRole("menuitemradio", { name, exact: true }).click();
  };
  for (const season of availableSeasons) {
    await select(season.name);
    await checkPortrait(page, season.id);
    const greeting = season.id === "hung-kings" ? portrait.getByText(season.name, { exact: true }) : wish;
    await greeting.waitFor();
    assert.notEqual(await tint(), defaultTint);
    assert.equal(await availability.count(), 0);
    if (season.id === "hung-kings") assert.equal(await wish.count(), 0);
    if (season.id === "christmas") {
      assert.notEqual(await home.evaluate(link => getComputedStyle(link, "::after").backgroundImage), "none");
    }
    assert.equal(await selector.getAttribute("title"), "Seasonal theme: " + season.name);
    if (season.id === "birthday") {
      await page.getByRole("button", { name: "Blow out the candles" }).tap();
      await page.getByRole("button", { name: "Relight the candles" }).tap();
    }
    await select("Default");
    await checkPortrait(page, "default");
    await greeting.waitFor({ state: "detached" });
    await availability.waitFor();
    assert.equal(await tint(), defaultTint);
  }
  await page.route("**/assets/avatars/birthday.webp", route => route.abort());
  await select("Birthday");
  await page.getByRole("button", { name: "Blow out the candles" }).waitFor();
  await checkPortrait(page, "default");
  await page.unroute("**/assets/avatars/birthday.webp");
  await select("Christmas");
  await checkPortrait(page, "christmas");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Seasonal theme: Auto" }).waitFor();
});

test("a slow contact submission preserves retries and allows another draft", { timeout: 45000 }, async t => {
  const page = await open(t, "/#collaborate");
  const name = page.getByLabel("Full name");
  const message = page.getByLabel("Your Message");
  const submit = page.locator('form button[type="submit"]');
  await name.pressSequentially("nn");
  assert.equal(await page.locator('img[alt="Nyan Cat"]').count(), 0);
  await page.getByLabel("Email Address").fill("test@example.invalid");
  await message.fill("A local test message");
  await page.route("**/api/contact", route => route.fulfill({ status: 503, body: "Offline" }), { times: 1 });
  await submit.click();
  await page.getByText("Error", { exact: true }).first().waitFor();
  assert.equal(await message.inputValue(), "A local test message");

  const { promise, resolve } = Promise.withResolvers();
  await page.route("**/api/contact", route => resolve(route), { times: 1 });
  await submit.click();
  const request = await promise;
  assert.equal(await message.isEditable(), false);
  await request.fulfill({ json: { success: true } });
  await page.getByText("Sent!", { exact: true }).waitFor();
  assert.equal(await message.inputValue(), "");
  await name.fill("New draft");
  assert.ok(await submit.isEnabled());
});

test("CV requests wait until needed and a failed download stops loading", async t => {
  const page = await open(t, "/?season=default", true);
  await page.getByRole("button", { name: "Seasonal theme: Default" }).waitFor();
  assert.equal(await page.evaluate(() => performance.getEntriesByType("resource")
    .filter(r => /\.pdf$|pdf\.worker/.test(r.name)).length), 0);
  await page.route("**/*.pdf", route => route.abort());
  await page.locator('#hero a[href="#resume"]').click();
  await page.getByText("Preview unavailable").waitFor();
  assert.equal(new URL(page.url()).hash, "#resume");
  assert.equal(await page.locator("#resume .animate-spin").count(), 0);
  assert.ok(await page.getByRole("link", { name: "Download CV" }).isVisible());
});
