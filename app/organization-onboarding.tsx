"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Status } from "./ui";
import { useLocale } from "./i18n";

const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://127.0.0.1:3000";
type Role = "requester" | "approver" | "organization_admin";
const stellarAddressPattern = /^G[A-Z2-7]{55}$/;

export function OrganizationOnboarding() {
  const { t } = useLocale();
  const [token, setToken] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [name, setName] = useState("");
  const [stellarAddress, setStellarAddress] = useState("");
  const [role, setRole] = useState<Role>("approver");
  const [notice, setNotice] = useState<{ key: "teamInitial" | "teamRequired" | "teamSuccess" | "teamPartial" | "teamFailure"; error: boolean }>({ key: "teamInitial", error: false });
  const [saving, setSaving] = useState(false);

  async function saveMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!token.trim() || !organizationId.trim() || !name.trim() || !stellarAddressPattern.test(stellarAddress.trim())) {
      setNotice({ key: "teamRequired", error: true }); return;
    }
    const submittedCode = token;
    setSaving(true);
    setNotice({ key: "teamInitial", error: false });
    let memberAdded = false;
    try {
      // This is the existing administrator-managed member API, not a self-service invitation exchange.
      const headers = { "content-type": "application/json", authorization: "Bearer " + submittedCode, "x-stelloc-organization-id": organizationId.trim() };
      const memberId = crypto.randomUUID();
      const member = await fetch(apiUrl + "/v1/organization/members", {
        method: "POST", headers, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
        body: JSON.stringify({ id: memberId, displayName: name.trim(), stellarAddress: stellarAddress.trim() }),
      });
      if (!member.ok) throw new Error("member rejected");
      memberAdded = true;
      const roleResult = await fetch(apiUrl + "/v1/organization/roles", {
        method: "POST", headers, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
        body: JSON.stringify({ memberId, role }),
      });
      if (!roleResult.ok) throw new Error("role rejected");
      setNotice({ key: "teamSuccess", error: false });
      setName(""); setStellarAddress("");
    } catch {
      // Never render server-supplied error bodies: they can leak organisation membership.
      setNotice({ key: memberAdded ? "teamPartial" : "teamFailure", error: true });
    } finally {
      // Secret is never persisted to local/session storage, cookies, query strings or logs.
      setToken("");
      setSaving(false);
    }
  }

  return <section className="onboard" aria-labelledby="onboard-title">
    <p className="kicker">{t("teamEyebrow")}</p>
    <h2 id="onboard-title">{t("teamTitle")}</h2>
    <p>{t("teamIntro")}</p>
    <p className="form-help">{t("teamGuidance")}</p>
    <form onSubmit={saveMember} autoComplete="off">
      <Field label={t("teamCode")}><input type="password" name="organisation-secret" value={token} onChange={(event) => setToken(event.target.value)} autoComplete="off" spellCheck={false} placeholder={t("teamCodeHint")} required /></Field>
      <Field label={t("teamOrg")}><input value={organizationId} onChange={(event) => setOrganizationId(event.target.value)} placeholder={t("teamOrgHint")} required /></Field>
      <Field label={t("teamPerson")}><input value={name} onChange={(event) => setName(event.target.value)} placeholder={t("teamPersonHint")} required /></Field>
      <Field label={t("teamWallet")}><input value={stellarAddress} onChange={(event) => setStellarAddress(event.target.value)} autoCapitalize="characters" spellCheck={false} pattern="G[A-Z2-7]{55}" placeholder={t("teamWalletHint")} required /></Field>
      <Field label={t("teamRole")}><select value={role} onChange={(event) => setRole(event.target.value as Role)}><option value="approver">{t("roleApprover")}</option><option value="requester">{t("roleRequester")}</option><option value="organization_admin">{t("roleAdmin")}</option></select></Field>
      <Button type="submit" disabled={saving} aria-busy={saving}>{saving ? t("teamSaving") : t("teamSubmit")}</Button>
    </form>
    <Status error={notice.error}>{t(notice.key)}</Status>
    <p className="form-help">{t("teamExpiry")}</p>
    <p className="form-help">{t("teamPrivacy")}</p>
    <p className="form-help">{t("teamAdminOnly")}</p>
  </section>;
}
