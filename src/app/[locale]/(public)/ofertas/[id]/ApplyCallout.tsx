"use client";
import { offersHref } from "@/constants/home-sections";
import { Link } from "@/components/ui/Link";
import { Heading, Paragraph } from "@/components/ui/Typography";
import { useTranslations } from "next-intl";

import { ArrowRight } from "@/assets/icons";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Props = {
  id: string;
  title: string;
  status: "open" | "closed" | "unverified";
};

export function ApplyCallout({ id, title, status }: Props) {
  const t = useTranslations("offer");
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
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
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

  const open = status === "open";
  return (
    <aside
      ref={card}
      aria-labelledby="accion-oferta"
      className={
        "@container relative z-10 order-4 col-span-full min-w-0 self-start justify-self-stretch rounded-xl md:order-none border border-[#b7d8cb] bg-mint p-5 text-navy print:hidden sm:p-6 " +
        (atBottom
          ? "md:col-span-1 md:col-start-1 md:row-start-3 lg:col-start-2 lg:row-start-2"
          : "md:sticky md:top-[4.5rem] md:col-span-1 md:col-start-2 md:row-start-2 lg:col-start-3 lg:row-start-1")
      }
    >
      <div className="@min-[30rem]:flex @min-[30rem]:items-center @min-[30rem]:justify-between @min-[30rem]:gap-6">
        <div className="min-w-0">
          <Heading
            as="h2"
            id="accion-oferta"
            className="text-xl leading-tight font-semibold tracking-tight"
          >
            {open
              ? t("interested")
              : status === "closed"
                ? t("closed")
                : t("unverified")}
          </Heading>
          <Paragraph variant="supporting" className="mt-2">
            {open
              ? t("applyHint")
              : status === "closed"
                ? t("ended")
                : t("unverifiedHint")}
          </Paragraph>
        </div>
        <Link
          href={
            open
              ? "/ofertas/" + encodeURIComponent(id) + "/postular"
              : offersHref
          }
          aria-label={open ? t("startApplicationFor", { title }) : undefined}
          variant="primary"
          className="mt-4 max-w-full shrink-0 @min-[30rem]:mt-0"
        >
          {open ? t("startApplication") : t("seeOther")}
          <ArrowRight size={16} className="shrink-0" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}
