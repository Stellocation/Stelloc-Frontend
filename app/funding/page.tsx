"use client";
import { FundingForm } from "../funding-form";
import { useWorkspace } from "../workspace-context";

export default function FundingPage() {
  const { account } = useWorkspace();
  return <section className="workspace-page narrow-page">
    <p className="kicker">FUNDING · STELLAR TESTNET</p>
    <h1>Add money to an allocation</h1>
    <p>Enter an existing allocation ID and an amount in token base units. The vault rules remain unchanged after funding; the owner wallet reviews and signs this distinct transaction.</p>
    <FundingForm account={account} />
  </section>;
}
