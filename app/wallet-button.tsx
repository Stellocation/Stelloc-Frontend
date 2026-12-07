"use client";
import { useState } from "react";
import { connectWallet } from "./wallet";
import { useLocale } from "./i18n";
import { Button, Status } from "./ui";
export function WalletButton({ onConnected }: { onConnected(address: string): void }) {
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function connect() {
    if (busy) return;
    setBusy(true); setError(false);
    try { onConnected(await connectWallet()); }
    catch { setError(true); }
    finally { setBusy(false); }
  }
  return <div className="wallet-control"><Button className="wallet" onClick={connect} disabled={busy} aria-busy={busy}>{busy ? t("walletConnecting") : t("walletConnect")}</Button>{error && <div className="error-note"><Status error>{t("walletError")}</Status><Button variant="secondary" onClick={connect} disabled={busy}>{t("walletRetry")}</Button></div>}</div>;
}
