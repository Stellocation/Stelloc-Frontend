"use client";
import { PaymentWorkflow } from "../payment-workflow";
import { useWorkspace } from "../workspace-context";
export default function ApprovalsPage() {
  const { account } = useWorkspace();
  return <section className="workspace-page narrow-page"><p className="kicker">INDEPENDENT APPROVAL</p><h1>Approve or settle a request</h1><p>Use the authorised approver wallet. Approval and execution are separate contract actions, and the contract remains the authority.</p><PaymentWorkflow account={account} mode="approval" /></section>;
}
