/** Client-side protection against sending connection credentials into logs and analytics. */
const sensitiveKey = /authorization|access.?token|secret|connection.?code|password|signed.*xdr|private.?key|wallet|stellar.?address|public.?key/i;
export function redactForTelemetry(input: unknown): unknown {
  if (Array.isArray(input)) return input.map(redactForTelemetry);
  if (input && typeof input === "object") {
    return Object.fromEntries(Object.entries(input).map(([key, value]) =>
      [key, sensitiveKey.test(key) ? "[REDACTED]" : redactForTelemetry(value)]));
  }
  if (typeof input === "string") {
    return input.replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
      .replace(/\bG[A-Z2-7]{55}\b/g, "[REDACTED_ADDRESS]");
  }
  return input;
}
/** Analytics is opt-in: no tracking script is loaded until consent is given. */
export function analyticsAllowed(): boolean {
  if (typeof window === "undefined") return false;
  try { return window.localStorage.getItem("stelloc:analytics-consent") === "yes"; }
  catch { return false; }
}
