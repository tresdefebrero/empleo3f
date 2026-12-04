"use client";

import { hasModifierKey } from "@/utils/browser/modifier-keys";
import { preferredScrollBehavior } from "@/lib/browser/motion-preference";
import type { OfferIndexSection } from "@/types/offers/listing";
import { useEffect, useState, type MouseEvent } from "react";

export function useOfferSectionIndex(sections: OfferIndexSection[]) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const targets = sections.flatMap(({ id }) => {
      const target = document.getElementById(id);
      return target ? [target] : [];
    });
    if (!targets.length) return;
    const first = targets[0];
    let readingLine = 0;
    let frame = 0,
      restoreFrame = 0;
    function measureOffset() {
      // The anchor margin includes the compact offer header and the gap below it.
      readingLine =
        (Number.parseFloat(getComputedStyle(first).scrollMarginTop) || 0) + 2;
      schedule();
    }
    function update() {
      frame = 0;
      const atBottom =
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2;
      let current = targets[0];
      for (const target of targets) {
        if (!atBottom && target.getBoundingClientRect().top > readingLine)
          break;
        current = target;
      }
      setActive(current.id);
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    function restore() {
      // Streamed content can arrive after the browser first tries to resolve the fragment.
      const hashTarget = targets.find(
        (target) =>
          "#" + encodeURIComponent(target.id) === window.location.hash,
      );
      if (hashTarget) {
        hashTarget.scrollIntoView({ block: "start", behavior: "instant" });
        setActive(hashTarget.id);
      }
      schedule();
    }
    function restoreAfterNavigation() {
      cancelAnimationFrame(restoreFrame);
      restoreFrame = requestAnimationFrame(restore);
    }
    measureOffset();
    restoreAfterNavigation();
    const resize = new ResizeObserver(schedule);
    for (const target of targets) resize.observe(target);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measureOffset);
    window.addEventListener("pageshow", restoreAfterNavigation);
    window.addEventListener("hashchange", restoreAfterNavigation);
    window.addEventListener("popstate", restoreAfterNavigation);
    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(restoreFrame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measureOffset);
      window.removeEventListener("pageshow", restoreAfterNavigation);
      window.removeEventListener("hashchange", restoreAfterNavigation);
      window.removeEventListener("popstate", restoreAfterNavigation);
    };
  }, [sections]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.defaultPrevented || event.button || hasModifierKey(event)) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const hash = "#" + encodeURIComponent(id);
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    setActive(id);
    // Keyboard users can continue from the destination rather than traversing the index again.
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({
      block: "start",
      behavior: preferredScrollBehavior(),
    });
  }
  return { active, navigate };
}
