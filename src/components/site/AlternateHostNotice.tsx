"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = () => () => {};
const getServerSnapshot = () => false;

export function AlternateHostNotice({
  canonicalHost,
  children,
}: {
  canonicalHost: string;
  children: ReactNode;
}) {
  const alternateHost = useSyncExternalStore(
    subscribe,
    () => window.location.host.toLowerCase() !== canonicalHost,
    getServerSnapshot,
  );
  return alternateHost ? children : null;
}
