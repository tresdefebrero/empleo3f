"use client";

import { useEffect, useState, type MouseEvent } from "react";

type Section = { id: string; title: string };

export function SectionIndex({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const targets = sections.flatMap(({ id }) => {
      const target = document.getElementById(id);
      return target ? [target] : [];
    });
    if (!targets.length) return;
    let frame = 0;
    function update() {
      frame = 0;
      // Match the article's scroll-mt-4 anchor position, allowing for fractional pixels.
      const readingLine = 18;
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
    restore();
    const resize = new ResizeObserver(schedule);
    for (const target of targets) resize.observe(target);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", restore);
    window.addEventListener("hashchange", restore);
    window.addEventListener("popstate", restore);
    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("hashchange", restore);
      window.removeEventListener("popstate", restore);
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
      aria-label="Secciones de la ficha"
      className="order-2 min-w-0 self-start md:order-none md:col-span-2 lg:sticky lg:top-4 lg:col-span-1 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto print:hidden"
    >
      <h2 className="mb-2 font-semibold">En esta página</h2>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 lg:grid lg:gap-1">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a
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
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
