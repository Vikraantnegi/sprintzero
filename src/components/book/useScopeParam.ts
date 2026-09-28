"use client";

import { useSyncExternalStore } from "react";
import { decodeScope, type Scope } from "@/lib/scope";

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};
const read = () => new URLSearchParams(window.location.search).get("scope") ?? "";

/**
 * The scope the builder sent (?scope=kind~features~plan), read on the client so
 * /book stays a static page. Null on the server and when absent or invalid.
 */
export function useScopeParam(): Scope | null {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return decodeScope(raw);
}
