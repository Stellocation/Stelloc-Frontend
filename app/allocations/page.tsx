import Link from "next/link";
import { Portfolio } from "../portfolio";

export default function AllocationsPage() {
  return <section className="workspace-page">
    <div className="page-heading"><div><p className="kicker">ALLOCATIONS</p><h1>Allocation portfolio</h1><p>Look up allocation activity from the live backend. This release requires you to provide allocation IDs; there is no server-side portfolio-list API yet.</p></div><Link className="action-link" href="/allocations/new">New allocation</Link></div>
    <Portfolio />
  </section>;
}
