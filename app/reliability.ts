"use client";
import { useEffect, useRef } from "react";
import type { FormEvent } from "react";

const namespace = "stelloc:draft:v1:";
export function loadDraft<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(namespace + key);
    return value ? JSON.parse(value) as T : fallback;
  } catch { return fallback; }
}
export function saveDraft(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(namespace + key, JSON.stringify(value)); } catch { /* privacy mode/quota */ }
}
export function clearDraft(key: string) {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(namespace + key); } catch { /* unavailable storage */ }
}
/** Persist only explicitly allowlisted, non-secret form controls. */
export function usePersistedForm(key: string, fieldNames: readonly string[]) {
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const saved = loadDraft<Record<string, string>>(key, {});
    const form = formRef.current;
    if (!form) return;
    for (const name of fieldNames) {
      const control = form.elements.namedItem(name);
      if (control instanceof HTMLInputElement && saved[name] !== undefined) control.value = saved[name];
    }
  }, [key, fieldNames]);
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    const draft: Record<string, string> = {};
    for (const name of fieldNames) {
      const control = form.elements.namedItem(name);
      if (control instanceof HTMLInputElement) draft[name] = control.value;
    }
    saveDraft(key, draft);
  };
  return { formRef, onInput, clear: () => clearDraft(key) };
}
export function offlineMessage() {
  return typeof navigator !== "undefined" && !navigator.onLine
    ? "You are offline. Your form details are saved on this device; reconnect before submitting."
    : "The connection failed. Please check your network and try again.";
}
export async function stableSubmissionKey(signedXdr: string) {
  const bytes = new TextEncoder().encode(signedXdr);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return "stelloc-testnet-" + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}
