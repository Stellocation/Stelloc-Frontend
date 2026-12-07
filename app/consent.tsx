"use client";
import { useEffect, useState } from "react";

export function AnalyticsConsent() {
  const [choice, setChoice] = useState<"yes" | "no" | null>(null);
  useEffect(() => {
    try {
      const previous = localStorage.getItem("stelloc:analytics-consent");
      if (previous === "yes" || previous === "no") queueMicrotask(() => setChoice(previous));
    } catch { /* storage blocked */ }
  }, []);
  function choose(value: "yes" | "no") {
    try { localStorage.setItem("stelloc:analytics-consent", value); } catch { /* storage blocked */ }
    setChoice(value);
  }
  return <aside aria-label="Privacy preferences" className="privacy-choice">
    <p>Optional anonymous usage analytics are off unless you opt in. Connection codes and wallet data are never included.</p>
    {choice === null ? <div><button type="button" onClick={() => choose("no")}>Decline analytics</button> <button type="button" onClick={() => choose("yes")}>Allow analytics</button></div> :
      <button type="button" className="secondary" onClick={() => choose(choice === "yes" ? "no" : "yes")}>Analytics: {choice === "yes" ? "allowed" : "off"} (change)</button>}
  </aside>;
}
