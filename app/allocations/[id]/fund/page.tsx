"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FundingForm } from "../../../funding-form";
import { useWorkspace } from "../../../workspace-context";
export default function FundAllocationPage() {
  const { account } = useWorkspace();
  const { id } = useParams<{ id: string }>();
  return <section className="workspace-page narrow-page"><p className="kicker">FUND ALLOCATION #{id}</p><h1>Add Testnet funds</h1><p>Funding does not loosen the contract rules. Review the prepared transaction before using your wallet.</p><FundingForm account={account} allocationId={id} /><Link href={`/allocations/${encodeURIComponent(id)}`}>View allocation details</Link></section>;
}
