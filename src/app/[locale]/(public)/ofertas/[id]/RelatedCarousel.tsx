"use client";
import { Heading } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Controls";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "@/assets/icons";

export function RelatedCarousel({ children }: { children: ReactNode }) {
  const t = useTranslations("offer");
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const sync = () =>
      setEdges({
        start: node.scrollLeft <= 1,
        end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 1,
      });
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    node.addEventListener("scroll", sync, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", sync);
    };
  }, [children]);
  function move(direction: number) {
    const node = track.current;
    if (!node) return;
    const slide = node.firstElementChild;
    if (!slide) return;
    const distance =
      slide.getBoundingClientRect().width +
      (parseFloat(getComputedStyle(node).columnGap) || 0);
    node.scrollBy({
      left: direction * distance,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Heading
          as="h2"
          id="related-offers-heading"
          variant="subsectionResponsive"
          className="text-navy"
        >
          {t("related")}
        </Heading>
        {!(edges.start && edges.end) && (
          <div className="flex gap-1">
            {[
              {
                label: t("previous"),
                dir: -1,
                disabled: edges.start,
                Icon: ChevronLeft,
              },
              {
                label: t("next"),
                dir: 1,
                disabled: edges.end,
                Icon: ChevronRight,
              },
            ].map(({ label, dir, disabled, Icon }) => (
              <Button
                variant="icon"
                key={dir}
                type="button"
                aria-label={label}
                aria-controls="related-offers-list"
                disabled={disabled}
                onClick={() => move(dir)}
                className="size-11! border border-line bg-white text-navy hover:bg-mint disabled:opacity-40"
              >
                <Icon size={20} aria-hidden />
              </Button>
            ))}
          </div>
        )}
      </div>
      <ul
        ref={track}
        id="related-offers-list"
        aria-labelledby="related-offers-heading"
        tabIndex={edges.start && edges.end ? undefined : 0}
        onKeyDown={(event) => {
          if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey)
            return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        className="relative grid min-w-0 max-w-full snap-x snap-mandatory scroll-px-1 auto-cols-[87%] grid-flow-col gap-4 overflow-x-auto overscroll-x-contain px-1 pb-2 sm:auto-cols-[calc((100%-1rem)/2)] lg:auto-cols-[calc((100%-2rem)/3)]"
      >
        {children}
      </ul>
    </>
  );
}
