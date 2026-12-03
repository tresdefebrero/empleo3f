"use client";
import { useEffect } from "react";
import { adminSection } from "@/lib/admin-access-events";
import { trackAccess } from "./track-access";

export function AdminNavigationAudit() {
  useEffect(() => {
    function navigate(event: MouseEvent) {
      if (!event.isTrusted || (event.button !== 0 && event.button !== 1))
        return;
      const anchor =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (
        !anchor ||
        anchor.origin !== window.location.origin ||
        anchor.pathname === window.location.pathname
      )
        return;
      const id = adminSection(anchor.pathname);
      if (id) trackAccess({ action: "navigation.open", id });
    }
    document.addEventListener("click", navigate, true);
    document.addEventListener("auxclick", navigate, true);
    return () => {
      document.removeEventListener("click", navigate, true);
      document.removeEventListener("auxclick", navigate, true);
    };
  }, []);
  return null;
}
