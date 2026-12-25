/* ===== Osobní asistent domácnosti ===== */
const N = window.NASTAVENI || {};
const BASE = location.pathname.replace(/[^/]*$/, '');
const $ = id => document.getElementById(id);

function el(tag, props, ...deti) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'html') e.innerHTML = v;          // jen pro naše vlastní SVG ikony
    else if (k.startsWith('aria-') || k === 'role') e.setAttribute(k, v);
    else e[k] = v;
  }
  deti.flat().forEach(d => { if (d != null && d !== false) e.append(d); });
  return e;
}
function ulozeno(k, v) { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch (e) { return v; } }
function uloz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
let toastT;
function toast(t) {
  let x = document.querySelector('.toast'); if (!x) { x = el('div', { className: 'toast', role: 'status' }); document.body.append(x); }
  x.textContent = t; x.classList.remove('skryte'); clearTimeout(toastT); toastT = setTimeout(() => x.classList.add('skryte'), 3000);
}

/* ---------- ikony ---------- */
const svg = p => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IK = {
  auto: svg('<path d="M5 17h14M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4a1 1 0 0 1-1 1h-2v-2H6v2H4a1 1 0 0 1-1-1z"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>'),
  dum: svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  doklady: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="12" r="2.5"/><path d="M14 10h4M14 14h3"/>'),
  jine: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  penize: svg('<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/>'),
  zdravi: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M9 11h6M12 8v6"/>'),
  zvirata: svg('<circle cx="6" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M8 17c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5c0 1.5-1.2 2.5-2.6 2.5-.6 0-1-.3-1.4-.3s-.8.3-1.4.3C9.2 19.5 8 18.5 8 17z"/>'),
  lide: svg('<rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M3 13h18M12 9v11"/><path d="M12 9c-1.5-3-5-3.5-5-1.5S10 9 12 9zm0 0c1.5-3 5-3.5 5-1.5S14 9 12 9z"/>'),
  digital: svg('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  domu: svg('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  plus: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  seznam: svg('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>'),
  sipka: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  zpet: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  kolo: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  zavrit: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  zvonek: svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  poloha: svg('<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  mrak: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.6 1.5A3.5 3.5 0 0 0 7 18z"/></svg>'
};

const KAT = Object.fromEntries(['auto', 'dum', 'doklady', 'penize', 'zdravi', 'zvirata', 'lide', 'digital', 'jine']
  .map(k => [k, { get nazev() { return t('kat_' + k); }, get popis() { return t('kat_' + k + '_p'); } }]));

/* ---------- šablony ---------- */
const SABLONY = {
  auto: [
    { nazev: 'STK', typ: 'termin', opakovani: '24m', predem: 30, pozn: 'Technická kontrola každé 2 roky (nové auto poprvé po 4 letech).' },
    { nazev: 'Dálniční známka', typ: 'termin', opakovani: '12m', predem: 14 },
    { nazev: 'Povinné ručení', typ: 'termin', opakovani: '12m', predem: 30, pozn: 'Výročí smlouvy – čas porovnat nabídky.' },
    { nazev: 'Havarijní pojištění', typ: 'termin', opakovani: '12m', predem: 30 },
    { nazev: 'Výměna oleje', typ: 'interval', opakovani: '12m', predem: 14 },
    { nazev: 'Lékárnička v autě', typ: 'termin', opakovani: '', predem: 30, pozn: 'Hlídá datum spotřeby obsahu.' },
    { nazev: 'Přezutí na zimní pneu', typ: 'pocasi', pravidlo: 'pneu_zimni', pozn: 'Zimní pneu jsou ze zákona povinné od 1. 11. do 31. 3.' },
    { nazev: 'Přezutí na letní pneu', typ: 'pocasi', pravidlo: 'pneu_letni', pozn: 'Od 1. 4. už zimní pneu nejsou povinné.' },
    { nazev: 'Krupobití – auto pod střechu', typ: 'pocasi', pravidlo: 'kroupy', pozn: 'Ozve se, když předpověď hlásí bouřky s kroupami.' }
  ],
  dum: [
    { nazev: 'Servis tepelného čerpadla', typ: 'interval', opakovani: '12m', predem: 30, pozn: 'Roční servis – kvůli záruce si nech potvrdit do servisní knížky.' },
    { nazev: 'Kontrola tlaku v systému', typ: 'interval', opakovani: '30d', predem: 0, pozn: 'Zkontroluj manometr na hydroboxu.' },
    { nazev: 'Čištění filtru TČ', typ: 'interval', opakovani: '3m', predem: 3 },
    { nazev: 'Silný mráz – venkovní jednotka TČ', typ: 'pocasi', pravidlo: 'tc_mraz', pozn: 'Ozve se, když předpověď hlásí −10 °C a méně.' },
    { nazev: 'Sníh u venkovní jednotky TČ', typ: 'pocasi', pravidlo: 'tc_snih', pozn: 'Ozve se, když má napadnout sníh.' },
    { nazev: 'Odečet vody a energií', typ: 'interval', opakovani: '12m', predem: 7 },
    { nazev: 'Odvápnění kávovaru', typ: 'interval', opakovani: '1m', predem: 0 },
    { nazev: 'Odvápnění pračky', typ: 'interval', opakovani: '3m', predem: 0 },
    { nazev: 'Filtr v digestoři', typ: 'interval', opakovani: '6m', predem: 0 },
    { nazev: 'Filtry rekuperace / klimatizace', typ: 'interval', opakovani: '6m', predem: 7 },
    { nazev: 'Tlak v expanzní nádobě', typ: 'interval', opakovani: '12m', predem: 14 },
    { nazev: 'Revize hasicího přístroje', typ: 'interval', opakovani: '24m', predem: 30, pozn: 'Kontrola provozuschopnosti jednou za 2 roky.' },
    { nazev: 'Baterie v detektoru kouře', typ: 'interval', opakovani: '12m', predem: 7 },
    { nazev: 'Revize komína / kotle', typ: 'interval', opakovani: '12m', predem: 30 },
    { nazev: 'První mráz – zazimovat venkovní vodu', typ: 'pocasi', pravidlo: 'prvni_mraz', pozn: 'Ozve se na podzim před prvním mrazem: kohoutek, hadice, bazén.' },
    { nazev: 'Silný vítr – uklidit zahradu', typ: 'pocasi', pravidlo: 'vitr', pozn: 'Ozve se při nárazech větru nad 70 km/h.' },
    { nazev: 'Sucho – zalít zahradu', typ: 'pocasi', pravidlo: 'sucho', pozn: 'Ozve se v létě, když dlouho neprší a je teplo.' },
    { nazev: 'Náledí – posypat chodník', typ: 'pocasi', pravidlo: 'naledi', pozn: 'Ozve se, když hrozí ledovka nebo mrznoucí déšť.' }
  ],
  doklady: [
    { nazev: 'Lítačka – ', typ: 'termin', opakovani: '12m', predem: 7, doplnit: true },   // víc Lítaček: ke každé jméno
    { nazev: 'Občanský průkaz', typ: 'termin', opakovani: '120m', predem: 60 },
    { nazev: 'Cestovní pas', typ: 'termin', opakovani: '120m', predem: 90 },
    { nazev: 'Řidičský průkaz', typ: 'termin', opakovani: '120m', predem: 60 },
    { nazev: 'Kartička pojišťovny', typ: 'termin', opakovani: '', predem: 30 }
  ],
  penize: [
    { nazev: 'Daň z nemovitosti', typ: 'termin', opakovani: '12m', predem: 14, datum: '-05-31', pozn: 'Splatná do 31. 5.' },
    { nazev: 'Daňové přiznání', typ: 'termin', opakovani: '12m', predem: 30, datum: '-04-01', pozn: 'Papírově do 1. 4., elektronicky do 1. 5.' },
    { nazev: 'Poplatek za odpad', typ: 'termin', opakovani: '12m', predem: 30 },
    { nazev: 'Konec fixace energií', typ: 'termin', opakovani: '', predem: 60, pozn: 'Včas porovnej nabídky, jinak tě převedou na dražší tarif.' },
    { nazev: 'Konec fixace hypotéky', typ: 'termin', opakovani: '', predem: 180, pozn: 'Banka posílá nabídku obvykle pár měsíců předem – porovnej i jiné.' },
    { nazev: 'Pojištění domácnosti / nemovitosti', typ: 'termin', opakovani: '12m', predem: 30 },
    { nazev: 'Předplatné', typ: 'termin', opakovani: '1m', predem: 3, pozn: 'Netflix, Spotify, iCloud… připomenu před stržením, ať můžeš zrušit.' },
    { nazev: 'Platební karta', typ: 'termin', opakovani: '', predem: 30, pozn: 'Konec platnosti – zkontroluj, že nová karta dorazila.' }
  ],
  zdravi: [
    { nazev: 'Preventivní prohlídka u praktika', typ: 'interval', opakovani: '24m', predem: 30, pozn: 'Pojišťovna ji hradí jednou za 2 roky.' },
    { nazev: 'Zubař – preventivní prohlídka', typ: 'interval', opakovani: '6m', predem: 14 },
    { nazev: 'Očkování proti tetanu', typ: 'interval', opakovani: '120m', predem: 60, pozn: 'Přeočkování po 10–15 letech.' },
    { nazev: 'Kontrola zraku', typ: 'interval', opakovani: '24m', predem: 30 },
    { nazev: 'Výměna kontaktních čoček', typ: 'interval', opakovani: '1m', predem: 2 },
    { nazev: 'Domácí lékárnička', typ: 'termin', opakovani: '', predem: 30, pozn: 'Projdi expirace léků.' }
  ],
  zvirata: [
    { nazev: 'Očkování proti vzteklině', typ: 'interval', opakovani: '12m', predem: 14, pozn: 'Interval podle očkovacího průkazu (1–3 roky).' },
    { nazev: 'Odčervení', typ: 'interval', opakovani: '3m', predem: 3 },
    { nazev: 'Ochrana proti klíšťatům', typ: 'interval', opakovani: '1m', predem: 2 },
    { nazev: 'Poplatek za psa', typ: 'termin', opakovani: '12m', predem: 30 },
    { nazev: 'Veterinář – roční prohlídka', typ: 'interval', opakovani: '12m', predem: 14 }
  ],
  lide: [
    { nazev: 'Narozeniny – ', typ: 'termin', opakovani: '12m', predem: 7, pozn: 'Připomenu týden předem, ať stihneš dárek. Odškrtni, až ho máš.', doplnit: true },
    { nazev: 'Výročí – ', typ: 'termin', opakovani: '12m', predem: 7, doplnit: true },
    { nazev: 'Svátek – ', typ: 'termin', opakovani: '12m', predem: 2, doplnit: true },
    { nazev: 'Poplatek za kroužek / školu', typ: 'termin', opakovani: '6m', predem: 14 }
  ],
  digital: [
    { nazev: 'Doména a hosting', typ: 'termin', opakovani: '12m', predem: 30 },
    { nazev: 'Záloha telefonu a fotek', typ: 'interval', opakovani: '1m', predem: 0 },
    { nazev: 'Změna důležitých hesel', typ: 'interval', opakovani: '12m', predem: 0 },
    { nazev: 'Licence / předplatné softwaru', typ: 'termin', opakovani: '12m', predem: 14 }
  ]
};
const OPAKOVANI = () => ['', '7d', '30d', '1m', '3m', '6m', '12m', '24m', '60m', '120m'].map(v => [v, t('op_' + v)]);
const PREDEM = [0, 1, 3, 7, 14, 30, 60, 90];
// šablona v aktuálním jazyce (v SABLONY jsou česky, překlady v jazyky.js)
function sablonaJ(s) { const x = (SAB_TX[JAZYK] || {})[s.nazev]; return x ? Object.assign({}, s, { nazev: x[0], pozn: x[1] || '' }) : s; }
const nazvySablony = s => [s.nazev].concat(Object.values(SAB_TX).map(j => (j[s.nazev] || [])[0]).filter(Boolean));

/* ---------- data a datum ---------- */
const DNY = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];
const MESICE = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
const velke = x => x.charAt(0).toUpperCase() + x.slice(1);
const denKratce = d => velke(d.toLocaleDateString(LOKALE[JAZYK], { weekday: 'short', timeZone: 'UTC' }).replace('.', ''));
const dnesNadpis = d => JAZYK === 'cs' ? DNY[d.getDay()] + ', ' + d.getDate() + '. ' + MESICE[d.getMonth()]
  : d.toLocaleDateString(LOKALE[JAZYK], { weekday: 'long', day: 'numeric', month: 'long' });
const dnesISO = () => new Date().toLocaleDateString('sv-SE');
const naD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const rozdil = (a, b) => Math.round((naD(b) - naD(a)) / 864e5);
const hezke = s => { const d = naD(s); return JAZYK === 'cs' ? d.getUTCDate() + '. ' + (d.getUTCMonth() + 1) + '. ' + d.getUTCFullYear()
  : d.toLocaleDateString(LOKALE[JAZYK], { day: 'numeric', month: JAZYK === 'en' ? 'short' : 'numeric', year: 'numeric', timeZone: 'UTC' }); };
function posun(s, op) {
  const m = /^(-?\d+)([dm])$/.exec(op || ''); if (!m || !s) return s;
  const d = naD(s);
  if (m[2] === 'd') d.setUTCDate(d.getUTCDate() + Number(m[1]));
  else { const den = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + Number(m[1])); d.setUTCDate(Math.min(den, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); }
  return d.toISOString().slice(0, 10);
}

const podleData = p => /^pneu_/.test(p.pravidlo || '');   // přezutí pneu jede podle kalendáře, ne počasí
const hlida = p => t(podleData(p) ? 'hlidaDatum' : 'hlidaPocasi');

function stavPolozky(p) {
  const dnes = dnesISO();
  if (p.typ === 'pocasi' && !p.datum) return { druh: 'hlida', text: hlida(p), stitek: null };
  if (p.typ === 'pocasi') return { druh: 'pocasi', text: p.poznamka || t('podlePocasiCas'), stitek: t('ted') };
  const z = rozdil(dnes, p.datum);
  let text;
  if (z > 1) text = t('za', z);
  else if (z === 1) text = t('zitra');
  else if (z === 0) text = t('dnes');
  else text = t('poTerminu', -z);
  const druh = z < 0 ? 'po' : z <= p.predem ? 'brzy' : 'ok';
  return { druh, z, text, stitek: druh === 'ok' ? null : (z < 0 ? t('stPo') : z === 0 ? t('stDnes') : z === 1 ? t('stZitra') : t('dni', z)) };
}
const naRade = p => ['po', 'brzy', 'pocasi'].includes(stavPolozky(p).druh);
const poradi = (a, b) => (a.datum || '9999').localeCompare(b.datum || '9999');

/* ---------- API ---------- */
let TOKEN = ulozeno('token', '');
try { localStorage.removeItem('heslo'); } catch (e) {}   // stará verze si pamatovala heslo – pryč s ním
async function api(akce, data) {
  const r = await fetch(N.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ akce, token: TOKEN, jazyk: JAZYK }, data || {})) });
  const j = await r.json();
  if (!j.ok) { if (j.prihlasit) odhlasit(j.chyba, true); throw new Error(j.chyba || t('chybaServeru')); }
  return j.data;
}

let STAV = { polozky: [], poloha: null, pushPocet: 0, ucet: {} };
let POHLED = 'prehled';

// odpověď bez položek (ne data) se nesmí vykreslit ani uložit do telefonu, jinak zůstane Přehled prázdný
const platnyStav = s => !!s && Array.isArray(s.polozky);
async function nacti() {
  let s = await api('stav');
  if (!platnyStav(s)) { await new Promise(r => setTimeout(r, 1500)); s = await api('stav'); }
  if (!platnyStav(s)) throw new Error(t('chybaServeru'));
  STAV = s;
  uloz('stav-cache', STAV);
  vykresli();
}

/* ---------- vykreslení ---------- */
function radekPolozky(p) {
  const s = stavPolozky(p);
  const popis = p.typ === 'pocasi' ? s.text
    : t(p.typ === 'interval' ? 'dalsiD' : 'doD', hezke(p.datum));
  return el('button', { className: 'radek', type: 'button', onclick: () => otevriDetail(p) },
    el('span', { className: 'ikona ' + p.kategorie, html: IK[p.kategorie] || IK.jine }),
    el('span', { className: 'radek-text' }, el('b', { textContent: p.nazev }), el('small', { textContent: popis })),
    s.stitek ? el('span', { className: 'stitek ' + (s.druh === 'po' ? 'po' : s.druh === 'pocasi' ? 'teď' : 'brzy'), textContent: s.stitek }) : null,
    el('span', { className: 'sipka', html: IK.sipka }));
}

function hlavicka(nadpis, podnadpis, zpet) {
  return el('div', {},
    zpet ? el('button', { className: 'zpet', type: 'button', onclick: () => prepni('prehled') }, el('span', { html: IK.zpet }), t('prehled')) : null,
    el('div', { className: 'hlava' },
      el('div', {}, el('h1', { textContent: nadpis }), podnadpis ? el('div', { className: 'datum', textContent: podnadpis }) : null),
      zpet ? null : el('button', { className: 'kulate', type: 'button', 'aria-label': t('nastaveni'), html: IK.kolo, onclick: otevriNastaveni })));
}

function vykresli() {
  const m = $('obsah'); m.replaceChildren();
  document.querySelectorAll('.lista [data-pohled]').forEach(b => b.toggleAttribute('aria-current', b.dataset.pohled === POHLED.split(':')[0]));
  document.querySelectorAll('.lista [aria-current]').forEach(b => b.setAttribute('aria-current', 'page'));
  try {
    if (POHLED === 'prehled') vykresliPrehled(m);
    else if (POHLED === 'vse') vykresliSeznam(m, null);
    else if (POHLED.startsWith('kat:')) vykresliSeznam(m, POHLED.slice(4));
  } catch (e) { console.error(e); m.append(kartaChyby(e)); }
}
// místo prázdné obrazovky ukázat, co se stalo
function kartaChyby(e) {
  const kde = (String((e && e.stack) || '').match(/app\.js[^:]*:\d+:\d+/) || [''])[0];
  return el('div', { className: 'karta', role: 'alert' },
    el('h2', { textContent: t('nezobrazeno') }),
    el('p', { className: 'napoveda', textContent: String((e && e.message) || e) + ' ' + kde }),
    el('button', { className: 'btn btn-hlavni', type: 'button', textContent: t('nacistZnovu'), onclick: () => location.reload() }));
}

function vykresliPrehled(m) {
  const d = new Date();
  m.append(hlavicka(t('prehled'), dnesNadpis(d)));
  const vse = STAV.polozky.slice().sort(poradi);
  const rada = vse.filter(naRade).sort((a, b) => {
    const r = x => ({ po: 0, pocasi: 1, brzy: 2 })[stavPolozky(x).druh];
    return r(a) - r(b) || poradi(a, b);
  });

  // nastavení, které chybí
  const svozTed = kartaSvozTed(), svoz = kartaSvoz();
  if (svozTed) m.append(svozTed);
  if (!vse.length && !svoz) {
    m.append(el('div', { className: 'karta hero klid' },
      el('h2', { textContent: t('zacni') }),
      el('p', { textContent: t('zacniP') }),
      el('button', { className: 'btn btn-hlavni', type: 'button', textContent: t('prvniVec'), onclick: otevriPridat })));
  } else if (rada.length) {
    const p = rada[0], s = stavPolozky(p);
    m.append(el('div', { className: 'karta hero' + (s.druh === 'po' ? ' po' : '') },
      el('h2', { textContent: p.typ === 'pocasi' ? p.nazev + '.' : t('heroText', p.nazev, s.text) }),
      el('div', { className: 'kde', textContent: KAT[p.kategorie].nazev }),
      el('p', { textContent: p.typ === 'pocasi' ? p.poznamka : (p.poznamka || t(p.typ === 'termin' ? 'platnostKonci' : 'naplanovano', hezke(p.datum))) }),
      el('button', { className: 'btn btn-hlavni', type: 'button', textContent: t('hotovo'), onclick: () => otevriHotovo(p) })));
  } else if (!svozTed) {
    const dalsi = vse.find(p => p.datum);
    m.append(el('div', { className: 'karta hero klid' },
      el('h2', { textContent: t('vKlidu') }),
      el('p', { textContent: dalsi ? t('nejblizsi', dalsi.nazev, stavPolozky(dalsi).text) : t('nicSeNeblizi') })));
  }

  if (rada.length > 1) {
    m.append(el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis', textContent: t('naRade') }), rada.slice(1).map(radekPolozky)));
  }

  if (svoz) m.append(svoz);
  if (!STAV.pushPocet || !STAV.poloha) m.append(bannerNastaveni());

  // kategorie
  const kat = el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis', textContent: t('oblasti') }));
  Object.keys(KAT).filter(k => vse.some(p => p.kategorie === k)).forEach(k => {
    const pol = vse.filter(p => p.kategorie === k);
    const blizko = pol.filter(p => p.datum).sort(poradi)[0];
    const cervena = pol.filter(p => stavPolozky(p).druh === 'po').length;
    const popis = !pol.length ? t('zatimNic') : cervena ? t('katPo', cervena, pol.length)
      : t('katVeci', pol.length) + (blizko ? t('katNejbl', blizko.nazev, stavPolozky(blizko).text) : '');
    kat.append(el('button', { className: 'radek', type: 'button', onclick: () => prepni('kat:' + k) },
      el('span', { className: 'ikona ' + k, html: IK[k] }),
      el('span', { className: 'radek-text' }, el('b', { textContent: KAT[k].nazev }), el('small', { textContent: popis, style: cervena ? 'color:var(--po);font-weight:600' : '' })),
      el('span', { className: 'sipka', html: IK.sipka })));
  });
  kat.append(el('button', { className: 'radek', type: 'button', onclick: () => otevriPridat() },
    el('span', { className: 'ikona', html: IK.plus.replace('width="28" height="28"', 'width="22" height="22"') }),
    el('span', { className: 'radek-text' }, el('b', { textContent: t('pridatOblast') }), el('small', { textContent: t('pridatOblastP') })),
    el('span', { className: 'sipka', html: IK.sipka })));
  m.append(kat);

  // počasí
  const poc = el('div', { className: 'karta skryte', id: 'pocasiKarta' },
    el('div', { className: 'karta-nadpis' }, el('span', { html: IK.mrak }), t('pocasi')), el('div', { className: 'pocasi', id: 'pocasi' }));
  m.append(poc);
  nactiPocasi();
}

function bannerNastaveni() {
  const chybi = [];
  if (!STAV.pushPocet) chybi.push(t('chybiNotif'));
  if (!STAV.poloha) chybi.push(t('chybiPoloha'));
  return el('div', { className: 'karta banner' },
    el('span', { className: 'ikona', html: IK.zvonek }),
    el('div', { style: 'flex:1' },
      el('b', { textContent: t('dokonci') }),
      el('p', { textContent: t('chybi', chybi) }),
      el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('nastavit'), onclick: otevriNastaveni })));
}

function vykresliSeznam(m, kat) {
  m.append(hlavicka(kat ? KAT[kat].nazev : t('vse'), null, true));
  const pol = STAV.polozky.filter(p => !kat || p.kategorie === kat).sort(poradi);
  const k = el('div', { className: 'karta' });
  if (!pol.length) k.append(el('p', { className: 'prazdne', textContent: t('nicTuNeni') }));
  pol.forEach(p => k.append(radekPolozky(p)));
  m.append(k);
  m.append(el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('pridat'), onclick: () => otevriPridat(kat) }));
}

/* ---------- počasí ---------- */
const WMO = c => c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌦️' : c <= 86 ? '🌨️' : '⛈️';
async function nactiPocasi() {
  if (!STAV.poloha) return;
  try {
    const { lat, lon } = STAV.poloha;
    const j = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=Europe%2FPrague&forecast_days=7`).then(r => r.json());
    const box = $('pocasi'); if (!box) return;
    box.replaceChildren(...j.daily.time.map((d, i) => el('div', {},
      el('b', { textContent: i === 0 ? t('stDnes') : denKratce(naD(d)) }),
      el('div', { className: 'ik', textContent: WMO(j.daily.weathercode[i]), 'aria-hidden': 'true' }),
      el('div', { className: 't' }, el('strong', { textContent: Math.round(j.daily.temperature_2m_max[i]) + '°' }), el('br'), Math.round(j.daily.temperature_2m_min[i]) + '°'))));
    $('pocasiKarta').classList.remove('skryte');
  } catch (e) { /* bez počasí */ }
}

/* ---------- panely ---------- */
function panel(nadpis, ...obsah) {
  zavriPanel();
  const poz = el('div', { className: 'panel-pozadi', onclick: zavriPanel });
  const p = el('div', { className: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': nadpis },
    el('button', { className: 'panel-zavrit', type: 'button', 'aria-label': t('zavrit'), html: IK.zavrit, onclick: zavriPanel }),
    el('div', { className: 'panel-uchyt' }), el('h2', { textContent: nadpis }), ...obsah);
  document.body.append(poz, p);
  document.body.style.overflow = 'hidden';
  return p;
}
function zavriPanel() { document.querySelectorAll('.panel, .panel-pozadi').forEach(x => x.remove()); document.body.style.overflow = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') zavriPanel(); });

function otevriPridat(kat) {
  if (kat && SABLONY[kat]) return otevriSablony(kat);
  const karta = el('div', { className: 'karta' });
  Object.keys(SABLONY).forEach(k => {
    const pocet = STAV.polozky.filter(p => p.kategorie === k).length;
    karta.append(el('button', { className: 'radek', type: 'button', onclick: () => otevriSablony(k) },
      el('span', { className: 'ikona ' + k, html: IK[k] }),
      el('span', { className: 'radek-text' }, el('b', { textContent: KAT[k].nazev }), el('small', { textContent: KAT[k].popis })),
      pocet ? el('span', { className: 'stitek', textContent: pocet + '' }) : null,
      el('span', { className: 'sipka', html: IK.sipka })));
  });
  if (umiSvoz()) karta.prepend(el('button', { className: 'radek', type: 'button', onclick: otevriSvoz },
    el('span', { className: 'ikona dum', html: POPELNICE }),
    el('span', { className: 'radek-text' }, el('b', { textContent: t('svozTitul') }), el('small', { textContent: t('svozPopis') })),
    dnySvozu().length ? el('span', { className: 'stitek', textContent: t('hlidam') }) : null,
    el('span', { className: 'sipka', html: IK.sipka })));
  panel(t('coHlidat'), karta,
    el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('vlastni'), onclick: () => otevriFormular({ kategorie: 'jine', typ: 'termin', opakovani: '', predem: 7, nazev: '' }) }));
}

function otevriSablony(k) {
  const karta = el('div', { className: 'karta' });
  SABLONY[k].forEach(s0 => {
    const s = sablonaJ(s0), nazvy = nazvySablony(s0);
    const uz = !s.doplnit && STAV.polozky.some(p => nazvy.includes(p.nazev));
    karta.append(el('button', { className: 'radek', type: 'button', onclick: () => otevriFormular(Object.assign({ kategorie: k, zpet: k }, s)) },
      el('span', { className: 'ikona ' + k, html: IK[k] }),
      el('span', { className: 'radek-text' }, el('b', { textContent: s.nazev.replace(/ – $/, '') }),
        el('small', { textContent: s.typ === 'pocasi' ? t(podleData(s) ? 'podleData' : 'podlePocasi') : (OPAKOVANI().find(o => o[0] === s.opakovani) || OPAKOVANI()[0])[1] })),
      uz ? el('span', { className: 'stitek', textContent: t('hlidam') }) : null,
      el('span', { className: 'sipka', html: IK.sipka })));
  });
  const p = panel(KAT[k].nazev, karta,
    el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('vlastniOblast'), onclick: () => otevriFormular({ kategorie: k, zpet: k, typ: 'termin', opakovani: '', predem: 7, nazev: '' }) }));
  p.insertBefore(el('button', { className: 'zpet', type: 'button', onclick: () => otevriPridat() }, el('span', { html: IK.zpet }), t('oblastiZpet')), p.children[1]);
}

function moznosti(sel, pole, hodnota) {
  pole.forEach(([v, t]) => sel.append(el('option', { value: v, textContent: t })));
  sel.value = String(hodnota);           // výběr až po vložení všech možností (spolehlivé i v Safari)
  if (sel.selectedIndex < 0) sel.selectedIndex = 0;
  return sel;
}
// šablona, ze které položka vznikla (podle oblasti a názvu)
function najdiSablonu(kat, nazev) {
  return (SABLONY[kat] || []).find(s => nazvySablony(s).some(n => s.doplnit ? (nazev || '').startsWith(n) || n.replace(/ – $/, '') === nazev : n === nazev)) || null;
}

function otevriFormular(v) {
  const upravuji = !!v.id;
  const typ = v.typ;
  // u šablony jsou oblast a druh dané, ve formuláři se nezobrazují
  const sablona = !!najdiSablonu(v.kategorie, v.nazev) && (typ === 'termin' || typ === 'interval' || typ === 'pocasi');
  const fNazev = el('input', { id: 'fNazev', value: v.nazev || '', maxLength: 60, placeholder: t('napr') });
  const fKat = moznosti(el('select', { id: 'fKat' }), Object.entries(KAT).map(([k, x]) => [k, x.nazev]), v.kategorie);
  const fDatum = el('input', { id: 'fDatum', type: 'date' });
  const fOpak = moznosti(el('select', { id: 'fOpak' }), OPAKOVANI(), v.opakovani || '');
  const fPredem = moznosti(el('select', { id: 'fPredem' }), PREDEM.filter(d => !podleData(v) || d <= 30).map(d => [d, d === 0 ? t('predem0') : t('predemN', d)]), v.predem ?? 7);
  const fTyp = moznosti(el('select', { id: 'fTyp' }), [['termin', t('typTermin')], ['interval', t('typInterval')]], typ === 'pocasi' ? 'termin' : typ);
  const fPozn = el('input', { id: 'fPozn', value: v.poznamka ?? v.pozn ?? '', maxLength: 300, placeholder: t('nepovinne') });
  const chyba = el('div', { className: 'chyba', role: 'alert' });
  const lblDatum = el('label', { htmlFor: 'fDatum' });
  const napDatum = el('p', { className: 'napoveda' });

  // datum: u úpravy aktuální, u intervalu se ptáme, kdy naposledy
  if (upravuji && v.datum) fDatum.value = v.datum;
  if (!upravuji && /^-\d\d-\d\d$/.test(v.datum || '')) {
    const r = new Date().getFullYear(); let d = r + v.datum; if (d < dnesISO()) d = (r + 1) + v.datum; fDatum.value = d;
  }
  if (v.doplnit) setTimeout(() => { fNazev.focus(); fNazev.setSelectionRange(fNazev.value.length, fNazev.value.length); }, 350);
  function popisky() {
    const ty = fTyp.value;
    if (ty === 'interval' && !upravuji) { lblDatum.textContent = t('kdyNaposledy'); napDatum.textContent = t('dopocitam'); if (!fDatum.value) fDatum.value = dnesISO(); }
    else if (ty === 'interval') { lblDatum.textContent = t('dalsiTermin'); napDatum.textContent = ''; }
    else { lblDatum.textContent = t('platiDo'); napDatum.textContent = t('platiDoNap'); }
  }
  fTyp.onchange = popisky; popisky();

  const pocasi = typ === 'pocasi';
  const ulozit = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: upravuji ? t('ulozitZmeny') : t('zacitHlidat') });
  ulozit.onclick = async () => {
    chyba.textContent = '';
    const nazev = fNazev.value.trim();
    if (nazev.length < 2) { chyba.textContent = t('napisCo'); fNazev.focus(); return; }
    let datum = '';
    if (!pocasi) {
      if (!fDatum.value) { chyba.textContent = t('vyplnDatum'); fDatum.focus(); return; }
      datum = fTyp.value === 'interval' && !upravuji ? posun(fDatum.value, fOpak.value) : fDatum.value;
      if (fTyp.value === 'interval' && !fOpak.value) { chyba.textContent = t('jakCasto'); return; }
    }
    ulozit.disabled = true;
    try {
      await api('ulozit', { polozka: { id: v.id, kategorie: sablona ? v.kategorie : fKat.value, nazev, typ: pocasi ? 'pocasi' : fTyp.value, datum,
        opakovani: pocasi ? '' : fOpak.value, predem: pocasi && !podleData(v) ? 0 : fPredem.value, pravidlo: v.pravidlo, poznamka: fPozn.value } });
      zavriPanel(); toast(upravuji ? t('ulozeno') : t('hlidamX', nazev)); await nacti();
      if (!STAV.pushPocet) setTimeout(otevriNastaveni, 600);
      else if (!upravuji && v.zpet && SABLONY[v.zpet]) otevriSablony(v.zpet);   // zůstat v seznamu oblasti
    } catch (e) { chyba.textContent = e.message; ulozit.disabled = false; }
  };

  const pole = [el('label', { htmlFor: 'fNazev', textContent: t('lCo') }), fNazev];
  if (!sablona) pole.push(el('label', { htmlFor: 'fKat', textContent: t('lOblast') }), fKat);
  if (pocasi) {
    pole.push(el('p', { className: 'napoveda', style: 'margin-top:14px', textContent: (v.pozn || v.poznamka || '') + (podleData(v) ? '' : ' ' + t('pocasiPopis')) }));
    if (podleData(v)) pole.push(el('label', { htmlFor: 'fPredem', textContent: t('lPredem') }), fPredem,
      el('p', { className: 'napoveda', textContent: t('kazdyDen') }));
  } else {
    if (!sablona) pole.push(el('label', { htmlFor: 'fTyp', textContent: t('lDruh') }), fTyp);
    pole.push(lblDatum, fDatum, napDatum);
    // u šablony „platí do“ (doklady, pojistky…) stačí datum a kdy připomínat; opakování zůstává ze šablony
    if (!sablona || fTyp.value === 'interval') pole.push(el('label', { htmlFor: 'fOpak', textContent: t('lOpak') }), fOpak);
    pole.push(el('label', { htmlFor: 'fPredem', textContent: t('lPredem') }), fPredem,
      el('p', { className: 'napoveda', textContent: t('kazdyDen') }));
    if (!sablona) pole.push(el('label', { htmlFor: 'fPozn', textContent: t('lPozn') }), fPozn);
  }
  panel(upravuji ? t('upravit') : (v.nazev || t('novaPrip')), el('div', { className: 'karta' }, ...pole), chyba, ulozit);
}

function otevriDetail(p) {
  const s = stavPolozky(p);
  const info = el('div', { className: 'karta' },
    el('div', { className: 'karta-nadpis', textContent: KAT[p.kategorie].nazev.toUpperCase() }),
    el('p', { style: 'margin:10px 0 0;font-size:19px;font-weight:600', textContent: p.typ === 'pocasi' ? (p.datum ? t('jeCas') : hlida(p)) : t(p.typ === 'termin' ? 'platiDoD' : 'dalsiTerminD', hezke(p.datum)) }),
    p.typ !== 'pocasi' ? el('p', { className: 'napoveda', style: 'font-size:16px', textContent: s.text.charAt(0).toUpperCase() + s.text.slice(1) + (p.opakovani ? ', ' + (OPAKOVANI().find(o => o[0] === p.opakovani) || ['', ''])[1].toLowerCase() : '') }) : null,
    p.poznamka ? el('p', { style: 'margin:12px 0 0;color:var(--text2)', textContent: p.poznamka }) : null,
    p.naposledyHotovo ? el('p', { className: 'napoveda', textContent: t('naposledyHotovo', hezke(p.naposledyHotovo)) }) : null);
  const hot = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: t('hotovo'), onclick: () => otevriHotovo(p) });
  const upr = el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('upravit'), onclick: () => otevriFormular(p) });
  const sm = el('button', { className: 'btn btn-cerveny', type: 'button', textContent: t('smazat') });
  sm.onclick = async () => {
    if (sm.dataset.potvrd !== '1') { sm.dataset.potvrd = '1'; sm.textContent = t('opravduSmazat'); return; }
    sm.disabled = true;
    try { await api('smazat', { id: p.id }); zavriPanel(); toast(t('smazano')); nacti(); } catch (e) { toast(e.message); sm.disabled = false; }
  };
  panel(p.nazev, info, (p.typ !== 'pocasi' || p.datum) ? hot : null, el('div', { className: 'dve-tlacitka' }, upr, sm));
}

function otevriHotovo(p) {
  // počasí a jednorázové: hned; opakované: potvrdit nové datum
  const potvrd = async (novy) => {
    try { await api('hotovo', { id: p.id, novyDatum: novy }); zavriPanel(); toast(t('dobraPrace')); nacti(); }
    catch (e) { toast(e.message); }
  };
  if (p.typ === 'pocasi' || !p.opakovani) return potvrd();
  const navrh = posun(p.typ === 'termin' ? p.datum : dnesISO(), p.opakovani);
  const f = el('input', { type: 'date', id: 'hDatum', value: navrh });
  const b = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: t('potvrdit'), onclick: () => { b.disabled = true; potvrd(f.value || navrh); } });
  panel(t('hotovoX', p.nazev),
    el('div', { className: 'karta' },
      el('label', { htmlFor: 'hDatum', textContent: p.typ === 'termin' ? t('noveDo') : t('pristen') }), f,
      el('p', { className: 'napoveda', textContent: p.typ === 'termin' ? t('doplnil') : t('odDneska') })),
    b);
}

/* ---------- nastavení: notifikace a poloha ---------- */
function otevriNastaveni() {
  const stavPush = el('p', { className: 'napoveda', textContent: STAV.pushPocet ? t('zapnutoNa', STAV.pushPocet) : t('vypnuto') });
  const bPush = el('button', { className: 'btn ' + (STAV.pushPocet ? 'btn-tichy' : 'btn-hlavni'), type: 'button', textContent: STAV.pushPocet ? t('zapnoutI') : t('zapnoutNotif') });
  bPush.onclick = async () => {
    bPush.disabled = true; bPush.textContent = t('zapinam');
    const id = await ziskejPushId();
    if (!id) {
      stavPush.textContent = !pushPodporovan() && jeIOS && !jeNaPlose ? t('iosPlocha') : t('nepovoleno');
      bPush.disabled = false; bPush.textContent = t('znovu'); return;
    }
    try { await api('push', { pushId: id }); toast(t('notifZapnute')); await nacti(); otevriNastaveni(); }
    catch (e) { stavPush.textContent = e.message; bPush.disabled = false; bPush.textContent = t('znovu'); }
  };
  const bTest = el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('zkusebni'), onclick: async () => { try { await api('test'); toast(t('odeslano')); } catch (e) { toast(e.message); } } });

  const stavPol = el('p', { className: 'napoveda', textContent: STAV.poloha ? t('nastaveno') : t('polohaProc') });
  const bPol = el('button', { className: 'btn ' + (STAV.poloha ? 'btn-tichy' : 'btn-hlavni'), type: 'button', textContent: STAV.poloha ? t('aktualizovat') : t('pouzitPolohu') });
  bPol.onclick = () => {
    if (!navigator.geolocation) { stavPol.textContent = t('polohaNeumi'); return; }
    bPol.disabled = true;
    navigator.geolocation.getCurrentPosition(async pos => {
      try { await api('poloha', { lat: pos.coords.latitude, lon: pos.coords.longitude }); toast(t('polohaUlozena')); await nacti(); otevriNastaveni(); }
      catch (e) { stavPol.textContent = e.message; bPol.disabled = false; }
    }, () => { stavPol.textContent = t('polohaChyba'); bPol.disabled = false; }, { timeout: 15000, maximumAge: 600000 });
  };

  panel(t('nastaveni'),
    el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, t('notifikace')),
      el('p', { style: 'margin:12px 0 4px', textContent: t('notifPopis') }), stavPush, el('div', { style: 'margin-top:12px' }, bPush),
      STAV.pushPocet ? el('div', { style: 'margin-top:10px' }, bTest) : null),
    el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, t('poloha')), stavPol, el('div', { style: 'margin-top:12px' }, bPol)),
    STAV.ucet && STAV.ucet.admin ? kartaPozvanek() : null,
    el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, t('ucet')),
      el('p', { style: 'margin:12px 0 0', textContent: (STAV.ucet && STAV.ucet.email) || ulozeno('email', '') }),
      el('div', { style: 'margin-top:12px' }, el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('zmenitHeslo'), onclick: otevriZmenuHesla })),
      STAV.ucet && !STAV.ucet.admin ? el('div', { style: 'margin-top:10px' }, el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('smazatUcet'), onclick: otevriSmazaniUctu })) : null),
    el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, t('jazyk')),
      el('p', { className: 'napoveda', style: 'margin:12px 2px 0', textContent: t('jazykPopis') }), volbaJazyka(async j => { await nacti().catch(() => {}); otevriNastaveni(); })),
    el('button', { className: 'btn btn-cerveny', type: 'button', textContent: t('odhlasit'), onclick: () => { zavriPanel(); odhlasit(''); } }));
}

/* pozvánky (jen správce): kód, sdílení, nový kód, vypnutí registrace */
function kartaPozvanek() {
  const u = STAV.ucet;
  const odkaz = location.origin + BASE + '?pozvanka=' + encodeURIComponent(u.pozvanka || '');
  const text = t('pozvText', odkaz);
  const zmen = async data => { try { const r = await api('pozvanka', data); Object.assign(STAV.ucet, r); otevriNastaveni(); } catch (e) { toast(e.message); } };
  const bSdilet = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: t('poslatPozv'), onclick: async () => {
    if (navigator.share) { try { await navigator.share({ title: t('appka'), text }); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(text); toast(t('pozvZkop')); } catch (e) { toast(odkaz); }
  } });
  const k = el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, t('pozvanky')));
  if (u.pozvanka) {
    k.append(el('p', { style: 'margin:12px 0 4px' }, t('kod'), el('b', { textContent: u.pozvanka, style: 'letter-spacing:2px' })),
      el('p', { className: 'napoveda', textContent: t('pozvInfo', u.pocetUctu, u.maxUctu) }),
      el('div', { style: 'margin-top:12px' }, bSdilet),
      el('div', { className: 'dve-tlacitka', style: 'margin-top:10px' },
        el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('novyKod'), onclick: () => zmen({ nova: true }) }),
        el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('vypnoutReg'), onclick: () => zmen({ vypnout: true }) })));
  } else {
    k.append(el('p', { className: 'napoveda', textContent: t('regVypnuta', u.pocetUctu, u.maxUctu) }),
      el('div', { style: 'margin-top:12px' }, el('button', { className: 'btn btn-tichy', type: 'button', textContent: t('zapnoutReg'), onclick: () => zmen({ nova: true }) })));
  }
  return k;
}

function otevriSmazaniUctu() {
  const ch = el('div', { className: 'chyba', role: 'alert' });
  const b = el('button', { className: 'btn btn-cerveny', type: 'submit', textContent: t('smazatVse'), style: 'margin-top:16px' });
  const f = el('form', { noValidate: true },
    el('p', { textContent: t('smazuUcet') }),
    ...poleHesla('sHeslo', t('hesloPotvrzeni'), 'current-password'), b, ch);
  f.onsubmit = async e => {
    e.preventDefault(); b.disabled = true;
    try { await api('smazatUcet', { heslo: $('sHeslo').value }); zavriPanel(); odhlasit(t('ucetSmazan'), true); }
    catch (x) { ch.textContent = x.message; b.disabled = false; }
  };
  panel(t('smazatUcet'), f);
}

/* ---------- OneSignal ---------- */
let OS = null;
const jeIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const jeNaPlose = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
(function () {
  if (!N.ONESIGNAL_APP_ID || /^VLOZ/.test(N.ONESIGNAL_APP_ID)) return;
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async O => {
    try { await O.init({ appId: N.ONESIGNAL_APP_ID, safari_web_id: N.SAFARI_WEB_ID, serviceWorkerPath: BASE.slice(1) + 'OneSignalSDKWorker.js', serviceWorkerParam: { scope: BASE } }); OS = O; }
    catch (e) { console.error(e); }
  });
  document.head.append(el('script', { src: 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js', defer: true }));
})();
function pushPodporovan() { try { return !!(OS && OS.Notifications.isPushSupported()); } catch (e) { return false; } }
async function ziskejPushId() {
  if (!pushPodporovan()) return '';
  try {
    if (!OS.Notifications.permission) await OS.Notifications.requestPermission();
    if (!OS.Notifications.permission) return '';
    if (!OS.User.PushSubscription.optedIn) await OS.User.PushSubscription.optIn();
    for (let i = 0; i < 25; i++) { const id = OS.User.PushSubscription.id; if (id && OS.User.PushSubscription.optedIn) return id; await new Promise(r => setTimeout(r, 400)); }
  } catch (e) { console.error(e); }
  return '';
}

/* ---------- přihlášení a start ---------- */
function prepni(p) { POHLED = p; vykresli(); window.scrollTo(0, 0); }
function ukazAppku() {
  $('login').classList.add('skryte'); $('app').classList.remove('skryte'); document.querySelector('.lista').classList.remove('skryte');
}
function odhlasit(chyba, uzNaServeru) {
  if (TOKEN && !uzNaServeru) {          // server zapomene token a přestane posílat notifikace na tenhle telefon
    let pushId = ''; try { pushId = (OS && OS.User.PushSubscription.id) || ''; } catch (e) {}
    fetch(N.API_URL, { method: 'POST', body: JSON.stringify({ akce: 'odhlasit', token: TOKEN, pushId }) }).catch(() => {});
  }
  TOKEN = ''; uloz('token', ''); uloz('stav-cache', null);
  zavriPanel();
  $('app').classList.add('skryte'); $('login').classList.remove('skryte'); document.querySelector('.lista').classList.add('skryte');
  startLogin().then(() => { $('lChyba').textContent = chyba || ''; });
}
async function prihlasen(r) {           // odpověď serveru po přihlášení / registraci / obnově hesla
  TOKEN = r.token; uloz('token', r.token); uloz('email', r.email); POZVANKA_URL = '';
  await nacti();
  ukazAppku();
  otevriSvozZOdkazu();
}
function otevriSvozZOdkazu() {         // odkaz ?svoz=… s termíny ze soupisu
  if (!SVOZ_URL || !umiSvoz()) return;
  const kod = SVOZ_URL; SVOZ_URL = '';
  otevriSoupis(kod);
}

/* přihlašovací obrazovka: přihlášení / registrace / zapomenuté heslo */
const MIN_HESLO = 6;
let REGISTRACE = false;
let LOGIN_REZIM = 'prihlaseni';
function poleHesla(id, popisek, auto) {
  return [el('label', { htmlFor: id, textContent: popisek }),
    el('input', { id, type: 'password', autocomplete: auto, autocapitalize: 'off', required: true })];
}
function poleEmailu(hodnota) {
  return [el('label', { htmlFor: 'lEmail', textContent: t('email') }),
    el('input', { id: 'lEmail', type: 'email', autocomplete: 'username', autocapitalize: 'off', inputMode: 'email', value: hodnota || '' })];
}
function kontrolaNovych(a, b) {
  if (a.length < MIN_HESLO) return t('hesloMin', MIN_HESLO);
  if (a !== b) return t('neshoda');
  return '';
}
function verejne(akce, data) {   // volání bez přihlášení
  return fetch(N.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ akce, jazyk: JAZYK }, data || {})) })
    .then(r => r.json()).then(j => { if (!j.ok) throw new Error(j.chyba || t('chybaServeru')); return j.data; });
}
function loginRezim(rezim) {
  LOGIN_REZIM = rezim;
  const f = $('lForm'); f.replaceChildren(); $('lChyba').textContent = '';
  const tlacitko = t => el('button', { className: 'btn btn-hlavni', type: 'submit', textContent: t, style: 'margin-top:16px' });
  const odkaz = (t, fn) => el('button', { className: 'btn btn-tichy', type: 'button', textContent: t, style: 'margin-top:10px', onclick: fn });
  const chyba = t => { $('lChyba').textContent = t; };
  const email = () => ($('lEmail') ? $('lEmail').value.trim() : '') || ulozeno('email', '');
  const zamkni = async (fn) => {       // zabrání dvojitému odeslání
    const b = f.querySelector('button[type=submit]'); if (b) b.disabled = true; chyba('');
    try { await fn(); } catch (x) { chyba(x.message); }
    if (b) b.disabled = false;
  };

  if (rezim === 'registrace') {
    $('lPopis').textContent = t('regPopis');
    const info = el('p', { className: 'napoveda' });
    const krok2 = el('div', { className: 'skryte' },
      el('label', { htmlFor: 'lKod', textContent: t('kodEmail') }),
      el('input', { id: 'lKod', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, pattern: '[0-9]*' }),
      ...poleHesla('lNove', t('heslo'), 'new-password'), ...poleHesla('lNove2', t('hesloZnovu'), 'new-password'),
      el('p', { className: 'napoveda', textContent: t('aspon', MIN_HESLO) }));
    const bOdeslat = tlacitko(t('poslatOver'));
    f.append(el('label', { htmlFor: 'lPozv', textContent: t('pozvKod') }),
      el('input', { id: 'lPozv', autocapitalize: 'characters', autocomplete: 'off', value: POZVANKA_URL || '' }),
      ...poleEmailu(''), info, krok2, bOdeslat,
      el('p', { className: 'napoveda', style: 'margin-top:14px', textContent: t('ukladaSe') }),
      odkaz(t('mamUcet'), () => loginRezim('prihlaseni')));
    let poslano = false;
    f.onsubmit = e => {
      e.preventDefault();
      const pozvanka = $('lPozv').value.trim(), em = $('lEmail').value.trim();
      if (!poslano) return zamkni(async () => {
        if (!pozvanka) throw new Error(t('vyplnPozv'));
        if (!/^\S+@\S+\.\S+$/.test(em)) throw new Error(t('platnyEmail'));
        const r = await verejne('registraceKod', { email: em, pozvanka });
        poslano = true; krok2.classList.remove('skryte'); bOdeslat.textContent = t('zalozit');
        info.textContent = t('kodOdesel', r.email); $('lKod').focus();
      });
      zamkni(async () => {
        const kod = $('lKod').value.trim(); if (!/^\d{6}$/.test(kod)) throw new Error(t('zadejKod'));
        const a = $('lNove').value, c = kontrolaNovych(a, $('lNove2').value); if (c) throw new Error(c);
        await prihlasen(await verejne('registrovat', { email: em, pozvanka, kod, heslo: a }));
        toast(t('zalozeno'));
        setTimeout(otevriNastaveni, 600);
      });
    };
  } else if (rezim === 'kod') {
    $('lPopis').textContent = t('kodPopis');
    const info = el('p', { className: 'napoveda' });
    const bPoslat = odkaz(t('poslatKod'), async () => {
      chyba(''); bPoslat.disabled = true;
      try { const r = await verejne('zapomenute', { email: email() }); info.textContent = t('kodOdesel', r.email); $('lKod').focus(); }
      catch (x) { chyba(x.message); bPoslat.disabled = false; return; }
      setTimeout(() => { bPoslat.disabled = false; bPoslat.textContent = t('poslatZnovu'); }, 60000);
    });
    f.append(...poleEmailu(ulozeno('email', '')), bPoslat, info,
      el('label', { htmlFor: 'lKod', textContent: t('kodEmail') }),
      el('input', { id: 'lKod', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, pattern: '[0-9]*' }),
      ...poleHesla('lNove', t('noveHeslo'), 'new-password'), ...poleHesla('lNove2', t('noveHesloZnovu'), 'new-password'),
      tlacitko(t('ulozitHeslo')), odkaz(t('zpetPrihl'), () => loginRezim('prihlaseni')));
    f.onsubmit = e => {
      e.preventDefault();
      zamkni(async () => {
        const kod = $('lKod').value.trim(); if (!/^\d{6}$/.test(kod)) throw new Error(t('zadejKod'));
        const a = $('lNove').value, c = kontrolaNovych(a, $('lNove2').value); if (c) throw new Error(c);
        await prihlasen(await verejne('obnovit', { email: email(), kod, noveHeslo: a }));
        toast(t('hesloZmeneno'));
      });
    };
  } else {
    $('lPopis').textContent = t('loginPopis');
    f.append(...poleEmailu(ulozeno('email', '')), ...poleHesla('lHeslo', t('heslo'), 'current-password'), tlacitko(t('prihlasit')),
      odkaz(t('zapomnel'), () => loginRezim('kod')));
    if (REGISTRACE) pridejOdkazRegistrace();
    f.onsubmit = e => {
      e.preventDefault();
      zamkni(async () => { await prihlasen(await verejne('prihlasit', { email: email(), heslo: $('lHeslo').value })); });
    };
  }
  const prvni = [...f.querySelectorAll('input')].find(i => !i.value); if (prvni) setTimeout(() => prvni.focus(), 50);
}
function pridejOdkazRegistrace() {
  if ($('lReg')) return;
  $('lForm').append(el('button', { id: 'lReg', className: 'btn btn-tichy', type: 'button', textContent: t('novyUcet'), style: 'margin-top:10px', onclick: () => loginRezim('registrace') }));
}
async function startLogin() {
  loginRezim(POZVANKA_URL ? 'registrace' : 'prihlaseni');
  try {
    const i = await verejne('info'); REGISTRACE = !!i.registrace;
    if (REGISTRACE && $('lHeslo')) pridejOdkazRegistrace();
  } catch (e) { /* offline – zůstane přihlášení */ }
}

function otevriZmenuHesla() {
  const ch = el('div', { className: 'chyba', role: 'alert' });
  const b = el('button', { className: 'btn btn-hlavni', type: 'submit', textContent: t('zmenitHeslo'), style: 'margin-top:16px' });
  const f = el('form', { noValidate: true },
    ...poleHesla('zStare', t('soucasne'), 'current-password'),
    ...poleHesla('zNove', t('noveHeslo'), 'new-password'), ...poleHesla('zNove2', t('noveHesloZnovu'), 'new-password'),
    el('p', { className: 'napoveda', textContent: t('asponJinde', MIN_HESLO) }), b, ch);
  f.onsubmit = async e => {
    e.preventDefault();
    const a = $('zNove').value, c = kontrolaNovych(a, $('zNove2').value); if (c) { ch.textContent = c; return; }
    b.disabled = true;
    try { await api('zmenHeslo', { heslo: $('zStare').value, noveHeslo: a }); zavriPanel(); toast(t('hesloZmeneno')); }
    catch (x) { ch.textContent = x.message; b.disabled = false; }
  };
  panel(t('zmenitHeslo'), f);
}
/* ---------- jazyk ---------- */
function volbaJazyka(poZmene) {
  return el('div', { className: 'jazyky', role: 'group', 'aria-label': 'Jazyk / Language / Мова' },
    JAZYKY.map(([j, n]) => el('button', { type: 'button', textContent: n, lang: j, 'aria-pressed': String(j === JAZYK),
      onclick: () => { if (j !== JAZYK) { nastavJazyk(j); if (poZmene) poZmene(j); } } })));
}
function nastavJazyk(j) {
  JAZYK = j; uloz('jazyk', j); prelozStatiku();
  if (!$('app').classList.contains('skryte')) vykresli();
}
function prelozStatiku() {       // texty z index.html
  document.documentElement.lang = JAZYK;
  document.title = t('titulek');
  $('lNadpis').textContent = t('appka');
  document.querySelector('.lista').setAttribute('aria-label', t('navigace'));
  document.querySelector('.lista [data-pohled=prehled]').setAttribute('aria-label', t('prehled'));
  document.querySelector('.lista [data-pohled=vse]').setAttribute('aria-label', t('vse'));
  $('bPlus').setAttribute('aria-label', t('pridat'));
  $('lJazyk').replaceChildren(volbaJazyka(() => {     // přihlašovací obrazovka: přeložit a nechat vyplněné hodnoty
    const h = {}; $('lForm').querySelectorAll('input[id]').forEach(i => { h[i.id] = i.value; });
    loginRezim(LOGIN_REZIM);
    Object.entries(h).forEach(([id, v]) => { if ($(id)) $(id).value = v; });
    if (REGISTRACE && $('lHeslo')) pridejOdkazRegistrace();
  }));
}
prelozStatiku();

document.querySelectorAll('.lista [data-pohled]').forEach(b => b.onclick = () => prepni(b.dataset.pohled));
$('bPlus').onclick = () => otevriPridat(POHLED.startsWith('kat:') ? POHLED.slice(4) : null);
document.addEventListener('visibilitychange', () => { if (!document.hidden && TOKEN) nacti().catch(() => {}); });

let POZVANKA_URL = new URLSearchParams(location.search).get('pozvanka');
let SVOZ_URL = new URLSearchParams(location.search).get('svoz');
if (POZVANKA_URL || SVOZ_URL) history.replaceState(null, '', location.pathname);
if (TOKEN) {
  let c = ulozeno('stav-cache', null);
  if (!platnyStav(c)) c = null;          // vadná uložená data zahodit a načíst znovu ze serveru
  if (c) { STAV = c; ukazAppku(); vykresli(); }
  loginRezim('prihlaseni');
  nacti().then(() => { ukazAppku(); otevriSvozZOdkazu(); }).catch(e => { if (TOKEN && !c) $('lChyba').textContent = e.message; });
} else startLogin();
