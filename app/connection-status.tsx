"use client";
import { useEffect, useState } from "react";

export function ConnectionStatus() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    queueMicrotask(sync);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);
  return <p role="status" aria-live="polite" className="connection-state">
    {online ? "Network available. Submissions may still take time on slow connections." : "Offline: form details remain on this device. Transactions require reconnecting."}
  </p>;
}
