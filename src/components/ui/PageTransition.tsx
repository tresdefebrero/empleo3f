"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import { entrance } from "@/assets/animations/entrance";

export function PageTransition({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const container = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = container.current;
    if (!node || previous.current === pathname) return;
    previous.current = pathname;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Restart the existing entrance without remounting forms or moving focus.
    node.classList.remove(entrance);
    void node.offsetWidth;
    node.classList.add(entrance);
  }, [pathname]);
  return (
    <div id={id} ref={container} className={entrance + " " + className}>
      {children}
    </div>
  );
}
