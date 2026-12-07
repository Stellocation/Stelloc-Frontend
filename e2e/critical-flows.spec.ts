import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("http://127.0.0.1:3000/**", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname.endsWith("/transactions/submit")) {
      return route.fulfill({ json: { transactionHash: "testnet-mock-hash", confirmationState: "pending", submissionStatus: "submitted" } });
    }
    if (url.pathname.includes("/v1/audit/")) return route.fulfill({ json: { events: [{ id: "mock-1", ledger: 1234, transactionHash: "mock-hash" }] } });
    return route.fulfill({ json: { transactionXdr: "MOCK_UNSIGNED_XDR", id: "mock-id" } });
  });
  await page.goto("/");
});
test("onboarding handles a controlled backend and never displays its bearer token", async ({ page }) => {
  await page.getByLabel("Organisation connection code").first().fill("SECRET-TEST-CODE");
  await page.getByLabel("Organisation ID").first().fill("team-one");
  await page.getByLabel("Person’s name").fill("Test Person");
  await page.getByLabel("Stellar wallet address").fill("G" + "A".repeat(55));
  await page.getByRole("button", { name: "Add this person" }).click();
  await expect(page.getByText(/can now act as/)).toBeVisible();
  await expect(page.locator("body")).not.toContainText("SECRET-TEST-CODE");
});
test("form draft survives refresh and offline periods", async ({ page, context }) => {
  await page.getByLabel("Fund name").fill("Community medicine");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("stelloc:draft:v1:allocation"))).toContain("Community medicine");
  await context.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByLabel("Fund name")).toHaveValue("Community medicine");
});
test("review blocks wallet signing until explicit consent", async ({ page }) => {
  await page.getByLabel("Fund name").fill("Test clinic");
  await page.getByLabel("Allocation number").first().fill("1");
  await page.getByLabel("Token contract").fill("CA" + "A".repeat(54));
  await page.getByLabel("Independent approver").fill("G" + "A".repeat(55));
  await page.getByLabel("Permitted recipients").fill("G" + "B".repeat(55));
  await page.getByLabel("Largest single payment").fill("100");
  await page.getByLabel("Expiry ledger").fill("999999");
  await page.getByRole("button", { name: "Review allocation" }).click();
  await expect(page.getByText(/Connect the authorised owner wallet/)).toBeVisible();
});
test("live audit records display only controlled mock evidence", async ({ page }) => {
  const section = page.locator("#records");
  await section.getByLabel("Allocation number").fill("1");
  await section.getByLabel("Organisation ID").fill("team-one");
  await section.getByLabel("Organisation connection code").fill("SECRET-TEST-CODE");
  await section.getByRole("button", { name: "Show live record" }).click();
  await expect(section.getByText("Ledger 1234")).toBeVisible();
  await expect(section).not.toContainText("SECRET-TEST-CODE");
});
test("capture desktop and mobile critical layouts without horizontal overflow", async ({ page }, testInfo) => {
  await page.screenshot({ path: testInfo.outputPath("homepage.png"), fullPage: true });
  await testInfo.attach("homepage", { path: testInfo.outputPath("homepage.png"), contentType: "image/png" });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  expect(overflow).toBeFalsy();
});

test("wallet failure shows safe retry instructions", async ({ page }) => {
  await page.getByRole("button", { name: "Connect wallet" }).click();
  await expect(page.locator(".wallet-control").getByRole("alert")).toContainText("Your funds have not moved");
  await expect(page.getByRole("button", { name: "Try wallet again" })).toBeVisible();
});
test("allocation, funding and approval reviews follow the mock Testnet flow", async ({ page }) => {
  const account = "G" + "A".repeat(55);
  await page.addInitScript((address) => {
    window.freighterApi = {
      isConnected: async () => ({ isConnected: true }),
      requestAccess: async () => ({ address }),
      getNetwork: async () => ({ networkPassphrase: "Test SDF Network ; September 2015" }),
      signTransaction: async () => ({ signedTxXdr: "MOCK_SIGNED_XDR" }),
    };
  }, account);
  await page.reload();
  await page.getByRole("button", { name: "Connect wallet" }).click();
  await expect(page.getByRole("button", { name: /Wallet connected/ })).toBeVisible();

  await page.getByLabel("Allocation number").first().fill("77");
  await page.getByLabel("Fund name").fill("Clinic supplies");
  await page.getByLabel("Token contract").fill("C" + "A".repeat(55));
  await page.getByLabel("Independent approver").fill("G" + "B".repeat(55));
  await page.getByLabel("Permitted recipients").fill("G" + "C".repeat(55));
  await page.getByLabel("Largest single payment").fill("100");
  await page.getByLabel("Expiry ledger").fill("999999");
  await page.getByRole("button", { name: "Review allocation" }).click();
  await expect(page.getByRole("button", { name: "Confirm and sign" })).toBeDisabled();
  await page.getByLabel(/I have checked these details/).check();
  await page.getByRole("button", { name: "Confirm and sign" }).click();
  await expect(page.getByText(/Allocation #77 sent to Testnet/)).toBeVisible();

  const funding = page.getByRole("heading", { name: "Fund an allocation" }).locator("..");
  await funding.getByLabel("Token amount").fill("40");
  await funding.getByRole("button", { name: "Review funding" }).click();
  await expect(page.getByRole("heading", { name: "Add money to this fund" })).toBeVisible();
  await page.getByLabel(/I have checked these details/).check();
  await page.getByRole("button", { name: "Confirm and sign" }).click();
  await expect(page.getByText(/Funding sent to Testnet/)).toBeVisible();

  const payments = page.locator("#approvals");
  await payments.getByLabel("Permitted recipient").fill("G" + "C".repeat(55));
  await payments.getByLabel("Amount").fill("20");
  await payments.getByLabel(/Payment reference/).fill("a".repeat(64));
  await payments.getByRole("button", { name: "Review payment request" }).click();
  await expect(page.getByRole("heading", { name: "Ask to make a payment" })).toBeVisible();
  await page.getByRole("button", { name: "Go back" }).click();
  await payments.getByRole("button", { name: "Review approval" }).click();
  await expect(page.getByRole("heading", { name: "Approve this payment" })).toBeVisible();
  await page.getByRole("button", { name: "Go back" }).click();
  await payments.getByRole("button", { name: "Review payment", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Send this payment" })).toBeVisible();
});
