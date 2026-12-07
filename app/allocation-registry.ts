"use client";

/** Locally remembered IDs are navigation shortcuts, never a source of treasury truth. */
export type AllocationShortcut = { id: string; purpose: string; fundingSource: string };
export const REGISTRY_KEY = "stelloc:allocation-shortcuts:v1";
export const REGISTRY_EVENT = "stelloc:registry-updated";
export const DRAFT_KEY = "stelloc:allocation-draft:v1";
export const DRAFT_EVENT = "stelloc:draft-updated";

export function readShortcuts(): AllocationShortcut[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(localStorage.getItem(REGISTRY_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is AllocationShortcut =>
      item !== null && typeof item === "object" && typeof item.id === "string" && /^\d+$/.test(item.id) && typeof item.purpose === "string" && typeof item.fundingSource === "string"
    );
  } catch { return []; }
}
export function trackAllocation(allocation: AllocationShortcut) {
  const next = [allocation, ...readShortcuts().filter((row) => row.id !== allocation.id)];
  localStorage.setItem(REGISTRY_KEY, JSON.stringify(next.slice(0, 100)));
  window.dispatchEvent(new Event(REGISTRY_EVENT));
}
export function addShortcut(id: string) {
  if (!/^\d+$/.test(id)) return false;
  const existing = readShortcuts().find((row) => row.id === id);
  trackAllocation(existing ?? { id, purpose: "", fundingSource: "" });
  return true;
}
