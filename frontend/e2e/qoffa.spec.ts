import { expect, test, type Page } from "@playwright/test";

const total = async (page: Page) =>
  Number((await page.locator(".summary b").first().innerText()).replace(/\D/g, ""));

const generate = async (page: Page, budget: string) => {
  await page.getByLabel("Budget dyal chher (DH)").fill(budget);
  await page.getByRole("button", { name: "9ad l-menu", exact: true }).click();
  await expect(page.getByRole("button", { name: "9ad l-menu", exact: true })).toBeEnabled();
};

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".meal")).toHaveCount(3);
});

test("propose un menu sans dépasser le budget et le garde après rechargement", async ({ page }) => {
  await generate(page, "2000");
  const before = await total(page);
  expect(before).toBeGreaterThan(0);
  expect(before).toBeLessThanOrEqual(2000);
  const lunch = await page.locator(".meal h3").nth(1).innerText();

  await page.reload();

  await expect(page.locator(".meal h3").nth(1)).toHaveText(lunch);
  expect(await total(page)).toBe(before);
});

test("affiche la viande en premier dans les courses de la semaine", async ({ page }) => {
  await page.getByRole("button", { name: "T9edya" }).click();

  await expect(page.locator(".groups h3").first()).toContainText("L7em, djaj, hout");
});

test("recalcule tout quand un prix ou la ville change", async ({ page }) => {
  await page.getByRole("button", { name: "T9edya" }).click();
  const before = await total(page);

  await page.getByRole("button", { name: "Beddel taman dyal Matisha" }).click();
  await page.getByLabel(/B ch7al kayna 3ndek/).fill("30");
  await page.getByRole("button", { name: "Sjjel taman" }).click();
  await expect.poll(() => total(page)).toBeGreaterThan(before);

  const expensive = await total(page);
  await page.getByLabel("Lmdina").selectOption("Agadir");
  await expect.poll(() => total(page)).toBeLessThan(expensive);
});

test("ne compte pas ce qui est déjà à la maison", async ({ page }) => {
  await page.getByRole("button", { name: "T9edya" }).click();
  await page.getByRole("button", { name: "Mouna dyal chher" }).click();
  const before = await total(page);

  await page.getByRole("button", { name: "Beddel taman dyal Zit", exact: true }).click();
  await page.getByRole("button", { name: "3ndi f ddar" }).click();

  await expect.poll(() => total(page)).toBeLessThan(before);
  await expect(page.getByRole("heading", { name: "3ndek f ddar" })).toBeVisible();
});

test("propose un budget réaliste quand il est trop petit", async ({ page }) => {
  await generate(page, "500");
  await expect(page.getByRole("status")).toContainText("kayfout l-budget");

  await page.getByRole("button", { name: /Dir l-budget/ }).click();

  await expect(page.getByRole("status")).toBeHidden();
  await expect(page.getByText("b9aw lik")).toBeVisible();
});

test("permet de changer un repas", async ({ page }) => {
  const lunch = page.locator(".meal h3").nth(1);
  const before = await lunch.innerText();

  await page.getByRole("button", { name: "Beddel had l-wajba" }).nth(1).click();
  await page.locator(".options button").first().click();

  await expect(lunch).not.toHaveText(before);
});

const figure = async (page: Page, label: string) =>
  Number((await page.locator(".summary p", { hasText: label }).locator("b").innerText()).replace(/\D/g, ""));

const openShopping = (page: Page) => page.getByRole("button", { name: "T9edya", exact: true }).click();

test("suit ce qui est acheté et ce qui reste du budget", async ({ page }) => {
  const planned = await total(page);
  await openShopping(page);

  await page.getByRole("checkbox", { name: /^Matisha/ }).check();

  const spent = await figure(page, "srefti");
  expect(spent).toBeGreaterThan(0);
  expect(Math.abs(spent + (await figure(page, "b9a ma t9da")) - planned)).toBeLessThanOrEqual(1);

  await page.reload();
  expect(await figure(page, "srefti")).toBe(spent);

  await openShopping(page);
  await page.getByRole("checkbox", { name: /^Matisha/ }).uncheck();
  await expect(page.getByText("t9edya kamla")).toBeVisible();
});

test("retient le prix vraiment payé pour les semaines suivantes", async ({ page }) => {
  await openShopping(page);
  await page.getByRole("button", { name: "Simana 2" }).click();
  const nextWeek = page.getByRole("button", { name: "Beddel taman dyal Bsla" });
  const before = await nextWeek.innerText();
  await page.getByRole("button", { name: "Simana 1" }).click();

  await page.getByRole("checkbox", { name: /^Bsla/ }).check();
  await page.getByRole("button", { name: "Ch7al khlesti f Bsla" }).click();
  await page.getByLabel("Ch7al khlesti? (DH)").fill("60");
  await page.getByRole("button", { name: "Sjjel", exact: true }).click();

  await expect.poll(() => figure(page, "srefti")).toBe(60);
  await page.getByRole("button", { name: "Simana 2" }).click();
  await expect(nextWeek).not.toHaveText(before);
});

test("rend les semaines suivantes moins chères quand on a trop dépensé", async ({ page }) => {
  await openShopping(page);
  await page.getByRole("button", { name: "Chrit kolchi" }).click();
  await page.getByLabel("Chno chriti").fill("3rada");
  await page.getByLabel("B ch7al (DH)").fill("150");
  await page.getByRole("button", { name: "Zid", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("ghadi tfout l-budget");
  const spent = await figure(page, "srefti");

  await page.getByRole("button", { name: "Rkhkhes simanat jayin" }).click();

  await expect(page.getByText("ghadi yb9a lik")).toBeVisible();
  expect(await figure(page, "srefti")).toBe(spent);
});

test("demande avant d'effacer les dépenses du mois", async ({ page }) => {
  await openShopping(page);
  await page.getByRole("button", { name: "Chrit kolchi" }).click();

  await page.getByRole("button", { name: "9ad l-menu", exact: true }).click();
  await page.getByRole("button", { name: "Khlli li 3ndi" }).click();
  await expect(page.getByText("srefti")).toBeVisible();

  await page.getByRole("button", { name: "9ad l-menu", exact: true }).click();
  await page.getByRole("button", { name: "Bda chher jdid" }).click();
  await expect(page.getByText("t9edya kamla")).toBeVisible();
  await page.getByRole("button", { name: "Chher", exact: true }).click();
  await expect(page.getByText(/L-chher li bda/)).toBeVisible();
});

test("marche au souk sans réseau, puis rattrape les prix payés", async ({ page, context }) => {
  // Attendre que le site soit gardé dans le téléphone.
  await expect
    .poll(() => page.evaluate<number>("caches.open('qoffa').then((cache) => cache.keys()).then((keys) => keys.length)"))
    .toBeGreaterThan(2);
  await page.evaluate("navigator.serviceWorker.ready.then(() => true)");
  await context.setOffline(true);
  await page.reload();

  await openShopping(page);
  await page.getByRole("checkbox", { name: /^Bsla/ }).check();
  await page.getByRole("button", { name: "Ch7al khlesti f Bsla" }).click();
  await page.getByLabel("Ch7al khlesti? (DH)").fill("60");
  await page.getByRole("button", { name: "Sjjel", exact: true }).click();
  await expect.poll(() => figure(page, "srefti")).toBe(60);
  await expect(page.getByRole("alert")).toContainText("Ma kaynch réseau");

  await page.reload();
  expect(await figure(page, "srefti")).toBe(60);
  await openShopping(page);
  await page.getByRole("button", { name: "Simana 2" }).click();
  const nextWeek = page.getByRole("button", { name: "Beddel taman dyal Bsla" });
  const before = await nextWeek.innerText();

  await context.setOffline(false);
  await expect(page.getByRole("alert")).toBeHidden();
  await expect(nextWeek).not.toHaveText(before);
});

test("laisse le navigateur voir les nouvelles versions du site", async ({ request }) => {
  const page = await request.get("/");
  expect(page.headers()["last-modified"]).toBeUndefined();
  expect(page.headers()["cache-control"]).toContain("no-cache");

  const script = (await page.text()).match(/\/assets\/[^"]+\.js/)![0];
  expect((await request.get(script)).headers()["cache-control"]).toContain("immutable");
  expect((await request.get("/manifest.webmanifest")).headers()["content-type"]).toContain("manifest+json");
});
