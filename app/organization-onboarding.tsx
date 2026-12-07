"use client";

import { FormEvent, useState } from "react";
import { offlineMessage } from "./reliability";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
type Role = "requester" | "approver" | "organization_admin";

export function OrganizationOnboarding() {
  const [token, setToken] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [name, setName] = useState("");
  const [stellarAddress, setStellarAddress] = useState("");
  const [role, setRole] = useState<Role>("approver");
  const [message, setMessage] = useState("Enter your organisation connection details to begin.");
  const [saving, setSaving] = useState(false);

  async function saveMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !organizationId || !name || !stellarAddress)
      return setMessage("Please complete every field. Your connection code is only kept while this page is open.");
    if (typeof navigator !== "undefined" && !navigator.onLine) return setMessage(offlineMessage());
    setSaving(true);
    try {
      const headers = { "content-type": "application/json", authorization: `Bearer ${token}`, "x-stelloc-organization-id": organizationId };
      const memberId = crypto.randomUUID();
      const member = await fetch(`${apiUrl}/v1/organization/members`, { method: "POST", headers, body: JSON.stringify({ id: memberId, displayName: name, stellarAddress }) });
      if (!member.ok) throw new Error((await member.json()).error?.message ?? "We could not add this person.");
      const roleResult = await fetch(`${apiUrl}/v1/organization/roles`, { method: "POST", headers, body: JSON.stringify({ memberId, role }) });
      if (!roleResult.ok) throw new Error((await roleResult.json()).error?.message ?? "The person was added, but their role could not be saved.");
      setMessage(`${name} can now act as ${role.replace("_", " ")}. A payment requester still needs a different person to approve a payment.`);
      setName(""); setStellarAddress("");
    } catch (error) { setMessage(error instanceof Error ? error.message : "We could not save this person. Please try again."); }
    finally { setSaving(false); }
  }

  return <section className="onboard" aria-labelledby="onboard-title"><p className="kicker">SET UP YOUR TEAM</p><h2 id="onboard-title">Give each person one clear job.</h2><p>One person asks to pay. Another person checks it. This helps keep community money safe.</p><form onSubmit={saveMember}><label>Organisation connection code<input value={token} onChange={(event) => setToken(event.target.value)} type="password" autoComplete="off" placeholder="Provided by your administrator" /></label><label>Organisation ID<input value={organizationId} onChange={(event) => setOrganizationId(event.target.value)} placeholder="Your organisation ID" /></label><label>Person’s name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Example: Amina Okafor" /></label><label>Stellar wallet address<input value={stellarAddress} onChange={(event) => setStellarAddress(event.target.value)} placeholder="G..." /></label><label>Their job<select value={role} onChange={(event) => setRole(event.target.value as Role)}><option value="approver">Checks and approves payments</option><option value="requester">Can ask to make a payment</option><option value="organization_admin">Manages people and permissions</option></select></label><button disabled={saving}>{saving ? "Saving safely…" : "Add this person"}</button></form><p role="status">{message}</p></section>;
}
