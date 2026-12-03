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
  const lastPosition = useRef(false);
  const priorBounds = useRef<DOMRect | null>(null);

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
    let initialized = false;
    function measure() {
      frame = 0;
      const rect = article!.getBoundingClientRect();
      const next =
        desktop.matches &&
        rect.top <= stickyOffset + 1 &&
        // Leave room to see the card reach its destination and expand.
        rect.bottom <= window.innerHeight - Math.min(200, window.innerHeight / 3);
      const animate = initialized && desktop.matches;
      initialized = true;
      if (next === lastPosition.current) return;
      priorBounds.current = animate ? node!.getBoundingClientRect() : null;
      lastPosition.current = next;
      setAtBottom(next);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(article);
    measureOffset();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measureOffset);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measureOffset);
    };
  }, [id]);

  useLayoutEffect(() => {
    const node = card.current;
    const previous = priorBounds.current;
    priorBounds.current = null;
    if (
      !node ||
      !previous ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const destination = node.getBoundingClientRect();
    if (!destination.width) return;
    const origin = `translate(${previous.left - destination.left}px, ${previous.top - destination.top}px)`;
    const startWidth = previous.width + "px";
    const endWidth = destination.width + "px";
    const easing = "cubic-bezier(0.4, 0, 0.2, 1)";
    // Land below the article at sidebar width, then unfold. Reverse the sequence on the way back.
    const animation = node.animate(
      [
        { transform: origin, width: startWidth, easing },
        atBottom
          ? {
              transform: "translate(0, 0)",
              width: startWidth,
              offset: 0.6,
              easing,
            }
          : { transform: origin, width: endWidth, offset: 0.4, easing },
        { transform: "translate(0, 0)", width: endWidth },
      ],
      { duration: 1050 },
    );
    return () => animation.cancel();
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
