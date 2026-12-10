import { expect, test } from "@playwright/test";
import { buyAccess, signUp, uniqueEmail } from "./helpers";

test("viesis: 1. modulis prasa reģistrāciju, pārējie slēgti", async ({ page }) => {
  await page.goto("/tema/1-1/trenins");
  await expect(page).toHaveURL(/\/registreties\?next=%2Ftema%2F1-1%2Ftrenins$/);
  await page.goto("/modulis/M1");
  await expect(page).toHaveURL(/\/registreties\?next=%2Fmodulis%2FM1$/);
  await page.goto("/tema/5-3/trenins");
  await expect(page.getByRole("heading", { name: "Šī daļa pieejama ar pilnu piekļuvi" })).toBeVisible();
  await expect(page.locator("fieldset")).toHaveCount(0);
  // maksas moduļa jautājums viesim netiek rādīts — pāradresē uz moduļa lapu
  await page.goto("/jautajums/176");
  await expect(page).toHaveURL(/\/modulis\/M5$/);
  await expect(page.locator("fieldset")).toHaveCount(0);
  // tēmas cilnē «Jautājumi» — nav neviena jautājuma teksta
  await page.goto("/tema/5-3?cilne=jautajumi");
  await expect(page.getByRole("heading", { name: /jautājumi par šo tēmu — pilnajā kursā/ })).toBeVisible();
  await expect(page.locator("main section ol.divide-y")).toHaveCount(0);
  await page.goto("/eksamens");
  await expect(page.getByRole("link", { name: "Iegādāties pilnu kursu" })).toBeVisible();
});

test("pirkums: forma prasa piekrišanu → testa maksājums → piekļuve un rēķins", async ({ page }) => {
  await signUp(page, uniqueEmail("buy"));
  await page.goto("/tema/5-3/trenins");
  await expect(page.getByRole("heading", { name: "Šī daļa pieejama ar pilnu piekļuvi" })).toBeVisible();

  // bez piekrišanas forma netiek iesniegta (pārlūka required)
  await page.goto("/iegadaties");
  await expect(page.getByText("120,00 €").first()).toBeVisible();
  await page.getByLabel("Vārds, uzvārds (rēķinam)").fill("Jānis Bērziņš");
  await page.getByRole("button", { name: /^Maksāt/ }).click();
  await expect(page).toHaveURL(/\/iegadaties$/);

  await buyAccess(page, "Jānis Bērziņš");
  // administratoriem (ADMIN_EMAILS) aiziet paziņojums par pirkumu
  const outbox = await (await page.request.get("/api/dev/outbox")).json();
  const notice = outbox.find((m: { to: string; subject: string; text: string }) => m.to === "labotajs-e2e@example.com" && /Jauns pirkums: .*120,00\s€ — Jānis Bērziņš/.test(m.subject));
  expect(notice?.text).toMatch(/rēķins IE-\d{4}-\d{5}/);
  await page.getByRole("link", { name: "Skatīt rēķinu" }).click();
  await expect(page.getByRole("heading", { name: /PVN rēķins Nr\. IE-\d{4}-\d{5}/ })).toBeVisible();
  // rēķinu var lejupielādēt kā PDF
  const pdfHref = await page.getByRole("link", { name: "Lejupielādēt PDF" }).getAttribute("href");
  const pdf = await page.request.get(pdfHref!);
  expect(pdf.headers()["content-type"]).toBe("application/pdf");
  expect(pdf.headers()["content-disposition"]).toMatch(/attachment; filename="rekins-IE-\d{4}-\d{5}\.pdf"/);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await expect(page.locator("article").getByText("LV40103643291")).toBeVisible();
  await expect(page.getByText("99,17 €").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText("20,83 €")).toBeVisible();

  await page.goto("/tema/5-3/trenins");
  await expect(page.locator("fieldset button").first()).toBeVisible();
  await page.goto("/iegadaties");
  await expect(page.getByText("Tev jau ir pilna piekļuve kursam.")).toBeVisible();
});

test("viesis: konts tiek izveidots pirkuma formā → apmaksa → piekļuve", async ({ page }) => {
  await page.goto("/iegadaties");
  await page.getByLabel("Vārds, uzvārds (rēķinam)").fill("Anna Ozola");
  await page.getByLabel("E-pasts").fill(uniqueEmail("guestbuy"));
  await page.getByLabel("Parole", { exact: true }).fill("Drosa-parole-123!");
  await page.getByRole("checkbox", { name: /noteikumiem/ }).check();
  await page.getByRole("checkbox", { name: /atteikuma/ }).check();
  await page.getByRole("button", { name: /^Maksāt/ }).click();
  await expect(page).toHaveURL(/\/maksajums\/tests/);
  await page.getByRole("button", { name: "Apmaksāt (tests)" }).click();
  await expect(page.getByRole("heading", { name: "Paldies! Pilna piekļuve atvērta" })).toBeVisible();
  await page.goto("/tema/5-3/trenins");
  await expect(page.locator("fieldset button").first()).toBeVisible();
});
