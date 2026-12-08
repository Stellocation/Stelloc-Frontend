import { test, expect } from "@playwright/test";

// All backend responses and wallet signatures are deterministic Testnet fakes.
const account = "GAAQEAYEAUDAOCAJBIFQYDIOB4IBCEQTCQKRMFYYDENBWHA5DYPSABOV";
const approver = "GABAGBAFAYDQQCIKBMGA2DQPCAIREEYUCULBOGAZDINRYHI6D4QCDFBX";
const recipient = "GABQIBIGA4EASCQLBQGQ4DYQCEJBGFAVCYLRQGI2DMOB2HQ7EAQSFXWN";
const token = "CACAKBQHBAEQUCYMBUHA6EARCIJRIFIWC4MBSGQ3DQOR4HZAEERCHZXN";
const hash = "a".repeat(64);
test.beforeEach(async ({ page }) => {
  let paymentEvidenceLoads = 0;
  await page.route("http://127.0.0.1:3000/**", async (route) => {
    const url = new URL(route.request().url());
    const headers = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type, authorization, x-stelloc-organization-id, idempotency-key" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (url.pathname.endsWith("/transactions/submit")) {
      return route.fulfill({ headers, json: { transactionHash: hash, confirmationState: "pending", submissionStatus: "submitted" } });
    }
    if (url.pathname.includes("/v1/audit/payments/")) {
      paymentEvidenceLoads += 1;
      const events = [
        { eventId: "payment-requested", eventType: "PaymentRequested", ledger: 1234, ledgerClosedAt: "2026-12-01T12:00:00Z", transactionHash: hash, allocationId: "77", paymentId: "12", payload: { recipient, amount: "20", reference: "b".repeat(64) } },
        ...(paymentEvidenceLoads > 1 ? [{ eventId: "payment-approved", eventType: "PaymentApproved", ledger: 1235, ledgerClosedAt: "2026-12-01T12:00:05Z", transactionHash: hash, allocationId: "77", paymentId: "12", payload: { approver: account } }] : []),
      ];
      return route.fulfill({ headers, json: { events } });
    }
    if (url.pathname.includes("/v1/audit/allocations/")) {
      return route.fulfill({ headers, json: { events: [{ eventId: "allocation-created", eventType: "AllocationCreated", ledger: 1233, ledgerClosedAt: "2026-12-01T11:59:55Z", transactionHash: hash, allocationId: "77", payload: { owner: recipient, approver: account, allowedRecipients: [recipient], perPaymentLimit: "100", expiresAtLedger: 999999, token } }] } });
    }
    if (url.pathname.endsWith("/organization/members")) {
      const member = route.request().postDataJSON();
      return route.fulfill({ headers, json: { member } });
    }
    if (url.pathname.endsWith("/organization/roles")) {
      return route.fulfill({ headers, json: { granted: true } });
    }
    const body = route.request().postDataJSON();
    return route.fulfill({ headers, json: { action: body.action, contractId: token, transactionXdr: "MOCK_UNSIGNED_XDR" } });
  });
  await page.goto("/");
});
async function connectTestWallet(page: import("@playwright/test").Page) {
  await page.addInitScript((address) => {
    (window as unknown as { freighterApi: unknown }).freighterApi = {
      isConnected: async () => ({ isConnected: true }),
      requestAccess: async () => ({ address }),
      getNetwork: async () => ({ networkPassphrase: "Test SDF Network ; September 2015" }),
      signTransaction: async () => ({ signedTxXdr: "MOCK_SIGNED_XDR" })
    };
  }, account);
  await page.reload();
  await page.getByRole("button", { name: "Connect wallet" }).click();
  await expect(page.getByRole("button", { name: /Disconnect/ })).toBeVisible();
}

test("organisation onboarding never exposes the connection secret", async ({ page }) => {
  await page.getByLabel("Organisation connection code").fill("PRIVATE_TEST_CODE");
  await page.getByLabel("Organisation ID").last().fill("team-one");
  await page.getByLabel("Person’s name").fill("Test Person");
  await page.getByLabel("Stellar wallet address").fill(approver);
  await page.getByRole("button", { name: "Add this person" }).click();
  await expect(page.getByText(/team member was added/i)).toBeVisible();
  await expect(page.locator("body")).not.toContainText("PRIVATE_TEST_CODE");
  await expect(page.getByLabel("Organisation connection code")).toHaveValue("");
});

test("allocation draft survives refresh and offline toggles", async ({ page, context }) => {
  await page.goto("/allocations/new");
  await page.getByLabel("Allocation number").fill("77");
  await page.getByLabel("Purpose label").fill("Clinic supplies");
  await context.setOffline(true);
  await expect(page.getByText(/Offline: entered information|Offline: form/i).first()).toBeVisible();
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByLabel("Allocation number")).toHaveValue("77");
  await expect(page.getByLabel("Purpose label")).toHaveValue("Clinic supplies");
});

test("wallet-unavailable path gives safe retry guidance", async ({ page }) => {
  await page.getByRole("button", { name: "Connect wallet" }).click();
  await expect(page.getByText(/could not connect your wallet/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Try wallet again" })).toBeVisible();
});

test("allocation preparation and signed submission require explicit review", async ({ page }) => {
  await page.goto("/allocations/new");
  await connectTestWallet(page);
  await page.getByLabel("Allocation number").fill("77");
  await page.getByLabel("Purpose label").fill("Clinic supplies");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Stellar token contract").fill(token);
  await page.getByLabel("Allowed recipient wallets").fill(recipient);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Largest single payment").fill("100");
  await page.getByLabel("Independent approver wallet").fill(approver);
  await page.getByLabel("Expiry ledger").fill("999999");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Prepare wallet transaction" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirm and sign" })).toBeDisabled();
  await page.getByLabel(/I checked the details/).check();
  await page.getByRole("button", { name: "Confirm and sign" }).click();
  await expect(page).toHaveURL(/\/allocations\/77$/);
});

test("funding review does not submit before confirmation", async ({ page }) => {
  await page.goto("/funding");
  await connectTestWallet(page);
  await page.getByLabel("Allocation ID").fill("77");
  await page.getByLabel("Token amount").fill("40");
  await page.getByRole("button", { name: "Review funding" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirm and sign" })).toBeDisabled();
  await page.getByLabel(/I checked the details/).check();
  await page.getByRole("button", { name: "Confirm and sign" }).click();
  await expect(page.getByText(/Funding sent to Testnet/i)).toBeVisible();
});

test("payment request requires a wallet and explicit signing review", async ({ page }) => {
  await page.goto("/payments");
  await connectTestWallet(page);
  await page.locator(".workspace-page > label input").fill("77");
  await page.getByLabel("Allowed recipient account").fill(recipient);
  await page.getByLabel("Amount (token base units)").fill("20");
  await page.getByLabel("Evidence reference (64 hexadecimal characters)").fill("b".repeat(64));
  await page.getByRole("button", { name: "Check rules and review request" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirm and sign" })).toBeDisabled();
  await page.getByRole("button", { name: "Go back" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("approval and execution are distinct review operations", async ({ page }) => {
  await page.goto("/approvals");
  await connectTestWallet(page);
  await page.getByLabel("Payment ID").fill("12");
  await page.getByRole("button", { name: "Load confirmed request evidence" }).click();
  await expect(page.getByText(/Request: found/)).toBeVisible();
  await page.getByLabel(/Requester wallet/).fill(recipient);
  await page.getByLabel("Approval reason or rejection note").fill("Verified against the allocation policy");
  await page.getByLabel(/independently authorised approver wallet/).check();
  await page.getByRole("button", { name: "Review approval (no transfer)" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Go back" }).click();
  await page.getByRole("button", { name: "Load confirmed request evidence" }).click();
  await expect(page.getByText(/Approval: confirmed event/)).toBeVisible();
  await page.getByRole("button", { name: "Review separate execution" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("records are loaded from mocked backend and sensitive payload is masked", async ({ page }) => {
  await page.goto("/records");
  await page.getByLabel("Allocation number").fill("77");
  await page.getByLabel("Organisation ID").fill("team-one");
  await page.getByLabel("Organisation connection code").fill("PRIVATE_TEST_CODE");
  await page.getByRole("button", { name: "Search live records" }).click();
  await expect(page.getByText(/Indexed Testnet events loaded/)).toBeVisible();
  await expect(page.locator("body")).not.toContainText("PRIVATE_TEST_CODE");
  await expect(page.getByText(/sensitive event payload: masked/)).toBeVisible();
});

for (const route of ["/", "/allocations", "/allocations/new", "/funding", "/payments", "/approvals", "/records", "/team"]) {
  test("responsive screenshot and overflow guard: " + route, async ({ page }, testInfo) => {
    await page.goto(route);
    await expect(page.locator("#main-content")).toBeVisible();
    await expect(page.locator("main h1, main h2").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const shot = await page.screenshot({ fullPage: true, animations: "disabled" });
    await testInfo.attach("layout-" + (route.replaceAll("/", "-") || "home"), { body: shot, contentType: "image/png" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    expect(overflow).toBeFalsy();
  });
}
