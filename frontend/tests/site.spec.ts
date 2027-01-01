import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("Responsive layout and navigation", async ({ page }) => {
  await page.goto("/");
  for (const width of [1920, 1440, 1024, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 850 });
    await expect(page.locator("h1")).toContainText("Kaligatla");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("navigation").getByText("Projects").click();
  await expect(page).toHaveURL(/#projects/);
  await page.getByLabel("Switch theme").click();
  await expect(page.locator(".site")).toHaveClass(/light/);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
});
test("Contact validation and offline chat", async ({ page }) => {
  await page.goto("/contact");
  await page.getByText("Send Message").click();
  await expect(page.locator("form").getByRole("alert")).toHaveCount(4);
  await page.getByLabel("Open Ask Chandu AI").click();
  await page.getByLabel("Question", { exact: true }).fill("Show me Authfy");
  await page.getByLabel("Send", { exact: true }).click();
  await expect(page.getByRole("log")).toContainText("JWT");
  await page.getByLabel("Clear conversation").click();
  await expect(page.getByRole("log")).not.toContainText("JWT");
});
test("case studies and PDF", async ({ page }) => {
  await page.goto("/projects/authfy");
  await page.getByText("Show login").click();
  await expect(page.locator(".flow")).toContainText("JWT");
  const pdf = await page.request.get("/resume.pdf");
  expect((await pdf.body()).subarray(0, 4).toString()).toBe("%PDF");
});
test("Accessibility scan", async ({ page }) => {
  await page.goto("/");
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  console.log(
    result.violations.map((x) => [
      x.id,
      x.nodes
        .slice(0, 2)
        .map((n) => n.html)
        .join(" "),
    ]),
  );
  expect(result.violations.filter((x) => x.impact === "critical")).toEqual([]);
});
test("Hover lifts the main action, then keyboard and pointer presses settle", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const button = page.getByRole("link", { name: "Explore My Work" });
  await button.hover();
  await expect
    .poll(() => button.evaluate((el) => getComputedStyle(el).translate))
    .toContain("-3px");
  const theme = page.getByLabel("Switch theme");
  await theme.hover();
  await page.mouse.down();
  await expect
    .poll(() => theme.evaluate((el) => getComputedStyle(el).scale))
    .toBe("0.9");
  await page.mouse.up();
  await expect(page.locator(".site")).toHaveClass(/light/);
  await expect
    .poll(() => theme.evaluate((el) => getComputedStyle(el).scale))
    .toBe("none");
  await theme.focus();
  await page.keyboard.down("Space");
  await expect
    .poll(() => theme.evaluate((el) => getComputedStyle(el).scale))
    .toBe("0.9");
  await page.keyboard.up("Space");
  await expect
    .poll(() => theme.evaluate((el) => getComputedStyle(el).scale))
    .toBe("none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await theme.hover();
  await page.mouse.down();
  expect(await theme.evaluate((el) => el.getAnimations().length)).toBe(0);
  await page.mouse.up();
});
test("Touch controls release cleanly", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "no-preference",
  });
  await page.goto("/");
  const theme = page.getByLabel("Switch theme");
  await theme.tap();
  await expect(page.locator(".site")).toHaveClass(/light/);
  await expect
    .poll(() => theme.evaluate((el) => getComputedStyle(el).scale))
    .toBe("none");
  await page.getByLabel("Open Ask Chandu AI").tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Close", { exact: true }).tap();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.close();
});
test("A row fades progressively in column order on every pass", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const cards = page.locator("#projects .project");
  await expect(cards.first()).toHaveAttribute("data-reveal", "waiting");
  const place = async (depth: number) =>
    cards.first().evaluate((el, d) => {
      const shift =
        parseFloat((el as HTMLElement).style.getPropertyValue("--reveal-y")) ||
        0;
      window.scrollBy({
        top: el.getBoundingClientRect().top - shift - window.innerHeight + d,
        behavior: "instant",
      });
    }, depth);
  const opacities = () =>
    cards.evaluateAll((nodes) =>
      nodes.map((el) => Number(getComputedStyle(el).opacity)),
    );
  for (let i = 0; i < 2; i++) {
    await place(100);
    await expect
      .poll(async () => {
        const [a, b, c] = await opacities();
        return a > 0.45 && a < 0.6 && c > 0.12 && a > b && b > c;
      })
      .toBe(true);
    await place(320);
    await expect(cards.last()).toHaveCSS("opacity", "1");
    await place(100);
    await expect.poll(async () => (await opacities())[0]).toBeLessThan(0.6);
    await place(-60);
    await expect(cards.first()).toHaveCSS("opacity", "0");
  }
});
test("Cards reappear from the top edge after scrolling back up", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const card = page.locator("#projects .project").first();
  const center = () =>
    card.evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" }),
    );
  await center();
  await expect(card).toHaveCSS("opacity", "1");
  await page
    .locator("#education")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(card).toHaveCSS("opacity", "0");
  await center();
  await expect(card).toHaveCSS("opacity", "1");
});
test("A mid-fade reversal returns to full opacity", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const card = page.locator(".chapters .card").first();
  await expect(card).toHaveAttribute("data-reveal", "waiting");
  await card.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(card).toHaveCSS("opacity", "1");
  await card.evaluate((el) => {
    window.scrollBy({
      top: el.getBoundingClientRect().top - window.innerHeight + 15,
      behavior: "instant",
    });
  });
  await expect(card).toHaveAttribute("data-reveal", "moving");
  await card.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(card).toHaveAttribute("data-reveal", "visible");
  await expect(card).toHaveCSS("opacity", "1");
});
test("Mobile reveals follow scrolling and respect motion settings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 770 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const cards = page.locator(".chapters .card");
  await expect(cards.last()).toHaveAttribute("data-reveal", "waiting");
  await cards
    .first()
    .evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "end" }));
  await expect(cards.first()).toHaveCSS("opacity", "1");
  await expect(cards.last()).toHaveCSS("opacity", "0");
  await cards.last().focus();
  await expect(cards.last()).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-reveal]")).toHaveCount(0);
  await expect(page.locator("#contact form")).toHaveCSS("opacity", "1");
});

test("Hero parallax separates the layers, keeps buttons aligned and reverses", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator("#projects .project").first()).toHaveAttribute(
      "data-reveal",
      "waiting",
    );
    const sample = () =>
      page.evaluate(() => {
        const read = (selector: string, pseudo?: string) =>
          new DOMMatrixReadOnly(
            getComputedStyle(
              document.querySelector(selector)!,
              pseudo,
            ).transform.replace("none", ""),
          ).m42;
        return {
          photo: read(".portrait"),
          halo: read(".halo"),
          glow: read(".hero", "::before"),
          controls: read(".intro .actions"),
        };
      });
    const to = async (top: number) =>
      page.evaluate(
        (y) => window.scrollTo({ top: y, behavior: "instant" }),
        top,
      );
    await to(210);
    await expect.poll(async () => (await sample()).halo).toBeGreaterThan(9);
    const mid = await sample();
    expect(mid.photo).toBeGreaterThan(0);
    expect(mid.halo).toBeGreaterThan(mid.photo);
    expect(mid.glow).toBeGreaterThan(mid.halo);
    expect(mid.controls).toBe(0);
    await to(390);
    await expect
      .poll(async () => (await sample()).halo)
      .toBeGreaterThan(mid.halo + 4);
    await to(0);
    await expect
      .poll(sample)
      .toEqual({ photo: 0, halo: 0, glow: 0, controls: 0 });
    await to(245);
    await expect.poll(async () => (await sample()).photo).toBeGreaterThan(1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect
      .poll(sample)
      .toEqual({ photo: 0, halo: 0, glow: 0, controls: 0 });
    await to(0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("The portrait, purple halo and glow ignore the pointer at every scroll depth", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("#projects .project").first()).toHaveAttribute(
    "data-reveal",
    "waiting",
  );
  const sample = () =>
    page.evaluate(() => {
      const read = (selector: string, pseudo?: string) => {
        const m = new DOMMatrixReadOnly(
          getComputedStyle(
            document.querySelector(selector)!,
            pseudo,
          ).transform.replace("none", ""),
        );
        return [m.m41, m.m42];
      };
      return {
        photo: read(".portrait"),
        halo: read(".halo"),
        glow: read(".hero", "::before"),
        buttons: read(".intro .actions"),
      };
    });
  for (const top of [0, 160]) {
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      top,
    );
    if (top) {
      await expect
        .poll(async () => (await sample()).photo[1])
        .toBeGreaterThan(2);
      await page.waitForTimeout(900);
    }
    const before = await sample();
    for (const [x, y] of [
      [1300, 180],
      [90, 650],
      [930, 420],
      [50, 12],
    ]) {
      await page.mouse.move(x, y, { steps: 4 });
      await page.waitForTimeout(180);
      expect(await sample()).toEqual(before);
    }
  }
});

test("Cards tilt toward either corner and ease back to flat on exit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const card = page.locator(".chapters .card").nth(1);
  await card.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(card).toHaveAttribute("data-reveal", "visible");
  const bounds = (await card.boundingBox())!;
  const move = (pos: number) =>
    page.mouse.move(
      bounds.x + pos * bounds.width,
      bounds.y + pos * bounds.height,
    );
  const tilt = () =>
    card.evaluate((el) => {
      const m = new DOMMatrixReadOnly(
        getComputedStyle(el).transform.replace("none", ""),
      );
      return { x: m.m13, y: m.m23 };
    });
  await move(0.84);
  await expect.poll(async () => (await tilt()).x).toBeGreaterThan(0.03);
  expect((await tilt()).y).toBeGreaterThan(0.02);
  await move(0.16);
  await expect.poll(async () => (await tilt()).x).toBeLessThan(-0.03);
  expect((await tilt()).y).toBeLessThan(-0.02);
  await page.mouse.move(10, 15);
  await expect(card).not.toHaveAttribute("data-tilt", "");
  await expect
    .poll(() =>
      card.evaluate((el) =>
        el
          .getAnimations()
          .some(
            (anim) =>
              anim instanceof CSSTransition &&
              anim.transitionProperty === "transform",
          ),
      ),
    )
    .toBe(true);
  await expect(card).toHaveCSS("transform", "none");
  await move(0.78);
  await expect(card).toHaveAttribute("data-tilt", "");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(card).toHaveCSS("transform", "none");
  await card.click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
});

test("Filtered cards support tilt, respect motion preferences and ignore touch", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 920 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page
    .locator("#skills")
    .getByRole("button", { name: "Exploring" })
    .click();
  await page
    .locator("#skills")
    .getByRole("button", { name: "All", exact: true })
    .click();
  const skill = page.locator("#skills .card").first();
  await skill.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(skill).toHaveAttribute("data-reveal", "visible");
  await skill.dispatchEvent("pointermove", {
    pointerType: "touch",
    clientX: 20,
    clientY: 400,
  });
  await page.waitForTimeout(110);
  await expect(skill).toHaveCSS("transform", "none");
  await skill.hover({ position: { x: 50, y: 50 } });
  await expect(skill).toHaveAttribute("data-tilt", "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(skill).toHaveCSS("transform", "none");
  await expect(skill).not.toHaveAttribute("data-tilt", "");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const selector of [".chat", "#contact form"]) {
    const panel = page.locator(selector).first();
    await panel.hover({ position: { x: 40, y: 120 } });
    await page.waitForTimeout(100);
    await expect(panel).toHaveCSS("transform", "none");
  }
});

test("Introduction plays embedded narration without using device voices", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "speechSynthesis", { value: undefined }),
  );
  await page.goto("/");
  await expect(page.locator("video")).toHaveCount(0);
  await page.locator(".hello .watch").click();
  const clip = page.locator("video");
  await expect
    .poll(() => clip.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.25);
  await expect
    .poll(() =>
      clip.evaluate(
        (v) =>
          (v as HTMLVideoElement & { webkitAudioDecodedByteCount: number })
            .webkitAudioDecodedByteCount,
      ),
    )
    .toBeGreaterThan(0);
  await expect(clip).toHaveJSProperty("muted", false);
  await page.getByRole("button", { name: "Mute narration" }).click();
  await expect(clip).toHaveJSProperty("muted", true);
  await page.getByRole("button", { name: "Enable narration" }).click();
  await expect(clip).toHaveJSProperty("muted", false);
  await page.getByRole("button", { name: "Pause video" }).click();
  await expect(clip).toHaveJSProperty("paused", true);
  await clip.evaluate((v: HTMLVideoElement) => {
    v.currentTime = 21;
  });
  await page.getByRole("button", { name: "Play video" }).click();
  await expect
    .poll(() => clip.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(21);
  await page.keyboard.press("Escape");
  await expect(clip).toHaveCount(0);
});
test("About video has captions and a transcript without browser speech", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "speechSynthesis", { value: undefined }),
  );
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/about");
  await page.getByRole("button", { name: /Watch intro/ }).click();
  const panel = page.getByRole("dialog");
  await expect(panel).toContainText("Captions are on");
  await panel.getByText("Read transcript").click();
  await expect(panel).toContainText("ask Chandu AI about my journey");
  await expect(panel).toContainText("Thank you for visiting my portfolio!");
  await expect(panel).not.toContainText("looking for");
  await expect
    .poll(() =>
      panel.locator("video").evaluate((v: HTMLVideoElement) => v.videoWidth),
    )
    .toBe(1280);
  expect(await panel.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
    true,
  );
  await page.getByLabel("Close", { exact: true }).click();
  await expect(panel).not.toBeVisible();
});

test("Blocked storage keeps the page and theme controls usable", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked by preview", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await page.getByLabel("Switch theme").click();
  await expect(page.locator(".site")).toHaveClass(/light/);
  await expect(page.locator("h1")).toContainText("Kaligatla");
  await page.getByLabel("Switch theme").click();
  await expect(page.locator(".site")).not.toHaveClass(/light/);
  await page.locator(".hello .watch").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(errors).toEqual([]);
});
