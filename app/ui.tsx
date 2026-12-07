"use client";

import { useLocale } from "./i18n";
import { forwardRef, useEffect, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" };
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = "primary", className = "", type = "button", ...props }, ref) {
  return <button ref={ref} type={type} className={["ui-button", "ui-button--" + variant, className].filter(Boolean).join(" ")} {...props} />;
});
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="ui-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}
export function Status({ children, error = false, id }: { children: ReactNode; error?: boolean; id?: string }) {
  return <p id={id} className={"ui-status " + (error ? "ui-status--error" : "")} role={error ? "alert" : "status"} aria-live={error ? "assertive" : "polite"}>{children}</p>;
}
export function Card({ children, className = "", ...props }: HTMLAttributes<HTMLElement>) {
  return <article className={"ui-card " + className} {...props}>{children}</article>;
}
export type Detail = { label: string; value: string };
export function DetailList({ items }: { items: Detail[] }) {
  return <dl className="ui-details">{items.map(({ label, value }, i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}
export function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  const { t } = useLocale();
  return <div className="ui-table-scroll" role="region" tabIndex={0} aria-label={t("tableLabel")}><table className="ui-table"><thead><tr>{headers.map((header, i) => <th scope="col" key={i}>{header}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
export function Timeline({ steps }: { steps: { title: string; description: string }[] }) {
  return <ol className="ui-timeline">{steps.map((step, i) => <li key={i}><strong>{step.title}</strong><p>{step.description}</p></li>)}</ol>;
}
/** A focus-trapped, Escape-dismissable modal that restores the previous focus. */
export function Modal({ title, onClose, children }: { title: string; onClose(): void; children: ReactNode }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    titleRef.current?.focus();
    return () => { previous?.focus(); };
  }, []);
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") { event.preventDefault(); closeRef.current(); return; }
    if (event.key !== "Tab") return;
    const nodes = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((node) => node.getClientRects().length > 0);
    if (!nodes.length) { event.preventDefault(); return; }
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === titleRef.current)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  return <div className="ui-modal-backdrop"><section role="dialog" aria-modal="true" aria-labelledby="ui-modal-title" className="ui-modal" onKeyDown={onKeyDown}><h2 tabIndex={-1} ref={titleRef} id="ui-modal-title">{title}</h2>{children}</section></div>;
}
