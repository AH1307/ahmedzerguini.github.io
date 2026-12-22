"use strict";
{
const $ = id => document.getElementById(id), KEY = "demo-rendez-vous-v1";
const OPEN = 9, CLOSE = 19, HOUR = 72; // px par heure
const SERVICES = { cut:{n:["Coupe","Haircut"],min:45,price:35,c:"a"}, color:{n:["Coloration","Colouring"],min:120,price:95,c:"b"}, beard:{n:["Barbe","Beard trim"],min:30,price:20,c:"c"}, full:{n:["Coupe et soin","Cut and treatment"],min:75,price:60,c:"d"} };
const T = {
  fr:{ t:"Agenda de salon", other:"English", today:"Aujourd'hui", add:"Nouveau rendez-vous", edit:"Modifier le rendez-vous", ln:"Client", ls:"Prestation", ld:"Date", lh:"Heure", cancel:"Fermer", save:"Enregistrer", del:"Supprimer", undo:"Annuler", prev:"Semaine précédente", next:"Semaine suivante",
    kpi:["rendez-vous cette semaine","chiffre d'affaires prévu","du temps d'ouverture réservé","clients différents"], fic:"Démonstration : salon, clients et montants fictifs. Ouvert du lundi au samedi, de 9 h à 19 h.",
    late:"Ce rendez-vous finirait après la fermeture, à 19 h.", sunday:"Le salon est fermé le dimanche.", clash:(n,h)=>`Conflit avec ${n} à ${h}. Choisissez un autre horaire.`, saved:"Rendez-vous enregistré", gone:"Rendez-vous supprimé", week:"Semaine du", loc:"fr-CA" },
  en:{ t:"Salon planner", other:"Français", today:"Today", add:"New appointment", edit:"Edit appointment", ln:"Client", ls:"Service", ld:"Date", lh:"Time", cancel:"Close", save:"Save", del:"Delete", undo:"Undo", prev:"Previous week", next:"Next week",
    kpi:["appointments this week","expected revenue","of opening hours booked","different clients"], fic:"Demo: fictional salon, clients and amounts. Open Monday to Saturday, 9:00 to 19:00.",
    late:"This appointment would end after closing time, 19:00.", sunday:"The salon is closed on Sundays.", clash:(n,h)=>`Clashes with ${n} at ${h}. Choose another time.`, saved:"Appointment saved", gone:"Appointment deleted", week:"Week of", loc:"en-CA" }
};
let lang = location.hash === "#en" ? "en" : "fr"; const W = () => T[lang], li = () => lang === "en" ? 1 : 0;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monday = d => plus(d, -((d.getDay() + 6) % 7));
const clock = m => `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
const money = n => n.toLocaleString(W().loc, { style:"currency", currency:"CAD", maximumFractionDigits:0 });
const start0 = new Date().getDay() === 0 ? plus(new Date(), 1) : new Date();
let start = monday(start0), day = (start0.getDay() + 6) % 7, editing = null, before = null, timer, list = null;
const SEED = [[0,"Nadia Roy","cut",9,30],[0,"Marc Lavoie","beard",11,0],[0,"Inès Caron","color",14,0],[1,"Paul Girard","cut",10,0],[1,"Lina Morel","full",13,30],[1,"Hugo Petit","beard",16,0],[2,"Sara Blais","color",9,0],[2,"Omar Fortin","cut",11,30],[2,"Julie Côté","full",15,0],[2,"Marc Lavoie","cut",17,0],[3,"Emma Gagné","cut",9,15],[3,"Léo Martel","beard",10,30],[3,"Nadia Roy","full",13,0],[3,"Alice Dubé","color",15,30],[4,"Paul Girard","beard",9,0],[4,"Rose Pelletier","color",10,0],[4,"Karim Leduc","cut",13,30],[4,"Lina Morel","cut",16,15],[5,"Hugo Petit","full",9,30],[5,"Julie Côté","cut",11,0],[5,"Sara Blais","beard",12,30],[7,"Omar Fortin","cut",10,0],[8,"Emma Gagné","color",13,0],[-3,"Alice Dubé","cut",11,0]];
try { list = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!Array.isArray(list)) list = SEED.map(([d, client, service, h, m], id) => ({ id: id + 1, date: iso(plus(start, d)), client, service, at: h * 60 + m }));
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
function commit(next, msg) { before = list; list = next; store(); render(); $("toast").firstElementChild.textContent = msg; $("toast").classList.add("on"); clearTimeout(timer); timer = setTimeout(() => $("toast").classList.remove("on"), 6000); }

// Deux rendez-vous se chevauchent si chacun commence avant la fin de l'autre
const conflict = a => list.find(b => b.id !== a.id && b.date === a.date && a.at < b.at + SERVICES[b.service].min && b.at < a.at + SERVICES[a.service].min);

function render() {
  const w = W(), dates = [0,1,2,3,4,5].map(n => plus(start, n)), keys = dates.map(iso), week = list.filter(a => keys.includes(a.date)), now = iso(new Date());
  const mins = week.reduce((s, a) => s + SERVICES[a.service].min, 0);
  const vals = [week.length, money(week.reduce((s, a) => s + SERVICES[a.service].price, 0)), Math.round(mins / (6 * (CLOSE - OPEN) * 60) * 100) + (lang === "fr" ? "\u00a0%" : "%"), new Set(week.map(a => a.client)).size];
  $("kpi").innerHTML = vals.map((v, i) => `<div><b>${v}</b>${w.kpi[i]}</div>`).join("");
  $("week").textContent = `${w.week} ${start.toLocaleDateString(w.loc, { day:"numeric", month:"long", year:"numeric" })}`;
  const name = (d, long) => d.toLocaleDateString(w.loc, { weekday: long ? "long" : "short", day:"numeric" });
  $("days").innerHTML = dates.map((d, i) => `<button type="button" data-d="${i}" class="${i === day ? "on" : ""}">${name(d)}</button>`).join("");
  $("cal").innerHTML = `<div class="corner"></div>` + dates.map((d, i) => `<h3 class="${keys[i] === now ? "now" : ""} ${i === day ? "" : "off"}">${name(d, true)}</h3>`).join("")
    + `<div class="hours">${Array.from({ length: CLOSE - OPEN - 1 }, (_, i) => `<span style="top:${(i + 1) * HOUR}px">${OPEN + i + 1}:00</span>`).join("")}</div>`
    + keys.map((k, i) => `<div class="day ${i === day ? "" : "off"}" data-date="${k}">${week.filter(a => a.date === k).map(a => { const s = SERVICES[a.service]; return `<button type="button" class="ev ${s.c}" data-id="${Number(a.id)}" style="top:${(a.at - OPEN * 60) / 60 * HOUR + 1}px;height:${s.min / 60 * HOUR - 3}px"><b>${esc(a.client)}</b>${s.min > 30 ? `${clock(a.at)}, ${s.n[li()]}` : ""}</button>`; }).join("")}</div>`).join("");
}
function openForm(a, preset = {}) {
  editing = a; const w = W(); $("err").textContent = ""; $("dt").textContent = a ? w.edit : w.add; $("del").hidden = !a;
  $("clients").innerHTML = [...new Set(list.map(x => x.client))].sort().map(c => `<option value="${esc(c)}">`).join("");
  $("client").value = a?.client ?? ""; $("service").value = a?.service ?? "cut"; $("date").value = a?.date ?? preset.date ?? iso(plus(start, day)); $("time").value = a?.at ?? preset.at ?? 600; $("dlg").showModal();
}
function words() {
  const w = W(); document.documentElement.lang = lang; document.title = w.t;
  for (const [id, k] of [["t","t"],["lang","other"],["today","today"],["add","add"],["fic","fic"],["ln","ln"],["ls","ls"],["ld","ld"],["lh","lh"],["cancel","cancel"],["save","save"],["del","del"],["undo","undo"]]) $(id).textContent = w[k];
  $("back").textContent = "Portfolio"; $("back").href = lang === "en" ? "../../index-en.html" : "../../index.html"; $("prev").ariaLabel = w.prev; $("next").ariaLabel = w.next;
  $("service").innerHTML = Object.entries(SERVICES).map(([k, s]) => `<option value="${k}">${s.n[li()]}, ${s.min} min, ${money(s.price)}</option>`).join(""); render();
}
$("time").innerHTML = Array.from({ length: (CLOSE - OPEN) * 4 }, (_, i) => OPEN * 60 + i * 15).map(m => `<option value="${m}">${clock(m)}</option>`).join("");
$("cal").onclick = e => {
  const ev = e.target.closest("[data-id]"); if (ev) return openForm(list.find(a => a.id === Number(ev.dataset.id)));
  const d = e.target.closest("[data-date]"); if (d) openForm(null, { date: d.dataset.date, at: OPEN * 60 + Math.min(39, Math.floor((e.clientY - d.getBoundingClientRect().top) / (HOUR / 4))) * 15 });
};
$("days").onclick = e => { const b = e.target.closest("[data-d]"); if (b) { day = Number(b.dataset.d); render(); } };
$("prev").onclick = () => { start = plus(start, -7); render(); }; $("next").onclick = () => { start = plus(start, 7); render(); };
$("today").onclick = () => { start = monday(start0); day = (start0.getDay() + 6) % 7; render(); };
$("add").onclick = () => openForm(null); $("cancel").onclick = () => $("dlg").close();
$("form").onsubmit = e => {
  e.preventDefault(); const w = W(), a = { id: editing?.id ?? Math.max(0, ...list.map(x => x.id)) + 1, client: $("client").value.trim(), service: $("service").value, date: $("date").value, at: Number($("time").value) };
  if (!a.client) return $("client").focus();
  const d = new Date(a.date + "T12:00"), hit = conflict(a);
  const problem = d.getDay() === 0 ? w.sunday : a.at + SERVICES[a.service].min > CLOSE * 60 ? w.late : hit ? w.clash(hit.client, clock(hit.at)) : "";
  if (problem) { $("err").textContent = problem; return; }
  $("dlg").close(); start = monday(d); day = (d.getDay() + 6) % 7; commit([...list.filter(x => x.id !== a.id), a], w.saved);
};
$("del").onclick = () => { $("dlg").close(); commit(list.filter(x => x.id !== editing.id), W().gone); };
$("undo").onclick = () => { if (before) { list = before; before = null; store(); render(); } $("toast").classList.remove("on"); };
$("lang").onclick = () => { lang = lang === "fr" ? "en" : "fr"; location.hash = lang; words(); };
words();
}
