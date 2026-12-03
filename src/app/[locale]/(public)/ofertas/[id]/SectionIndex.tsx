"use client";
import type { OfferIndexSection as Section } from "@/types/offers/listing";
import { Link } from "@/components/ui/Link";
import { Heading } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";

import { useEffect, useState, type MouseEvent } from "react";

export function SectionIndex({ sections }: { sections: Section[] }) {
  const t = useTranslations("offer");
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
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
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
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  if (!sections.length) return null;
  return (
    <nav
      aria-label={t("sections")}
      className="order-2 min-w-0 self-start md:order-none md:col-span-2 lg:sticky lg:top-[4.5rem] lg:col-span-1 lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto print:hidden"
    >
      <Heading as="h2" className="mb-2 font-semibold">En esta página</Heading>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 lg:grid lg:gap-1">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <Link navigation="native"
              href={"#" + encodeURIComponent(id)}
              onClick={(event) => navigate(event, id)}
              aria-current={active === id ? "location" : undefined}
              className={
                "block border-l-[3px] px-2.5 py-2 text-sm leading-snug wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 " +
                (active === id
                  ? "border-teal-700 font-semibold text-navy"
                  : "border-transparent text-slate-700")
              }
            >
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
