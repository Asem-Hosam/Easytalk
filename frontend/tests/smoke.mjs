import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4192, strictPort: true },
});
const browser = await chromium.launch({
  channel:
    process.env.BROWSER_CHANNEL ||
    (process.platform === "win32" ? "msedge" : undefined),
});
try {
  const page = await browser.newPage({ baseURL: "http://127.0.0.1:4192" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.waitForSelector(".heroArtwork");
  await page.waitForTimeout(1100);
  console.log(
    "Landing resource bytes",
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .reduce((t, r) => t + r.encodedBodySize, 0),
    ),
  );

  page.setDefaultTimeout(10000);
  const loc = (s) => page.locator(s).first();
  const click = (s) => loc(s).click();
  const wait = (s) => loc(s).waitFor();
  const check = async (label) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    if (overflow > 1) errors.push(label + " overflow " + overflow);
  };
  await page.addInitScript(() => {
    window.clips = [];
    window.localPlays = [];

    const OriginalAudio = window.Audio;
    window.Audio = function (url) {
      const a = new OriginalAudio(url);
      a.addEventListener("playing", () =>
        window.localPlays.push([a.src, a.playbackRate]),
      );
      return a;
    };
    class Recognition {
      start() {
        this.onstart?.();
      }
      stop() {
        setTimeout(() => {
          this.onresult?.({ results: [[{ transcript: "Bir kahve lütfen." }]] });
          this.onend?.();
        }, 120);
      }
      abort() {
        this.onend?.();
      }
    }
    window.SpeechRecognition = window.webkitSpeechRecognition = Recognition;
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [],
        cancel() {},
        speak(u) {
          window.clips.push([u.text, u.lang, u.rate]);
          u.onstart();
          setTimeout(() => u.onend(), 80);
        },
      },
    });
  });
  await page.route("https://api.dictionaryapi.dev/**", (r) => r.abort());
  for (const dark of [false, true]) {
    await page.setViewportSize({
      width: dark ? 390 : 1366,
      height: dark ? 840 : 900,
    });
    await page.goto("/");
    if (dark) await click(".themeToggleBtn");
    await page.waitForFunction(
      (d) => document.documentElement.classList.contains("dark") === d,
      dark,
    );
    await page.waitForTimeout(850);
    await check("home");

    await click(".voiceLangBtn:nth-child(4)");
    await loc("#practice").scrollIntoViewIfNeeded();
    assert.match(await loc(".soundHead .choiceTrigger").innerText(), /German/);
    await click(".voiceLangBtn:nth-child(2)");
    await click(".voiceNextBtn");
    await click(".soundHead .btn");
    for (let i = 1; i <= 4; i++) {
      await click(".soundStep:nth-child(" + i + ")");
      await page.waitForFunction(
        (n) => document.querySelectorAll(".soundStep small svg").length === n,
        i,
      );
    }
    await page.waitForFunction(() =>
      document.querySelector(".soundFoot").innerText.includes("4/4"),
    );
    assert.ok(
      await page.evaluate(() =>
        window.localPlays
          .slice(-4)
          .every(([url, rate]) => url.includes("/speech/es/") && rate < 0.71),
      ),
    );
    await click(".demoModes button:nth-child(2)");
    await click(".demoAnswers button:nth-child(2)");
    await click(".miniQuiz .btn");
    await click(".demoModes button:nth-child(3)");
    await click(".wbank__tile");
    await click(".wbank__go");
    await wait(".wbank__verdict");
    await click(".demoModes button");
    const choose = async (i) => {
      await click(".soundHead .choiceTrigger");
      await page.getByRole("option").nth(i).click();
      await page.locator(".choiceLayer").waitFor({ state: "detached" });
    };
    await choose(8);
    await click(".soundStep");
    await page.waitForTimeout(500);
    await page.waitForFunction(() =>
      window.localPlays.at(-1)?.[0].includes("/speech/de/"),
    );
    for (const [i, locale] of [
      "en-GB",
      "en-US",
      "en-AU",
      "en-CA",
      "en-IE",
      "en-NZ",
      "es-ES",
      "fr-FR",
      "de-DE",
      "tr-TR",
    ].entries()) {
      await choose(i);
      await click(".soundStep");
      if (i < 6)
        assert.equal(await page.evaluate(() => window.clips.at(-1)[1]), locale);
      else
        await page.waitForFunction(
          (code) =>
            window.localPlays.at(-1)?.[0].includes("/speech/" + code + "/"),
          locale.slice(0, 2),
        );
    }
    await choose(0);
    await page.evaluate(() => {
      window.speechSynthesis.speak = (u) => u.onerror();
    });
    await click(".soundStep");
    await wait(".audioStatus[data-phase=error]");
    await check("sound demo");
    for (const [path, selector] of Object.entries({
      login: "input",
      register: "input",
      profile: ".pfLayout",
      dashboard: ".dashHero",
      lessons: 'a[href="/lessons/2"]',
      "lessons/1": ".lsVisualCard",
      quizzes: ".qzSimpleCard",
      chat: ".tutorComposerInput",
    })) {
      console.log(path);
      await page.goto("/" + path);
      await wait(selector);
      assert.equal(
        await page.evaluate(() =>
          document.documentElement.classList.contains("dark"),
        ),
        dark,
      );
      await check(path);
      if (path === "profile") {
        await click('[aria-label="Proficiency level"]');
        await page.getByRole("option").nth(1).click();
        assert.equal(
          await page.evaluate(() => localStorage.getItem("level")),
          '"Intermediate"',
        );
        await click('[aria-label="Learning goal"]');
        await page.keyboard.press("Escape");
      }
      if (path === "dashboard") {
        await click(".courseTrigger");
        await wait(".courseMenu");
        await click(".courseFromRow .choiceTrigger");
        await page.getByRole("option").nth(1).click();
        await wait(".courseMenu");
        await check("picker");
      }
      if (path === "lessons/1") {
        await click('[aria-label="Exit lesson"]');
        await wait(".exitPractice[open]");
        await page.keyboard.press("Escape");
        await click(".lsVisualCard:nth-child(2)");
        await click(".qzPrimaryAction");
        await wait(".qzVerdictInfo");
        await click(".qzPrimaryAction");
        await click(".qzGhostBtn");
        await click(".qzAudioSlowPill");
        await click(".wbank__tile");
        await wait(".wbank__picked button");
        assert.equal(
          await loc(".qzSessionTop").evaluate(
            (el) => getComputedStyle(el).borderBottomWidth,
          ),
          "0px",
        );
        await check("word bank");
        await click(".wbank__skip");
        await click(".qzGhostBtn");
        await wait(".completeBadge");
      }
      if (path === "quizzes") {
        await loc(".assessmentSearch input").fill("xyz-no-match");
        await wait(".qzEmptyState");
        await click('[aria-label="Clear search"]');
        await click(".assessmentFilters button:nth-child(3)");
        await wait(".qzSimpleCard");
        await click(".assessmentFilters button");
        await click(selector);
        await click('[aria-label="Exit assessment"]');
        await wait(".exitPractice[open]");
        await click(".exitPractice .btn");
        await wait(".qzGhostBtn, .wbank__skip");
        for (let i = 0; i < 24; i++) {
          if (await loc(".qzStatBox").isVisible()) break;
          if (await loc(".qzAudioSlowPill").isVisible())
            await click(".qzAudioSlowPill");
          await click(
            ".qzBottomDock.idle .qzGhostBtn, .qzVerdictRight .qzPrimaryAction, .wbank__skip",
          );
          await page.waitForTimeout(420);
        }
        await wait(".qzStatBox");
        assert.equal(await page.locator(".qzBreakdownStatus.skip").count(), 5);
        assert.equal(
          await loc(".qzSkillBarFill").evaluate((el) => el.offsetWidth),
          0,
        );
        await check("results");
      }
      if (path === "chat") {
        const sizes = await page
          .locator(".tutorSkillPill2D")
          .evaluateAll((nodes) =>
            nodes.map((n) => n.offsetWidth + "x" + n.offsetHeight),
          );
        assert.equal(sizes.length, 4);
        assert.equal(new Set(sizes).size, 1);
        await click('[aria-label="All Skills"]');
        await wait(".tutorPopover.skills");
        await click(".tutorPopover.skills button");
        await click('[aria-label="Tutor settings"]');
        await click(".tutorSettingField .choiceTrigger");
        await page.getByRole("option").nth(1).click();
        await wait(".tutorPopover.settings");
        await click('[aria-label="Tutor settings"]');
        await click(".tutor2dMicBtn");
        await wait(".tutorListenStrip");
        await click(".tutorStopChip");
        await page.waitForFunction(
          () =>
            document.querySelector(".tutorComposerInput").value ===
            "Bir kahve lütfen.",
        );
        assert.equal(await page.locator(".tutorMsgRow").count(), 0);
        assert.equal(
          await loc(".tutorBottomWrap").evaluate(
            (el) => getComputedStyle(el).borderTopWidth,
          ),
          "0px",
        );
        await loc(selector).fill("Hello");
        await click(".tutor2dSendBtn");
        await page.waitForTimeout(1100);
        await wait(".tutorMsgRow.assistant");
        await click('.tutorMsgRow.assistant [aria-label="Listen slowly"]');
        await check("chat reply");
      }
    }
  }

  assert.deepEqual(errors, []);
  console.log("Both theme checks passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
