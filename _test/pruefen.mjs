// Prüft die AVA-App in der Demo ohne Grist (headless Chrome über Playwright).
// Aufruf im Hauptordner:  python3 -m http.server 8765 &  dann  node _test/pruefen.mjs
// Playwright muss installiert sein (npm i -g playwright), Chrome unter /usr/bin/google-chrome oder CHROME=…
import { chromium } from "playwright";

const BASE = process.env.BASE || "http://localhost:8765/widget/index.html";
const out = []; let fails = 0;
const check = (ok, msg) => { out.push((ok ? "OK   " : "FAIL ") + msg); if (!ok) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const errors = [];
ctx.on("weberror", e => errors.push(String(e.error())));
const page = await ctx.newPage();
// Ladefehler (grist-plugin-api.js ohne Netz, favicon) zählen nicht
page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });

// ---------- leere Datei: Einrichtung ----------
await page.goto(BASE + "?demo=leer"); await sleep(600);
check(await page.locator("[data-act=setup]").count() === 1, "Leere Datei zeigt „Tabellen anlegen“");
const tabs = await page.evaluate(() => SCHEMA.map(d => d.table));
check(!tabs.includes("Logbuch"), "Datenmodell ohne Tabelle Logbuch: " + tabs.join(", "));
await page.click("[data-act=setup]"); await sleep(800);
check(await page.evaluate(() => db.projekte.length === 1 && db.pos.length === 5), "Einrichtung mit Beispielprojekt legt Projekt und 5 Positionen an");
check(await page.evaluate(() => document.body.dataset.screen) === "start", "Nach der Einrichtung steht die Liste der LVs");

// ---------- Beispieldaten ----------
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("ava2.proj", "1"); });
await page.goto(BASE + "?demo"); await sleep(800);
check(await page.evaluate(() => document.body.dataset.screen) === "start", "Start: Liste der LVs");
const rail = await page.locator("#rail").innerText();
check(!/Logbuch/.test(rail) && /AVA/.test(rail), "Seitenleiste ohne Logbuch: " + rail.replace(/\s+/g, " "));
const head = await page.locator(".cap.lvc").innerText();
check(!/Stunden/i.test(head), "LV-Liste ohne Spalte Stunden: " + head.replace(/\s+/g, " "));

// vier Schritte öffnen
await page.click(".r.lvr >> nth=0"); await sleep(400);
for (const st of [1, 2, 3]) {
  await page.click(`#steps [data-step="${st}"]`); await sleep(300);
  check(await page.evaluate(() => document.body.dataset.screen) === ["", "schreiben", "ausschreiben", "vergeben"][st], "Schritt " + st + " öffnet");
}

// ---------- Drucktitel ----------
await page.click("[data-act=settings]"); await sleep(200);
check(await page.locator("input[name=t_kostenanschlag]").count() === 1, "Einstellungen zeigen „Titel im Druck“");
await page.fill("input[name=t_kostenanschlag]", "Kostenberechnung");
await page.fill("input[name=t_preisspiegel]", "Bieterspiegel");
await page.evaluate(() => { grist.widgetApi.setOptions = async o => { window.__opts = o; }; });
await page.click("#dlg button[value=ok]"); await sleep(300);
check(await page.evaluate(() => docTitle("kostenanschlag") === "Kostenberechnung" && docTitle("ausschreibung") === "Leistungsverzeichnis"), "docTitle: eigener Titel und Vorgabe");
check(await page.evaluate(() => JSON.stringify(window.__opts.titel)) === JSON.stringify({ kostenanschlag: "Kostenberechnung", preisspiegel: "Bieterspiegel" }), "Titel werden in den Widget-Optionen gespeichert");
check(await page.evaluate(() => lvPrintHtml("preise").html.includes('<div class="kind">Kostenberechnung</div>')), "Deckblatt trägt den eigenen Titel");
check(await page.evaluate(() => lvPrintHtml("bieter").title.startsWith("Leistungsverzeichnis")), "Bieter-LV behält die Vorgabe");
check((await page.locator(".foot").innerText()).includes("Bieterspiegel drucken"), "Knopf im Preisspiegel nennt den eigenen Titel");
const [pop] = await Promise.all([page.waitForEvent("popup"), page.click("[data-act=printSpiegel]")]);
await sleep(400);
check((await pop.title()).startsWith("Bieterspiegel"), "Ausdruck Preisspiegel heißt „Bieterspiegel“: " + await pop.title());
await pop.close();

// ---------- Abrechnen ohne Logbuch ----------
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("ava2.proj", "1"); });
await page.goto(BASE + "?demo&abr"); await sleep(800);
await page.click(".r.lvr >> nth=0"); await sleep(400);
await page.click(`#steps [data-step="4"]`); await sleep(300);
check(await page.evaluate(() => document.body.dataset.screen) === "abrechnen", "Schritt 4 öffnet");
check(await page.locator("[data-act=printPruef]").count() === 0, "Kein Knopf „Prüfvermerk drucken“");
await page.evaluate(() => { window.confirmBox = async () => true; });
await page.evaluate(() => ACT.newRech()); await sleep(200);
await page.fill("#dlg input[name=Nummer_Firma]", "RE-TEST");
await page.click("#dlg button[value=ok]"); await sleep(500);
check(await page.evaluate(() => db.rech.some(r => r.Nummer_Firma === "RE-TEST")), "Neue Rechnung wird erfasst");
check((await page.locator("#toast").innerText()).includes("Prüffrist bis"), "Hinweis nennt die Prüffrist");

// ---------- Archivieren ----------
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("ava2.proj", "2"); });
await page.goto(BASE + "?demo"); await sleep(800);
await page.click("#rail .vnr"); await sleep(200);
await page.click("[data-act=pcDrawer]"); await sleep(300);
check(await page.locator("[data-act=archiveProject]").isDisabled(), "Archivieren gesperrt, solange das Projekt läuft");
await page.selectOption("#pform select[name=Status]", "abgeschlossen"); await sleep(400);
await page.click("[data-act=pcDrawer]").catch(() => {}); await sleep(300);
if (!(await page.locator("#pcDrw.open").count())) { await page.click("[data-act=pcDrawer]"); await sleep(300); }
const before = await page.evaluate(() => ({ lv: db.lvs.length, pos: db.pos.length, firmen: db.firmen.length, p2lv: db.lvs.filter(l => refId(l.Projekt) === 2).length }));
await page.click("[data-act=archiveProject]"); await sleep(200);
await page.click("#dlg button[value=ok]"); await sleep(300);
check(await page.evaluate(() => db.projekte.some(p => p.id === 2)), "Ohne Bestätigung der Kopie wird nichts entfernt");
await page.check("#dlg input[name=kopie]");
await page.click("#dlg button[value=ok]"); await sleep(800);
const after = await page.evaluate(() => ({ lv: db.lvs.length, pos: db.pos.length, firmen: db.firmen.length, has2: db.projekte.some(p => p.id === 2),
  orphans: db.titel.filter(t => !byId(db.lvs, refId(t.Leistungsverzeichnis))).length + db.pos.filter(p => !byId(db.titel, refId(p.Titel))).length
    + db.angebote.filter(a => !byId(db.lvs, refId(a.LV))).length + db.preise.filter(x => !byId(db.angebote, refId(x.Angebot))).length }));
check(!after.has2 && after.lv === before.lv - before.p2lv && after.firmen === before.firmen, `Projekt 2 archiviert: LVs ${before.lv} → ${after.lv}, Firmen bleiben ${after.firmen}`);
check(after.orphans === 0, "Keine verwaisten Zeilen nach dem Archivieren");

// ---------- Projekt ohne LV löschen ----------
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("ava2.proj", "4"); });
await page.goto(BASE + "?demo"); await sleep(800);
await page.click("#rail .vnr"); await sleep(200);
await page.click("[data-act=pcDrawer]"); await sleep(300);
check(await page.locator("[data-act=delProject]").count() === 1, "Projekt ohne LV zeigt „Projekt löschen“");

check(!errors.length, "Keine Fehler in der Konsole" + (errors.length ? ": " + errors.join(" | ") : ""));
await browser.close();
console.log(out.join("\n"));
console.log(fails ? `\n${fails} Prüfung(en) fehlgeschlagen` : `\nAlle ${out.length} Prüfungen OK`);
process.exit(fails ? 1 : 0);
