"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { primary } from "@/components/municipal-styles";

type Props = {
  id: string;
  title: string;
  status: "open" | "closed" | "unverified";
};

export function ApplyCallout({ id, title, status }: Props) {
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
        rect.bottom <= window.innerHeight - Math.min(200, window.innerHeight / 3);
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
        [{ opacity, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(32px)" }],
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
          <h2
            id="accion-oferta"
            className="text-xl leading-tight font-semibold tracking-tight"
          >
            {open
              ? "¿Te interesa esta oferta?"
              : status === "closed"
                ? "Convocatoria cerrada"
                : "Vigencia a confirmar"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            {open
              ? "Revisá los requisitos y completá tu postulación."
              : status === "closed"
                ? "El período de postulación finalizó."
                : "La Oficina de Empleo todavía no confirmó si esta búsqueda sigue abierta."}
          </p>
        </div>
        <Link
          href={
            open
              ? "/ofertas/" + encodeURIComponent(id) + "/postular"
              : "/ofertas"
          }
          aria-label={open ? "Iniciar postulación para " + title : undefined}
          className={primary + " mt-4 max-w-full shrink-0 @min-[30rem]:mt-0"}
        >
          {open ? "Iniciar postulación" : "Ver otras búsquedas"}
          <ArrowRight size={16} className="shrink-0" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}
