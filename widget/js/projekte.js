// ======================================================
// AVA-APP · Projekte: Seitenleiste, Liste der LVs, Projektspalte, Archivieren
// ======================================================
"use strict";

// ------------------------------------------------------
// DATUM (Grist: Date = Sekunden ab 1970, Mitternacht UTC)
// ------------------------------------------------------
const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const DAY = 86400;
const nowSec = () => Math.floor(Date.now() / 1000);
function localDay(ms = Date.now()) { const d = new Date(ms); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 1000; }
const todayS = () => localDay();
const dOf = s => new Date(s * 1000);
const two = n => String(n).padStart(2, "0");
function fmtDay(s, withWd = true) {
  if (!s) return "";
  const d = dOf(s);
  return (withWd ? WD[d.getUTCDay()] + " " : "") + `${two(d.getUTCDate())}.${two(d.getUTCMonth() + 1)}.`;
}
const fmtDayY = s => s ? fmtDay(s, false) + dOf(s).getUTCFullYear() : "";
function dateInput(s) { if (!s) return ""; const d = dOf(s); return `${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`; }
function fromDateInput(v) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 1000 : null; }

const lvShort = l => l ? `LV ${l.LV_Nummer || "?"}` : "";
const lvsOf = pid => db.lvs.filter(l => refId(l.Projekt) === pid).sort((a, b) => String(a.LV_Nummer || "").localeCompare(String(b.LV_Nummer || ""), "de", { numeric: true }));

// ======================================================
// LVs DES PROJEKTS (Öffnen führt in die vier Schritte)
// ======================================================
SCREENS.start = () => {
  const p = project(), list = lvsOf(p.id);
  const sum = round2(list.reduce((s, l) => s + lvTotal(l.id), 0));
  return {
    title: "Ausschreibung & Vergabe",
    head: `<button class="btn p" data-act="newLv" data-project="${p.id}">+ Neues LV</button>`,
    body: `<div class="cap lvc"><b>Nr.</b><b>Bezeichnung</b><b>Stand</b><b class="num">Netto €</b><b></b></div>
      ${list.map(l => {
        const g = lvProgress(l), n = lvTotal(l.id);
        return `<div class="r lvr" data-act="openLv" data-id="${l.id}"><span class="lv">${esc(lvShort(l))}</span>
          <span class="n">${esc(l.LV_Bezeichnung || "Ohne Bezeichnung")}${l.Gewerk ? `<small>${esc(l.Gewerk)}</small>` : ""}</span>
          <div><div class="bar">${g.bars.map(c => `<i class="${c}"></i>`).join("")}</div><div class="st2">${esc(g.text)}</div></div>
          <span class="d">${n ? fmtMoney(n) : "–"}</span>
          <button class="more" data-act="lvMenu" data-id="${l.id}" title="Mehr">⋯</button></div>`;
      }).join("") || `<div class="none">Dieses Projekt hat noch kein LV.<br><button class="btn p" data-act="newLv" data-project="${p.id}">+ Erstes LV anlegen</button></div>`}`,
    foot: `<div class="eq"><div class="lab">Summe netto</div><div class="v">${fmtMoney(sum)} €</div></div>
      <div class="eq"><div class="lab">Summe brutto</div><div class="v">${fmtMoney(sum * (1 + mwstRate()))} €</div></div><span></span>`
  };
};

// ======================================================
// PROJEKTSPALTE: Projektdaten bearbeiten, Projekt wechseln, neu, löschen, archivieren
// Öffnet sich mit Klick auf Projektnummer-ID in der Seitenleiste.
// ======================================================
function projCol(p) {
  const f = (k, l, c = "") => `<label class="pc ${c}"><span>${l}</span><input name="${k}" value="${esc(p?.[k] || "")}" autocomplete="off"></label>`;
  const others = projSorted().filter(x => x.id !== p?.id);
  const nLv = p ? lvsOf(p.id).length : 0;
  const item = x => `<button class="pco" data-act="pickProject" data-id="${x.id}" data-q="${esc([x.Projektnummer, x.Kuerzel, x.Projektname, x.Bauherr, x.Ort].join(" ").toLowerCase())}"><i>${esc(projCode(x) === projLabel(x) ? "" : projCode(x))}</i><span>${esc(projLabel(x))}</span></button>`;
  // key: "abgeschlossen" (Liste unten) oder "sw" (Umschalter oben), damit beide getrennt auf- und zuklappen
  const group = (st, key = st) => {
    const list = others.filter(x => projStatus(x) === st);
    if (st === "laufend") return list.map(item).join("") || (key === "sw" ? `<div class="pcnone">Keine weiteren laufenden Projekte.</div>` : "");
    if (!list.length) return "";
    const open = !!ui.pcOpen[key];
    return `<button class="pcg" data-act="pcGroup" data-st="${key}">Abgeschlossen <b>${list.length}</b><span>${open ? "▴" : "▾"}</span></button>
      <div class="pcgl" ${open ? "" : "hidden"}>${list.map(item).join("")}</div>`;
  };
  return `<div class="pch"><b>Projekt</b>${others.length ? `<button class="psw ${ui.psw ? "on" : ""}" data-act="pswToggle" title="Projekt wechseln">wechseln ${ui.psw ? "▴" : "▾"}</button>` : ""}<button data-act="projMenu" title="Schließen (Esc)">✕</button></div>
    ${ui.psw ? `<div class="pswd">${group("laufend", "sw")}${group("abgeschlossen", "sw")}</div>` : ""}
    ${p ? `<div class="pcbig"><div class="pnr">${esc(projCode(p))}</div><div class="pnm">${esc(projLabel(p))}</div></div>
    <form id="pform" class="pcf" onsubmit="return false">
      <div class="pcr">${f("Projektnummer", "Projektnummer", "h")}${f("Kuerzel", "ID", "h")}</div>
      ${f("Projektname", "Projektname")}${f("Bauherr", "Bauherr")}${f("Strasse", "Straße")}
      <div class="pcr">${f("PLZ", "PLZ", "w1")}${f("Ort", "Ort", "w2")}</div>
      <label class="pc pst"><span>Status</span><select name="Status">${PROJ_STATUS.map(st => `<option value="${st}" ${projStatus(p) === st ? "selected" : ""}>${st}</option>`).join("")}</select></label>
    </form>
` : ""}
    <div class="grow"></div>
    <div class="pcdrw ${ui.pcDrw ? "open" : ""}" id="pcDrw">
    <div class="pcact"><button class="pco add" data-act="newProject">+ Neues Projekt</button>
    ${p ? (nLv ? `<button class="pcdel" data-act="archiveProject" ${projStatus(p) === "abgeschlossen" ? "" : `disabled title="Geht nur bei abgeschlossenen Projekten."`}>Projekt archivieren</button>`
      : `<button class="pcdel" data-act="delProject">Projekt löschen</button>`) : ""}</div>
    <div class="pch sub pcfl">${PROJ_STATUS.map(st => `<button class="pcft ${pcFilt() === st ? "on" : ""}" data-act="pcFilt" data-st="${st}">${st}</button>`).join("")}</div>
    ${others.length > 6 ? `<input type="search" id="pcSearch" class="pcq" placeholder="Projekt suchen …" autocomplete="off">` : ""}
    <div id="pcList">${others.map(x => item(x).replace('class="pco"', `class="pco" data-st="${projStatus(x)}" ${projStatus(x) === pcFilt() ? "" : "hidden"}`)).join("")}
      <div class="pcnone" ${others.some(x => projStatus(x) === pcFilt()) ? "hidden" : ""}>${pcFilt() === "laufend" ? "Keine weiteren laufenden Projekte." : "Keine abgeschlossenen Projekte."}</div></div></div>
    <button class="pctab ${ui.pcDrw ? "on" : ""}" data-act="pcDrawer" title="Projektliste ein- und ausfahren"><b>Projekte</b><span>${ui.pcDrw ? "▾" : "▴"}</span></button>`;
}
ACT.pswToggle = () => { ui.psw = !ui.psw; renderAll(); };
// Filter der Projektliste unten: laufend (Standard) oder abgeschlossen
const pcFilt = () => ui.pcFilt || "laufend";
ACT.pcFilt = el => { ui.pcFilt = el.dataset.st; ui.pcDrw = true; renderAll(); };
// Projektliste von unten ein- und ausfahren (ohne Neuzeichnen, damit es gleitet)
ACT.pcDrawer = () => {
  ui.pcDrw = !ui.pcDrw;
  $("pcDrw")?.classList.toggle("open", ui.pcDrw);
  const t = document.querySelector("#pcol .pctab"); if (t) { t.classList.toggle("on", ui.pcDrw); t.querySelector("span").textContent = ui.pcDrw ? "▾" : "▴"; }
  if (ui.pcDrw) setTimeout(() => $("pcSearch")?.focus(), 200);
};
ACT.pcGroup = el => { ui.pcOpen[el.dataset.st] = !ui.pcOpen[el.dataset.st]; renderAll(); };
document.addEventListener("change", async e => {
  const f = e.target.closest?.("#pform"); const p = project(); if (!f || !p) return;
  await apply([["UpdateRecord", T.projekte, p.id, { [e.target.name]: e.target.value.trim() }]], { refresh: false });
  Object.assign(p, { [e.target.name]: e.target.value.trim() });
  // nur Kopf und Seitenleiste nachführen, damit das nächste Feld den Fokus behält
  const big = document.querySelector("#pcol .pcbig");
  if (big) big.innerHTML = `<div class="pnr">${esc(projCode(p))}</div><div class="pnm">${esc(projLabel(p))}</div>`;
  const v = document.querySelector("#rail .vnr"); if (v) v.textContent = projCode(p);
  if (e.target.name === "Status") { renderAll(); toast(e.target.value === "laufend" ? "Projekt läuft." : "Projekt steht jetzt unter „Abgeschlossen“."); }
});
document.addEventListener("input", e => {
  if (e.target.id !== "pcSearch") return;
  const q = e.target.value.trim().toLowerCase();
  // die Suche findet laufende und abgeschlossene Projekte
  let n = 0;
  document.querySelectorAll("#pcList .pco").forEach(b => { b.hidden = q ? !b.dataset.q.includes(q) : b.dataset.st !== pcFilt(); if (!b.hidden) n++; });
  const none = document.querySelector("#pcList .pcnone"); if (none) { none.hidden = !!n; if (q) none.textContent = "Kein Projekt gefunden."; }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.id === "pcSearch") { e.preventDefault(); document.querySelector("#pcList .pco:not([hidden])")?.click(); }
  if (e.key === "Enter" && e.target.closest?.("#pform")) e.target.blur();
});
ACT.delProject = async () => {
  const p = project(); if (!p) return;
  if (lvsOf(p.id).length) { toast("Löschen geht nur, wenn das Projekt keine LVs hat. Abgeschlossene Projekte lassen sich archivieren."); return; }
  if (!(await confirmBox(`Projekt „${projLabel(p)}“ wirklich löschen?`, "Löschen", true))) return;
  const vids = db.vars.filter(x => refId(x.Projekt) === p.id).map(x => x.id);
  await apply([...(vids.length ? [["BulkRemoveRecord", T.vars, vids]] : []), ["RemoveRecord", T.projekte, p.id]]);
  ui.recent = ui.recent.filter(x => x !== p.id); ui.projId = null; ui.screen = "start"; ui.pcol = false;
  saveUi(); renderAll(); toast("Projekt gelöscht.");
};

// ------------------------------------------------------
// ARCHIVIEREN: Ein abgeschlossenes Projekt verlässt die Arbeitsdatei.
// Vorher wird die ganze Grist-Datei als Archiv kopiert (das kann nur Grist, nicht das Widget).
// Entfernt werden LVs, Titel, Positionen, Angebote, Preise, Rechnungen, Mengen und Variablen des Projekts.
// Firmen und Einstellungen bleiben.
// ------------------------------------------------------
function projectRows(pid) {
  const lvIds = new Set(lvsOf(pid).map(l => l.id));
  const tIds = new Set(db.titel.filter(t => lvIds.has(refId(t.Leistungsverzeichnis))).map(t => t.id));
  const pIds = new Set(db.pos.filter(x => tIds.has(refId(x.Titel))).map(x => x.id));
  const aIds = new Set(db.angebote.filter(a => lvIds.has(refId(a.LV))).map(a => a.id));
  const rIds = new Set(db.rech.filter(r => lvIds.has(refId(r.LV))).map(r => r.id));
  return [
    [T.rmengen, db.rmengen.filter(m => rIds.has(refId(m.Rechnung)) || pIds.has(refId(m.Position))).map(m => m.id)],
    [T.rech, [...rIds]],
    [T.preise, db.preise.filter(x => aIds.has(refId(x.Angebot)) || pIds.has(refId(x.Position))).map(x => x.id)],
    [T.angebote, [...aIds]],
    [T.pos, [...pIds]],
    [T.titel, [...tIds]],
    [T.lvs, [...lvIds]],
    [T.vars, db.vars.filter(x => refId(x.Projekt) === pid).map(x => x.id)]
  ];
}
ACT.archiveProject = () => {
  const p = project(); if (!p) return;
  if (projStatus(p) !== "abgeschlossen") { toast("Archivieren geht nur bei abgeschlossenen Projekten. Status in der Projektspalte umstellen."); return; }
  const parts = projectRows(p.id), n = Object.fromEntries(parts.map(([t, ids]) => [t, ids.length]));
  dialog(`<h2>Projekt archivieren</h2>
    <p><b>${esc(projCode(p))} ${esc(projLabel(p))}</b> wird aus dieser Arbeitsdatei entfernt: ${[[n[T.lvs], "LV", "LVs"], [n[T.pos], "Position", "Positionen"], [n[T.angebote], "Angebot", "Angebote"], [n[T.rech], "Rechnung", "Rechnungen"]].map(([k, e, m]) => `${k} ${k === 1 ? e : m}`).join(", ")}.</p>
    <ol class="small"><li>Vorher in Grist eine <b>Kopie dieser Datei</b> speichern, z. B. „AVA Archiv ${new Date().getFullYear()}“. In der Kopie bleibt das Projekt vollständig erhalten.</li>
      <li>Dann hier archivieren. Firmen und Einstellungen bleiben in der Arbeitsdatei.</li></ol>
    <label class="chk"><input type="checkbox" name="kopie" required> Die Kopie ist gespeichert.</label>
    <p class="muted small">In Grist lässt sich das Archivieren mit Strg/Cmd + Z rückgängig machen, solange die Datei offen ist.</p>
    <div class="dlg-btns"><button value="cancel" class="btn">Abbrechen</button><button value="ok" class="btn danger">Archivieren</button></div>`,
  { onSubmit: async fd => {
    if (!fd.get("kopie")) { toast("Bitte erst die Kopie speichern und bestätigen."); return false; }
    await flushAll();
    await apply([...parts.filter(([, ids]) => ids.length).map(([t, ids]) => ["BulkRemoveRecord", t, ids]), ["RemoveRecord", T.projekte, p.id]]);
    ui.recent = ui.recent.filter(x => x !== p.id); ui.projId = null; ui.lvId = null; ui.screen = "start"; ui.pcol = false;
    saveUi(); renderAll(); toast("Projekt archiviert und aus der Arbeitsdatei entfernt.", 5000);
  } });
};

// ======================================================
// SEITENLEISTE: schmal (64 px) auf allen Seiten
// Projektnummer-ID senkrecht, Register, Einstellungen.
// ======================================================
const REG = [["start", "01", "AVA"]];
function renderRail(inLv) {
  const p = project(), el = $("rail");
  const cur = inLv ? "start" : ui.screen;
  el.className = "rail slim";
  el.innerHTML = `<button class="vnr" data-act="projMenu" title="${esc(p ? projLabel(p) + " · " : "")}Projektdaten und Projekt wechseln">${esc(projCode(p) || "Projekt")}</button>
    ${REG.map(([k, n, l]) => `<a class="${cur === k ? "on" : ""}" data-act="go" data-s="${k}" title="${esc(l)}"><span class="vl"><i>${n}</i>${esc(l)}</span></a>`).join("")}
    <div class="grow"></div>
    <button class="vs" data-act="settings" title="Einstellungen">⚙</button>`;
  // Projektspalte daneben
  let col = $("pcol");
  if (ui.pcol) {
    if (!col) { col = document.createElement("aside"); col.id = "pcol"; col.className = "pcol"; $("app").appendChild(col); }
    const q = $("pcSearch")?.value || "";
    col.innerHTML = projCol(p);
    if (q && $("pcSearch")) { $("pcSearch").value = q; $("pcSearch").dispatchEvent(new Event("input", { bubbles: true })); }
  } else col?.remove();
  document.body.classList.toggle("pcol-open", !!ui.pcol);
}
ACT.go = async el => {
  await flushAll();
  ui.screen = el.dataset.s; ui.posId = null;
  saveUi(); renderAll();
  $("main").scrollTop = 0; window.scrollTo(0, 0);
};

// Projektseiten: Titel, Kopf, Inhalt und Fußleiste in Zellen
function pageHtml(v) {
  return { main: `<div class="hd"><h1>${esc(v.title)}</h1><div class="hdr">${v.head || ""}</div></div><div class="body" id="body">${v.body}</div>`, foot: v.foot, after: v.after };
}
SCREENS.noproject = () => ({ title: "Willkommen", head: "",
  body: `<div class="none big">Noch kein Projekt angelegt.<br><button class="btn p big" data-act="newProject">+ Erstes Projekt anlegen</button></div>` });

