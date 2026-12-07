"use client";

import { FormEvent, useState } from "react";
import { offlineMessage, usePersistedForm } from "./reliability";
import { TransactionReview } from "./transaction-review";
import { signPreparedTransaction, submitSignedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
export function FundingForm({ account, allocationId }: { account?: string; allocationId?: string }) {
  const { formRef, onInput, clear } = usePersistedForm("funding", ["allocationId", "amount"]);
  const [draft, setDraft] = useState<{ xdr: string; items: { label: string; value: string }[] }>(); const [message, setMessage] = useState<string>(); const [preparing, setPreparing] = useState(false);
  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget); const selectedAllocationId = String(data.get("allocationId")); const amount = String(data.get("amount"));
    if (!account) return setMessage("Connect the funding wallet before preparing this step. This does not move money.");
    if (typeof navigator !== "undefined" && !navigator.onLine) return setMessage(offlineMessage());
    setPreparing(true); setMessage(undefined);
    try { const response = await fetch(`${apiUrl}/v1/vault/transactions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "deposit", sourceAccount: account, allocationId: selectedAllocationId, from: account, amount }) }); const body = await response.json().catch(() => ({})); if (!response.ok) throw new Error(body.error?.message ?? "We could not prepare funding. Your money has not moved; please try again."); setDraft({ xdr: body.transactionXdr, items: [{ label: "Action", value: "Add money to a protected fund" }, { label: "Allocation", value: selectedAllocationId }, { label: "Amount", value: amount }, { label: "From", value: account }, { label: "Network", value: "Stellar Testnet (practice only)" }] }); }
    catch (error) { setMessage(error instanceof TypeError ? offlineMessage() : error instanceof Error ? error.message : "We could not prepare funding. Your money has not moved; please try again."); }
    finally { setPreparing(false); }
  }
  async function sign() { if (!draft || !account) return; const result = await submitSignedTransaction(await signPreparedTransaction(draft.xdr, account)); setMessage(`Funding sent to Testnet. Save this proof: ${result.transactionHash}`); clear(); setDraft(undefined); }
  if (draft) return <TransactionReview title="Add money to this fund" items={draft.items} onConfirm={sign} onCancel={() => setDraft(undefined)} />;
  return <form ref={formRef} onInput={onInput} onSubmit={prepare}><h3>Fund an allocation</h3><p className="form-help">Adding money does not change the fund’s purpose or payment rules.</p><label>Allocation ID<input name="allocationId" key={allocationId ?? "manual"} defaultValue={allocationId} inputMode="numeric" placeholder="Create an allocation first, or enter its ID" required /></label><label>Token amount<input name="amount" type="number" min="1" inputMode="decimal" placeholder="Example: 500" required /></label><button type="submit" disabled={preparing}>{preparing ? "Preparing safely…" : "Review funding"}</button>{message && <p className="status-note" role="status">{message}</p>}</form>;
}
