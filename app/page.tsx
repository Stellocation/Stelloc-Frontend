import Link from "next/link";
import { Portfolio } from "./portfolio";
import { OrganizationOnboarding } from "./organization-onboarding";
import { LanguageSelector } from "./i18n";

export default function Home() {
  return <div className="workspace-page">
    <section className="page-hero">
      <p className="kicker">STELLAR TESTNET · TREASURY WORKSPACE</p>
      <h1>Every allocation has a job.</h1>
      <p>Create a rule-bound fund, add Testnet tokens, request and approve payments, and inspect the public record. A connected wallet can reach every task from the navigation above.</p>
      <div className="page-actions"><Link className="action-link" href="/allocations/new">Create an allocation</Link><Link className="action-link secondary-link" href="/payments">Request a payment</Link></div>
    </section>
    <div className="workspace-home-tools"><LanguageSelector /></div>
    <Portfolio compact />
    <section className="team" aria-label="Organisation onboarding"><OrganizationOnboarding /></section>
  </div>;
}
