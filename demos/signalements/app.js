"use strict";
{
const $ = id => document.getElementById(id);
const KEY = "demo-signalements-v1", DAY = 864e5;
const COLORS = { road: "#d93a22", light: "#8a4bb5", waste: "#1257a0", green: "#1b7a4b" };
const T = {
  fr: { t:"Carte de signalement", back:"Portfolio", other:"English", csv:"Exporter en CSV", q:"Rechercher un signalement", allc:"Toutes les catégories", alls:"Tous les statuts",
    fic:"Démonstration : ville et données fictives.", hint:"Touchez la carte pour signaler un problème", kpi:["à traiter","en cours","jours en moyenne pour résoudre"],
    cats:{road:"Voirie",light:"Éclairage",waste:"Propreté",green:"Espaces verts"}, sts:{new:"À traiter",wip:"En cours",done:"Résolu"},
    dt:"Nouveau signalement", lt:"Quel est le problème ?", lc:"Catégorie", ld:"Détails (facultatif)", cancel:"Annuler", save:"Enregistrer", undo:"Annuler",
    added:"Signalement ajouté", removed:"Signalement supprimé", changed:"Statut modifié", del:"Supprimer", none:"Aucun signalement ne correspond.", stl:"Statut",
    ago:n=>n<1?"aujourd'hui":n<2?"hier":`il y a ${n} jours`, head:["Numéro","Titre","Catégorie","Statut","Date","Détails"] },
  en: { t:"Issue reporting map", back:"Portfolio", other:"Français", csv:"Export as CSV", q:"Search reports", allc:"All categories", alls:"All statuses",
    fic:"Demo: fictional city and data.", hint:"Tap the map to report a problem", kpi:["to do","in progress","days to resolve on average"],
    cats:{road:"Roads",light:"Lighting",waste:"Cleanliness",green:"Green spaces"}, sts:{new:"To do",wip:"In progress",done:"Resolved"},
    dt:"New report", lt:"What is the problem?", lc:"Category", ld:"Details (optional)", cancel:"Cancel", save:"Save", undo:"Undo",
    added:"Report added", removed:"Report deleted", changed:"Status updated", del:"Delete", none:"No reports match.", stl:"Status",
    ago:n=>n<1?"today":n<2?"yesterday":`${n} days ago`, head:["Number","Title","Category","Status","Date","Details"] }
};
let lang = location.hash === "#en" ? "en" : "fr";
const L = () => T[lang], li = () => lang === "en" ? 1 : 0;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const say = v => Array.isArray(v) ? v[li()] : v;

// Données : exemples au premier lancement, puis sauvegarde dans le navigateur
let items = null, before = null, selected = null, point = null, timer;
try { items = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!Array.isArray(items)) items = SEED.map(([id,cat,title,desc,pos,status,age,took]) => ({ id, cat, title, desc, pos, status, at: Date.now() - age * DAY, done: took ? Date.now() - (age - took) * DAY : null }));
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} };
function commit(next, message) {
  before = items; items = next; store(); render();
  $("toast").firstElementChild.textContent = message; $("toast").classList.add("on");
  clearTimeout(timer); timer = setTimeout(() => $("toast").classList.remove("on"), 6000);
}

// Carte
const map = L_map();
const markers = window.L.layerGroup().addTo(map), labels = window.L.layerGroup().addTo(map);
function L_map() {
  const m = window.L.map("map", { crs: window.L.CRS.Simple, minZoom: -2, maxZoom: 2, zoomSnap: .25, attributionControl: false, maxBounds: [[-150,-150],[1150,1850]] });
  const c = { interactive: false };
  window.L.polygon(CITY.land, { ...c, color: "#fff", weight: 5, fillColor: "#e9e6df", fillOpacity: 1 }).addTo(m);
  CITY.parks.forEach(p => window.L.polygon(p.poly, { ...c, stroke: false, fillColor: "#b9dcb4", fillOpacity: 1 }).addTo(m));
  window.L.polyline(CITY.small, { ...c, color: "#fff", weight: 4 }).addTo(m);
  window.L.polyline(CITY.main, { ...c, color: "#fff", weight: 10 }).addTo(m);
  m.fitBounds([[40,380],[960,1660]]);
  return m;
}
new ResizeObserver(() => map.invalidateSize()).observe($("map"));
map.on("click", e => {
  const [y, x] = [e.latlng.lat, e.latlng.lng];
  if (y < 0 || y > 1000 || x > 1700 || x < 540) return;
  point = [Math.round(y), Math.round(x)]; $("form").reset(); $("dlg").showModal();
});

const shown = () => { const q = $("q").value.trim().toLowerCase();
  return items.filter(i => (!$("fc").value || i.cat === $("fc").value) && (!$("fs").value || i.status === $("fs").value) && (!q || (say(i.title) + " " + say(i.desc)).toLowerCase().includes(q))).sort((a, b) => b.at - a.at); };

function popup(i) {
  const d = document.createElement("div");
  d.innerHTML = `<h3>${esc(say(i.title))}</h3><p style="margin:4px 0">${esc(say(i.desc))}</p><label>${L().stl}<select>${Object.entries(L().sts).map(([k, v]) => `<option value="${k}"${k === i.status ? " selected" : ""}>${v}</option>`).join("")}</select></label><button class="danger" type="button">${L().del}</button>`;
  d.querySelector("select").onchange = e => { const status = e.target.value; commit(items.map(o => o.id === i.id ? { ...o, status, done: status === "done" ? Date.now() : null } : o), L().changed); };
  d.querySelector("button").onclick = () => { selected = null; commit(items.filter(o => o.id !== i.id), L().removed); };
  return d;
}
function select(id, fly) {
  selected = id; render();
  const i = items.find(o => o.id === id);
  if (fly) { map.setView(i.pos, Math.max(map.getZoom(), 0), { animate: false }); if (innerWidth <= 800) $("map").scrollIntoView({ block: "center" }); }
}
function render() {
  const rows = shown(), done = items.filter(i => i.done);
  const avg = done.length ? done.reduce((s, i) => s + (i.done - i.at) / DAY, 0) / done.length : 0;
  const nums = [items.filter(i => i.status === "new").length, items.filter(i => i.status === "wip").length, done.length ? avg.toLocaleString(lang, { maximumFractionDigits: 1 }) : "–"];
  $("kpi").innerHTML = nums.map((n, k) => `<div><b>${n}</b>${L().kpi[k]}</div>`).join("");
  $("list").innerHTML = rows.map(i => `<li><button type="button" data-id="${Number(i.id)}" class="${i.id === selected ? "sel" : ""}"><i style="background:${COLORS[i.cat]}"></i><b>${esc(say(i.title))}</b><span class="st ${i.status}">${L().sts[i.status]}</span><small>${L().cats[i.cat]}, ${L().ago(Math.floor((Date.now() - i.at) / DAY))}</small></button></li>`).join("") || `<li class="empty">${L().none}</li>`;
  map.closePopup(); markers.clearLayers();
  rows.forEach(i => {
    const m = window.L.marker(i.pos, { title: say(i.title), alt: say(i.title), icon: window.L.divIcon({ className: i.id === selected ? "on" : "", iconSize: [26, 26], iconAnchor: [13, 31], popupAnchor: [0, -30], html: `<span class="pin" style="background:${COLORS[i.cat]};opacity:${i.status === "done" ? .55 : 1}"></span>` }) }).addTo(markers);
    m.on("click", () => select(i.id));
    if (i.id === selected) m.bindPopup(popup(i), { autoPanPadding: [20, 60] }).openPopup();
  });
}
function words() {
  const w = L(); document.documentElement.lang = lang; document.title = w.t;
  for (const [id, k] of [["t","t"],["back","back"],["lang","other"],["csv","csv"],["fic","fic"],["hint","hint"],["dt","dt"],["lt","lt"],["lc","lc"],["ld","ld"],["cancel","cancel"],["save","save"],["undo","undo"]]) $(id).textContent = w[k];
  $("back").href = lang === "en" ? "../../index-en.html" : "../../index.html";
  $("q").placeholder = w.q; $("q").setAttribute("aria-label", w.q);
  const opt = (o, first) => (first ? `<option value="">${first}</option>` : "") + Object.entries(o).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  for (const [id, o, f] of [["fc", w.cats, w.allc], ["fs", w.sts, w.alls], ["cat", w.cats]]) { const v = $(id).value; $(id).innerHTML = opt(o, f); if (v) $(id).value = v; }
  $("fc").setAttribute("aria-label", w.lc); $("fs").setAttribute("aria-label", w.stl);
  labels.clearLayers();
  const put = (txt, at, c = "") => window.L.tooltip({ permanent: true, direction: "center", className: "lbl " + c }).setLatLng(at).setContent(txt).addTo(labels);
  CITY.names.forEach(([n, at]) => put(say(n), at)); CITY.parks.forEach(p => put(say(p.name), p.at)); put(say(CITY.sea[0]), CITY.sea[1], "sea");
  render();
}
$("list").onclick = e => { const b = e.target.closest("[data-id]"); if (b) select(Number(b.dataset.id), true); };
["q", "fc", "fs"].forEach(id => $(id).addEventListener("input", () => { selected = null; render(); }));
$("cancel").onclick = () => $("dlg").close();
$("form").onsubmit = e => {
  e.preventDefault(); const title = $("title").value.trim(); if (!title) return $("title").focus();
  const id = Math.max(0, ...items.map(i => i.id)) + 1; $("dlg").close(); selected = id;
  $("q").value = $("fc").value = $("fs").value = "";
  commit([...items, { id, cat: $("cat").value, title, desc: $("desc").value.trim(), pos: point, status: "new", at: Date.now(), done: null }], L().added);
};
$("undo").onclick = () => { if (before) { items = before; before = null; selected = null; store(); render(); } $("toast").classList.remove("on"); };
$("lang").onclick = () => { lang = lang === "fr" ? "en" : "fr"; location.hash = lang; words(); };
$("csv").onclick = () => {
  const safe = v => { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const rows = [L().head, ...shown().map(i => [i.id, say(i.title), L().cats[i.cat], L().sts[i.status], new Date(i.at).toLocaleDateString(lang), say(i.desc)])];
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(safe).join(";")).join("\r\n")], { type: "text/csv" }));
  a.download = "signalements.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
words();
}
