"use client";

import { useEffect, useState } from "react";
import { loadDraft, saveDraft, clearDraft, offlineMessage } from "./reliability";
import { TransactionReview, type ReviewItem } from "./transaction-review";
import { signPreparedTransaction, submitSignedTransaction } from "./wallet";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
type Action = "request-payment" | "approve-payment" | "execute-payment";
type Draft = { xdr: string; title: string; items: ReviewItem[] };

export function PaymentWorkflow({ account, allocationId }: { account?: string; allocationId?: string }) {
  const [paymentId, setPaymentId] = useState("1"); const [recipient, setRecipient] = useState(""); const [amount, setAmount] = useState(""); const [referenceHex, setReferenceHex] = useState(""); const [notice, setNotice] = useState<string>(); const [draft, setDraft] = useState<Draft>();
  useEffect(() => {
    const saved = loadDraft<Record<string, string>>("payment", {});
    queueMicrotask(() => {
      if (saved.paymentId) setPaymentId(saved.paymentId);
      if (saved.recipient) setRecipient(saved.recipient);
      if (saved.amount) setAmount(saved.amount);
      if (saved.referenceHex) setReferenceHex(saved.referenceHex);
    });
  }, []);
  useEffect(() => { saveDraft("payment", { paymentId, recipient, amount, referenceHex }); }, [paymentId, recipient, amount, referenceHex]);
  async function prepare(action: Action) {
    if (typeof navigator !== "undefined" && !navigator.onLine) return setNotice(offlineMessage());
    if (!account) return setNotice("Connect the required wallet first.");
    if (action === "request-payment" && (!allocationId || !recipient || !amount || !/^[a-fA-F0-9]{64}$/.test(referenceHex))) return setNotice("Enter the allocation, permitted recipient, amount, and a 64-character reference before reviewing this request.");
    const payload = action === "request-payment" ? { action, allocationId, recipient, amount, referenceHex } : { action, paymentId };
    try { const response = await fetch(`${apiUrl}/v1/vault/transactions`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, sourceAccount: account }) }); const body = await response.json(); if (!response.ok) throw new Error(body.error?.message ?? "The vault could not prepare this transaction."); const actionLabel = action === "request-payment" ? "Ask to make a payment" : action === "approve-payment" ? "Approve this payment" : "Send this payment"; const items: ReviewItem[] = [{ label: "Action", value: actionLabel }, { label: "Allocation", value: action === "request-payment" ? allocationId! : "Recorded in the payment" }, { label: "Payment", value: action === "request-payment" ? `${amount} tokens to ${recipient}` : `Payment #${paymentId}` }, { label: "Approval", value: action === "request-payment" ? "A different authorised person must approve before money can leave." : action === "approve-payment" ? "You are approving, not sending, money." : "This payment must already have independent approval." }, { label: "Network", value: "Stellar Testnet" }]; setDraft({ xdr: body.transactionXdr, title: actionLabel, items }); } catch (error) { setNotice(error instanceof Error ? error.message : "Transaction could not be prepared."); }
  }
  async function sign() { if (!draft || !account) return; const result = await submitSignedTransaction(await signPreparedTransaction(draft.xdr, account)); setNotice(`Transaction sent to Testnet. Proof: ${result.transactionHash}`); clearDraft("payment"); setDraft(undefined); }
  if (draft) return <TransactionReview title={draft.title} items={draft.items} onConfirm={sign} onCancel={() => setDraft(undefined)} />;
  return <section id="approvals" className="panel"><p className="kicker">INDEPENDENT CONTROL</p><h2>Payment workflow</h2><p className="form-help">Request a payment first. After Testnet confirms it, enter its payment number before approving or sending it.</p><label>Allocation ID<input value={allocationId ?? ""} readOnly inputMode="numeric" placeholder="Create an allocation first" /></label><label>Permitted recipient<input value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="Recipient Stellar wallet address" /></label><label>Amount<input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="Example: 100" /></label><label>Payment reference (64 hexadecimal characters)<input value={referenceHex} onChange={(event) => setReferenceHex(event.target.value)} placeholder="Your receipt reference" /></label><label>Payment ID<input value={paymentId} onChange={(event) => setPaymentId(event.target.value)} inputMode="numeric" /></label><div className="workflow-actions"><button type="button" onClick={() => prepare("request-payment")}>Review payment request</button><button type="button" onClick={() => prepare("approve-payment")}>Review approval</button><button type="button" onClick={() => prepare("execute-payment")}>Review payment</button></div>{notice && <p role="status">{notice}</p>}</section>;
}
