import type { Metadata } from "next";
import type { ReactNode } from "react";
import { WorkspaceShell } from "./workspace-context";
import { LocaleProvider } from "./i18n";
import "./styles.css";
import { AnalyticsConsent } from "./consent";
import { ServiceWorkerRegistration } from "./service-worker";

export const metadata: Metadata = {
  title: "Stelloc | Allocation workspace",
  description: "Manage purpose-bound Stellar Testnet allocations, funding, approvals and records.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body><LocaleProvider><ServiceWorkerRegistration /><WorkspaceShell>{children}</WorkspaceShell><AnalyticsConsent /></LocaleProvider></body></html>;
}
