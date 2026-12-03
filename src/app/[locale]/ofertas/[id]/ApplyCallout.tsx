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
  const priorWidth = useRef<number | null>(null);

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
    function measure() {
      frame = 0;
      const rect = article!.getBoundingClientRect();
      const next =
        desktop.matches &&
        rect.top <= stickyOffset + 1 &&
        rect.bottom <= window.innerHeight - 48;
      if (next === lastPosition.current) return;
      priorWidth.current = node!.getBoundingClientRect().width;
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
    const previous = priorWidth.current;
    priorWidth.current = null;
    if (
      !node ||
      !previous ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const width = node.getBoundingClientRect().width;
    const inset = Math.max(0, width - previous);
    const animation = node.animate(
      [
        { clipPath: `inset(0 0 0 ${inset}px round 12px)`, opacity: 0.65 },
        { clipPath: "inset(0 0 0 0 round 12px)", opacity: 1 },
      ],
      { duration: 190, easing: "ease-out" },
    );
    return () => animation.cancel();
  }, [atBottom]);

  const open = status === "open";
  return (
    <aside
      ref={card}
      aria-labelledby="accion-oferta"
      className={
        "order-4 col-span-full self-start rounded-xl md:order-none border border-[#b7d8cb] bg-mint p-5 text-navy print:hidden sm:p-6 " +
        (atBottom
          ? "md:col-span-full md:row-start-3 lg:row-start-2"
          : "md:sticky md:top-[4.5rem] md:col-span-1 md:col-start-2 md:row-start-2 lg:col-start-3 lg:row-start-1")
      }
    >
      <div
        className={
          atBottom ? "md:flex md:items-center md:justify-between md:gap-8" : ""
        }
      >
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
          className={
            primary + " mt-4 max-w-full shrink-0 " + (atBottom ? "md:mt-0" : "")
          }
        >
          {open ? "Iniciar postulación" : "Ver otras búsquedas"}
          <ArrowRight size={16} className="shrink-0" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}
