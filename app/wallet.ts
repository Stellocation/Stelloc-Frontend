"use client";

import { offlineMessage, stableSubmissionKey } from "./reliability";

export const TESTNET_PASSPHRASE = "Test SDF Network ; September 2015";
type WalletError = { message?: string };
type WalletApi = { isConnected(): Promise<{ isConnected: boolean; error?: WalletError }>; requestAccess(): Promise<{ address?: string; error?: WalletError }>; getNetwork?(): Promise<{ networkPassphrase?: string; error?: WalletError }>; signTransaction(xdr: string, options: { networkPassphrase: string; address: string }): Promise<{ signedTxXdr?: string; error?: WalletError }>; disconnect?(): Promise<void> };
export type SubmissionResult = { transactionHash: string; confirmationState: "pending" | "success" | "failed"; submissionStatus: string };
declare global { interface Window { freighterApi?: WalletApi } }
const errorMessage = (error?: WalletError) => error?.message ?? "The wallet request was rejected or could not be completed.";
function wallet(): WalletApi { if (!window.freighterApi) throw new Error("Freighter/Varial wallet was not found. Install it, then try again."); return window.freighterApi; }
export async function connectWallet() { const api = wallet(); const connected = await api.isConnected(); if (connected.error || !connected.isConnected) throw new Error(connected.error ? errorMessage(connected.error) : "Freighter/Varial is not connected."); const access = await api.requestAccess(); if (access.error || !access.address) throw new Error(errorMessage(access.error)); const network = await api.getNetwork?.(); if (network?.error) throw new Error(errorMessage(network.error)); if (network?.networkPassphrase && network.networkPassphrase !== TESTNET_PASSPHRASE) throw new Error("Wrong network: switch your wallet to Stellar Testnet before signing."); return access.address; }
export async function signPreparedTransaction(xdr: string, address: string) { const result = await wallet().signTransaction(xdr, { networkPassphrase: TESTNET_PASSPHRASE, address }); if (result.error || !result.signedTxXdr) throw new Error(errorMessage(result.error)); return result.signedTxXdr; }

const pending = new Map<string, Promise<SubmissionResult>>();
export async function submitSignedTransaction(signedTransactionXdr: string): Promise<SubmissionResult> {
  if (typeof navigator !== "undefined" && !navigator.onLine) throw new Error(offlineMessage());
  const key = await stableSubmissionKey(signedTransactionXdr);
  const existing = pending.get(key);
  if (existing) return existing;
  const request = (async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000"}/v1/vault/transactions/submit`, {
      method: "POST", headers: { "content-type": "application/json", "idempotency-key": key },
      body: JSON.stringify({ signedTransactionXdr }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error?.message ?? "Stelloc could not submit this wallet-signed transaction.");
    return body as SubmissionResult;
  })();
  pending.set(key, request);
  // Keep successful responses in memory so double clicks cannot repeat a submission.
  void request.catch(() => { pending.delete(key); });
  return request;
}
export async function refreshTransactionStatus(transactionHash: string): Promise<SubmissionResult> { const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000"}/v1/vault/transactions/${transactionHash}/status`, { cache: "no-store" }); const body = await response.json(); if (!response.ok) throw new Error(body.error?.message ?? "Stelloc could not refresh this Testnet receipt."); return body as SubmissionResult; }
