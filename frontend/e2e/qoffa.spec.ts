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
