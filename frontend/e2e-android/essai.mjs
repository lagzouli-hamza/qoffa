// Installe l'APK dans un émulateur, l'ouvre avec puis sans réseau, et vérifie le bouton retour.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { _android } from "playwright-core";

const PACKAGE = "ma.qoffa.app";
const [apk, captures] = process.argv.slice(2);
await mkdir(captures, { recursive: true });

const [device] = await _android.devices();
const shell = async (command) => (await device.shell(command)).toString();
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const open = async () => {
  console.log(await shell(`am start -W -n ${PACKAGE}/.MainActivity`));
  const webview = await device.webView({ pkg: PACKAGE });
  const page = await webview.page();
  page.on("console", (message) => console.log("console:", message.text()));
  return page;
};

const capture = async (name) => {
  await wait(1000);
  await device.screenshot({ path: `${captures}/${name}.png` });
};

const inForeground = async () => /ResumedActivity.*ma\.qoffa\.app/.test(await shell("dumpsys activity activities"));

/** Le contenu ne doit pas passer sous la barre d'état ni sous la barre de navigation. */
const checkEdges = async (page) => {
  const edges = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:env(safe-area-inset-top);bottom:env(safe-area-inset-bottom)";
    document.body.append(probe);
    const { top, bottom } = getComputedStyle(probe);
    probe.remove();
    return {
      insets: [top, bottom],
      title: document.querySelector("h1").getBoundingClientRect().top + scrollY,
      tabs: innerHeight - document.querySelector("nav button").getBoundingClientRect().bottom,
      screen: [innerWidth, innerHeight],
      width: document.documentElement.scrollWidth,
      agent: navigator.userAgent,
    };
  });
  console.log(edges);
  assert.ok(edges.title >= parseFloat(edges.insets[0]), "le titre passe sous la barre d'état");
  assert.ok(edges.tabs >= parseFloat(edges.insets[1]) - 1, "les onglets passent sous la barre de navigation");
  assert.ok(edges.width <= edges.screen[0], "la page déborde en largeur");
};

await device.installApk(apk);

let page = await open();
try {
  await page.locator(".summary").waitFor({ timeout: 90_000 });
} catch (error) {
  console.log(await page.locator("body").innerText());
  throw error;
}
await checkEdges(page);
await capture("1-menu");

await page.getByRole("button", { name: "T9edya", exact: true }).click();
await page.locator(".line input").first().check();
await page.getByText("srefti").waitFor();
await page.getByRole("button", { name: /^Ch7al khlesti f/ }).first().click();
await capture("2-achat");

// Le premier retour peut seulement fermer le clavier, comme partout sur Android.
await shell("input keyevent KEYCODE_BACK");
await wait(1000);
if (await page.locator("dialog").isVisible()) await shell("input keyevent KEYCODE_BACK");
await page.locator("dialog").waitFor({ state: "detached" });
await shell("input keyevent KEYCODE_BACK");
await page.getByRole("heading", { name: /^Lyoum/ }).waitFor();
assert.ok(await inForeground(), "l'application s'est fermée trop tôt");
await shell("input keyevent KEYCODE_BACK");
await wait(2000);
assert.ok(!(await inForeground()), "le bouton retour ne quitte pas l'application");

await shell(`am force-stop ${PACKAGE}`);
await shell("cmd connectivity airplane-mode enable");
await wait(3000);
page = await open();
await page.getByText("Ma kaynch réseau").waitFor({ timeout: 60_000 });
await page.getByText("srefti").waitFor();
await capture("3-sans-reseau");

console.log("Tout est bon");
await device.close();
