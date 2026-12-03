"use client";
import type { AccessIntent } from "@/lib/admin-access-events";

export function trackAccess(event: AccessIntent) {
  void fetch("/api/admin/accesos", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }).catch(() => {});
}
