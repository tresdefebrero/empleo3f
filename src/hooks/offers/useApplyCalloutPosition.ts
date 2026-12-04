"use client";

import { reducedMotionPreference } from "@/lib/browser/motion-preference";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export function useApplyCalloutPosition(id: string) {
  const card = useRef<HTMLElement>(null);
  const [atBottom, setAtBottom] = useState(false);
  const placedBelow = useRef(false);
  const animateArrival = useRef(false);
  const motion = useRef<Animation | null>(null);

  useEffect(() => {
    const article = document.getElementById("detalle-oferta");
    const node = card.current;
    if (!article || !node) return;
    const desktop = window.matchMedia("(min-width: 48rem)");
    const firstSection = article.querySelector("section");
    let stickyOffset = 0,
      frame = 0;
    function measureOffset() {
      stickyOffset = firstSection
        ? parseFloat(getComputedStyle(firstSection).scrollMarginTop) || 0
        : 0;
      schedule();
    }
    const reducedMotion = reducedMotionPreference();
    let initialized = false;
    let requested = placedBelow.current;
    function measure() {
      frame = 0;
      const rect = article!.getBoundingClientRect();
      const next =
        desktop.matches &&
        rect.top <= stickyOffset + 1 &&
        rect.bottom <=
          window.innerHeight - Math.min(200, window.innerHeight / 3);
      const animate = initialized && desktop.matches && !reducedMotion.matches;
      initialized = true;
      if (requested === next && (animate || !motion.current)) return;
      requested = next;
      const opacity = getComputedStyle(node!).opacity;
      motion.current?.cancel();
      motion.current = null;
      if (next === placedBelow.current) {
        if (animate && Number(opacity) < 1) {
          motion.current = node!.animate([{ opacity }, { opacity: 1 }], 450);
        }
        return;
      }
      function relocate() {
        placedBelow.current = next;
        animateArrival.current = animate;
        setAtBottom(next);
      }
      if (!animate) {
        relocate();
        return;
      }
      // Keep the card in its original grid cell until it is fully transparent.
      const exit = node!.animate(
        [
          { opacity, transform: "translateY(0)" },
          { opacity: 0, transform: "translateY(32px)" },
        ],
        { duration: 950, easing: "ease-in-out", fill: "forwards" },
      );
      motion.current = exit;
      exit.onfinish = () => {
        if (motion.current === exit && requested === next) relocate();
      };
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(article);
    measureOffset();
    reducedMotion.addEventListener("change", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measureOffset);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", schedule);
      motion.current?.cancel();
      motion.current = null;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measureOffset);
    };
  }, [id]);

  useLayoutEffect(() => {
    const node = card.current;
    if (!node || !animateArrival.current) return;
    animateArrival.current = false;
    motion.current?.cancel();
    // The new cell supplies the final width. Only opacity changes below the article.
    motion.current = node.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: 120,
      duration: 850,
      easing: "ease-in-out",
      fill: "backwards",
    });
  }, [atBottom]);

  return { atBottom, card };
}
