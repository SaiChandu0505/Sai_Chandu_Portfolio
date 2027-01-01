import { useEffect } from "react";

// Keep touch and keyboard feedback independent of hover. Retarget an interrupted
// press from the current scale so rapid taps never jump back to the first frame.
export function usePress() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const options = { signal: controller.signal, capture: true };
    const active = new Map<HTMLElement, Animation>();
    const held = new Map<string, HTMLElement>();
    const target = (event: Event) =>
      event.target instanceof Element
        ? event.target.closest<HTMLElement>(
            "button:not(:disabled),a.btn,.social a,.links a,nav a,summary",
          )
        : null;
    function animate(el: HTMLElement, down: boolean) {
      const start = parseFloat(getComputedStyle(el).scale) || 1;
      active.get(el)?.cancel();
      const compact = el.matches(
        ".float,.social a,button:not(.btn,.card,.step,.text,.pill)",
      );
      const floor = compact
        ? 0.9
        : el.matches(".card,.step,.links a,summary")
          ? 0.982
          : 0.955;
      const frames = down
        ? [{ scale: start }, { scale: floor }]
        : [
            { scale: start, easing: "ease-out" },
            {
              scale: Math.min(start, floor + 0.012),
              offset: start > floor + 0.017 ? 0.12 : 0.01,
              easing: "cubic-bezier(.2,.7,.2,1)",
            },
            {
              scale: 1 + (1 - floor) * 0.21,
              offset: 0.62,
              easing: "ease-in-out",
            },
            { scale: 1 },
          ];
      const effect = el.animate(frames, {
        duration: down ? 92 : 365,
        fill: down ? "forwards" : "none",
        easing: down ? "cubic-bezier(.2,.8,.3,1)" : "linear",
      });
      active.set(el, effect);
      if (!down)
        effect.onfinish = () => {
          if (active.get(el) === effect) active.delete(el);
        };
    }
    function release(id: string) {
      const el = held.get(id);
      if (!el) return;
      held.delete(id);
      if (el.isConnected && !reduced.matches) animate(el, false);
      else {
        active.get(el)?.cancel();
        active.delete(el);
      }
    }
    function press(e: Event, id: string) {
      const el = target(e);
      if (!el || reduced.matches || held.has(id) || !el.animate) return;
      held.set(id, el);
      animate(el, true);
    }
    function reset() {
      active.forEach((a) => a.cancel());
      active.clear();
      held.clear();
    }
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (e.isPrimary && e.button === 0) press(e, "p" + e.pointerId);
      },
      options,
    );
    for (const name of ["pointerup", "pointercancel"] as const)
      window.addEventListener(name, (e) => release("p" + e.pointerId), options);
    window.addEventListener(
      "keydown",
      (e) => {
        if (
          !e.repeat &&
          (e.key === "Enter" || (e.key === " " && target(e)?.matches("button")))
        )
          press(e, e.key);
      },
      options,
    );
    window.addEventListener("keyup", (e) => release(e.key), options);
    window.addEventListener("blur", reset, { signal: controller.signal });
    reduced.addEventListener("change", reset, { signal: controller.signal });
    return () => {
      controller.abort();
      reset();
    };
  }, []);
}
