import { chromium } from "playwright";
import assert from "node:assert/strict";
import cases from "./src/cases.js";
import { score } from "./src/score.js";
assert.deepEqual(score("SHEEP", "EEEEE"), [
  "miss",
  "miss",
  "exact",
  "exact",
  "miss",
]);
assert.deepEqual(score("SHEEP", "PEEPS"), [
  "near",
  "near",
  "exact",
  "miss",
  "near",
]);
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--no-sandbox"],
});
try {
  for (const [width, height] of [
    [390, 844],
    [1366, 768],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: width === 390 ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(3500);
    page.on("pageerror", (e) => console.error(e));
    const click = (t) => page.getByText(t, { exact: true }).first().click();
    const shot = async (n) => {
      await page.waitForTimeout(700);
      await page.screenshot({ path: "/tmp/" + n + width + ".png" });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    };
    await page.goto(process.env.URL || "http://127.0.0.1:5173");
    await shot("intro");
    await click("Start investigating");
    await shot("board");
    for (const [i, c] of cases.entries()) {
      if (i === 1) await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator(".pin").nth(i).click();
      if (!i) await shot("case");
      for (let n = 0; n < 3; n++) await click("Next clue →");
      await click("Crack password →");
      if (!i) {
        await page.keyboard.press("Enter");
        await page.getByText(/Enter 8/).waitFor();
        await click("N");
        await page.keyboard.type("i");
        await click("Case file");
        await shot("file");
        await page.keyboard.press("Escape");
        await page.reload();
        await click("Start investigating");
        await page.locator(".pin").first().click();
        assert.equal(await page.locator(".current").textContent(), "NI");
        await page.keyboard.type("aaaaaa");
        await page.keyboard.press("Enter");
        await page.getByText(/Guess 2/).waitFor();
        await shot("grid");
      }
      await page.keyboard.type(c.password.toLowerCase());
      await page.keyboard.press("Enter");
      await page.locator(".paper .stamp").waitFor();
      assert.equal(await page.locator(".paper .stamp").innerText(), "SOLVED");
      if (!i) await shot("verdict");
      await click("Case board");
      console.log(width, c.name);
    }
    await page.getByText("10 / 10 solved").waitFor();
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await click("Start investigating");
    await page.locator(".pin").first().click();
    for (let n = 0; n < 3; n++) await click("Next clue →");
    await click("Crack password →");
    for (let n = 1; n <= 5; n++) {
      await page.getByText(new RegExp("Guess " + n)).waitFor();
      await page.keyboard.type("00000000");
      await click("Enter");
    }
    await page.getByText("Unsolved", { exact: true }).waitFor();
    await click("Retry");
    await page.getByText("Student ID").waitFor();
    console.log(width, "passed", cases.length);
    await page.close();
  }
} finally {
  await browser.close();
}
