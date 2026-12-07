"use client";

import { FormEvent, useState } from "react";
import { offlineMessage, usePersistedForm } from "./reliability";
import { TransactionReview } from "./transaction-review";
import { signPreparedTransaction, submitSignedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
type Draft = { xdr: string; allocationId: string; items: { label: string; value: string }[] };
const draftFields = ["allocationId", "name", "token", "approver", "recipients", "limit", "expiry"];

export function AllocationForm({ account, onCreated }: { account?: string; onCreated?(allocationId: string): void }) {
  const { formRef, onInput, clear } = usePersistedForm("allocation", draftFields);
  const [draft, setDraft] = useState<Draft>();
  const [message, setMessage] = useState<string>();
  const [preparing, setPreparing] = useState(false);

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!account) return setMessage("Connect the authorised owner wallet before preparing a fund. This does not move money.");
    const allocationId = String(data.get("allocationId")).trim();
    const approver = String(data.get("approver"));
    const token = String(data.get("token"));
    const recipients = String(data.get("recipients")).split(",").map((item) => item.trim()).filter(Boolean);
    if (!recipients.length) return setMessage("Add at least one permitted recipient before continuing.");
    if (typeof navigator !== "undefined" && !navigator.onLine) return setMessage(offlineMessage());
    setPreparing(true);
    setMessage(undefined);
    try {
      const response = await fetch(`${apiUrl}/v1/vault/transactions`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "create-allocation", sourceAccount: account, allocationId, owner: account, approver, token, perPaymentLimit: String(data.get("limit")), expiresAtLedger: Number(data.get("expiry")), allowedRecipients: recipients }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error?.message ?? "We could not prepare this protected fund. Your money has not moved; check the details and try again.");
      setDraft({ allocationId, xdr: body.transactionXdr, items: [
        { label: "Action", value: "Create a protected allocation" }, { label: "Allocation ID", value: allocationId },
        { label: "Purpose", value: String(data.get("name")) }, { label: "Payment limit", value: String(data.get("limit")) },
        { label: "Independent approver", value: approver }, { label: "Allowed recipients", value: recipients.join(", ") },
        { label: "Network", value: "Stellar Testnet (practice only)" },
      ] });
    } catch (error) { setMessage(error instanceof TypeError ? offlineMessage() : error instanceof Error ? error.message : "We could not prepare this protected fund. Your money has not moved; please try again."); }
    finally { setPreparing(false); }
  }

  async function sign() {
    if (!draft || !account) return;
    const result = await submitSignedTransaction(await signPreparedTransaction(draft.xdr, account));
    onCreated?.(draft.allocationId);
    clear();
    setMessage(`Allocation #${draft.allocationId} sent to Testnet. Save this proof: ${result.transactionHash}`);
    setDraft(undefined);
  }

  if (draft) return <TransactionReview title="Create this protected fund" items={draft.items} onConfirm={sign} onCancel={() => setDraft(undefined)} />;
  return <form ref={formRef} onInput={onInput} onSubmit={prepare}><h3>Create a protected fund</h3><p className="form-help">Fields marked required are needed to set a rule that the contract will enforce.</p><label>Allocation number<input name="allocationId" inputMode="numeric" pattern="[0-9]+" placeholder="Example: 1" required /></label><label>Fund name<input name="name" placeholder="Example: School supplies" required /></label><label>Token contract<input name="token" placeholder="Testnet token contract address" required /></label><label>Independent approver<input name="approver" placeholder="Their Stellar wallet address" required /></label><label>Permitted recipients<input name="recipients" placeholder="Wallet addresses, separated by commas" required /></label><label>Largest single payment<input name="limit" type="number" min="1" inputMode="decimal" placeholder="Example: 500" required /></label><label>Expiry ledger<input name="expiry" type="number" min="1" inputMode="numeric" placeholder="Ledger number chosen by your team" required /></label><button type="submit" disabled={preparing}>{preparing ? "Preparing safely…" : "Review allocation"}</button>{message && <p className="status-note" role="status">{message}</p>}</form>;
}
