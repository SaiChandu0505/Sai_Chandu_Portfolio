import { useEffect } from "react";

// Observe either the row or its children, never both.
const targets = [
  ".block > .wrap > :not(.stats,.timeline,.grid3,.grid4,.split,.flow)",
  ".block > .wrap > :is(.stats,.timeline,.grid3,.grid4,.split,.flow) > *",
  "footer.wrap",
].join(",");

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

// Delegate to the page so newly filtered skill cards work immediately.
// The reveal animation owns translate. CSS eases the separate 3D transform.
function observeTilt() {
  let current: HTMLElement | null = null;
  let frame = 0,
    x = 0,
    y = 0;

  function release() {
    if (!current) return;
    cancelAnimationFrame(frame);
    frame = 0;
    current.removeEventListener("pointerleave", release);
    delete current.dataset.tilt;
    current.style.removeProperty("--tilt-x");
    current.style.removeProperty("--tilt-y");
    current = null;
  }

  function paint() {
    frame = 0;
    if (!current) return;
    const r = current.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dx = 2 * clamp((x - r.left) / r.width) - 1;
    const dy = 2 * clamp((y - r.top) / r.height) - 1;
    // Limit depth on wide timeline entries and tall project cards.
    const pitch = dy * Math.min(5, 1800 / r.height);
    const yaw = -dx * Math.min(6, 2200 / r.width);
    current.style.setProperty("--tilt-x", pitch.toFixed(2) + "deg");
    current.style.setProperty("--tilt-y", yaw.toFixed(2) + "deg");
    current.dataset.tilt = "";
  }

  function track(event: PointerEvent) {
    if (event.pointerType !== "mouse" || event.buttons) return release();
    const card =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>(".card:not(.chat, form)")
        : null;
    if (card !== current) {
      release();
      current = card;
      current?.addEventListener("pointerleave", release);
    }
    if (!current) return;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  document.addEventListener("pointermove", track, options);
  document.addEventListener("pointercancel", release, options);
  document.addEventListener("visibilitychange", release, options);
  window.addEventListener("blur", release, options);
  window.addEventListener("scroll", release, options);
  window.addEventListener("resize", release, options);
  return () => {
    controller.abort();
    release();
  };
}

function observeReveals() {
  const stopTilt = observeTilt();
  const header = document.querySelector("header");
  const hero = document.querySelector<HTMLElement>(".hero");
  const art = hero?.querySelector<HTMLElement>(".art");
  let depth = 0,
    goal = 0;
  const items = Array.from(document.querySelectorAll<HTMLElement>(targets));
  const states = new Map<
    HTMLElement,
    {
      value: number;
      target: number;
      shift: number;
      side: number;
      column: number;
      velocity: number;
      distance: number;
    }
  >();
  let frame = 0,
    lastTime = 0,
    lastScroll = window.scrollY,
    speed = 0,
    dirty = true,
    initial = true;

  function add(el: HTMLElement) {
    states.set(el, {
      value: 0,
      target: 0,
      shift: 0,
      side: 1,
      column: 0,
      velocity: 0,
      distance: el.matches("footer") ? 0 : el.matches(".card,.note") ? 23 : 13,
    });
  }
  items.forEach(add);
  function clear(el: HTMLElement) {
    el.style.removeProperty("--reveal-opacity");
    el.style.removeProperty("--reveal-y");
    delete el.dataset.reveal;
    states.delete(el);
  }

  // Read layout together, before any style changes. Remove our own translation
  // from each measurement so motion can never retrigger itself.
  function measure() {
    const top = header?.getBoundingClientRect().bottom ?? 0;
    // Use the artwork height for the travel limit. On a stacked layout the
    // image occupies only part of the hero, so it needs a shorter movement.
    if (hero && art) {
      const bounds = hero.getBoundingClientRect();
      const progress = clamp(
        (top - bounds.top) / Math.max(1, bounds.height * 0.82),
      );
      goal = progress * Math.min(154, art.clientHeight * 0.18);
    }
    const bottom = window.innerHeight;
    const height = Math.max(1, bottom - top);
    const band = Math.min(175, height * 0.215);
    const atEnd =
      window.scrollY + bottom >= document.documentElement.scrollHeight - 1;
    const rows = new Map<Element, { top: number; column: number }>();
    for (const [el, s] of states) {
      const rect = el.getBoundingClientRect();
      const y = rect.top - s.shift;
      const parent = el.parentElement!;
      const row = rows.get(parent);
      s.column =
        row && Math.abs(y - row.top) < 5 ? Math.min(3, row.column + 1) : 0;
      rows.set(parent, { top: y, column: s.column });
      const fromTop = y + rect.height - top;
      const fromBottom = bottom - y;
      const edge = Math.min(fromTop, fromBottom);
      const side = fromTop < fromBottom ? -1 : 1;
      const range = band * (s.distance === 23 ? 1 : 0.68);
      const offset = s.column * band * 0.115;
      // Depth drives the fade on both edges. Later columns enter slightly
      // farther into view, while stacked mobile cards naturally reset to zero.
      const depth = clamp((edge - 12 - offset) / Math.max(1, range));
      const pinned =
        (side === -1 && window.scrollY <= 1) || (side === 1 && atEnd);
      const focused = edge > 0 && el.contains(document.activeElement);
      s.target = focused || (pinned && edge > 0) ? 1 : smooth(depth);
      if (initial || focused) {
        s.value = s.target;
        s.velocity = 0;
      }
      // Keep direction stable when crossing the center during a fast swipe.
      if (s.value < 0.003 || s.value > 0.997 || s.target < s.value)
        s.side = side;
    }
    dirty = false;
  }

  function paint(
    el: HTMLElement,
    s: { value: number; side: number; shift: number; distance: number },
  ) {
    const partial = s.value > 0 && s.value < 1;
    const state = partial ? "moving" : s.value === 1 ? "visible" : "waiting";
    if (!partial && el.dataset.reveal === state) return;
    s.shift = partial ? s.side * s.distance * (1 - s.value) : 0;
    if (el.dataset.reveal !== state) el.dataset.reveal = state;
    if (partial) {
      el.style.setProperty("--reveal-opacity", String(s.value));
      el.style.setProperty("--reveal-y", s.shift + "px");
    } else {
      el.style.removeProperty("--reveal-opacity");
      el.style.removeProperty("--reveal-y");
    }
  }

  function update(now: number) {
    frame = 0;
    const dt = lastTime
      ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      : 1 / 60;
    lastTime = now;
    const y = window.scrollY;
    const rate = Math.min(1, Math.abs(y - lastScroll) / (dt * 1650));
    speed +=
      (rate - speed) * (1 - Math.exp(-dt / (rate > speed ? 0.055 : 0.19)));
    lastScroll = y;
    if (dirty) measure();

    let active = false;
    // Share the card animation clock. Smooth short wheel steps and settle
    // exactly at zero when navigating back to the top.
    if (hero && depth !== goal) {
      depth += (goal - depth) * (1 - Math.exp(-dt / 0.085));
      if (initial || Math.abs(goal - depth) < 0.04) depth = goal;
      else active = true;
      hero.style.setProperty("--hero-depth", depth.toFixed(3) + "px");
    }
    for (const [el, s] of states) {
      if (s.value === s.target && !s.velocity) {
        if (
          initial ||
          !el.dataset.reveal ||
          (s.value === 1 && el.dataset.reveal !== "visible")
        )
          paint(el, s);
        continue;
      }
      // Exact critically damped step, independent of the display refresh rate.
      // Faster swipes tighten tracking, gentle scrolling gives a longer ease.
      const omega =
        (9.5 + speed * 19) / (1 + s.column * 0.15 * (1 - speed * 0.65));
      const delta = s.value - s.target;
      const mix = s.velocity + omega * delta;
      const decay = Math.exp(-omega * dt);
      s.value = clamp(s.target + (delta + mix * dt) * decay);
      s.velocity = (s.velocity - omega * mix * dt) * decay;
      if (
        Math.abs(s.value - s.target) < 0.002 &&
        Math.abs(s.velocity) < 0.028
      ) {
        s.value = s.target;
        s.velocity = 0;
      } else active = true;
      paint(el, s);
    }
    initial = false;
    if (active) frame = requestAnimationFrame(update);
    else {
      lastTime = 0;
      speed = 0;
    }
  }

  function schedule() {
    dirty = true;
    if (!frame) frame = requestAnimationFrame(update);
  }
  const mutations = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.removedNodes)
        if (node instanceof HTMLElement) clear(node);
      for (const node of record.addedNodes)
        if (node instanceof HTMLElement && node.matches(".card")) add(node);
    }
    schedule();
  });
  const grid = document.querySelector("#skills .grid4");
  if (grid) mutations.observe(grid, { childList: true });
  const resize = new ResizeObserver(schedule);
  document
    .querySelectorAll("header,section,.wrap > .split,.grid4,footer")
    .forEach((el) => resize.observe(el));
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  document.addEventListener("focusin", schedule);
  document.addEventListener("focusout", schedule);
  update(performance.now());
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    document.removeEventListener("focusin", schedule);
    document.removeEventListener("focusout", schedule);
    hero?.style.removeProperty("--hero-depth");
    stopTilt();
    resize.disconnect();
    mutations.disconnect();
    states.forEach((_, el) => clear(el));
  };
}

export function useScrollReveal(route: string) {
  useEffect(() => {
    if (!("ResizeObserver" in window)) return;
    const enabled = window.matchMedia(
      "screen and (prefers-reduced-motion: no-preference)",
    );
    let stop: (() => void) | undefined;
    function sync() {
      stop?.();
      stop = enabled.matches ? observeReveals() : undefined;
    }
    sync();
    enabled.addEventListener("change", sync);
    return () => {
      enabled.removeEventListener("change", sync);
      stop?.();
    };
  }, [route]);
}
