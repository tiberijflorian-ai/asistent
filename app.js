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
  zvonek: svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  poloha: svg('<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  mrak: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.6 1.5A3.5 3.5 0 0 0 7 18z"/></svg>'
};

const KAT = {
  auto: { nazev: 'Auto', popis: 'STK, známka, pojištění, pneu' },
  dum: { nazev: 'Dům a zahrada', popis: 'tepelné čerpadlo, spotřebiče, počasí' },
  doklady: { nazev: 'Doklady a doprava', popis: 'Lítačka, občanka, pas, řidičák' },
  penize: { nazev: 'Peníze a úřady', popis: 'daně, poplatky, fixace, předplatné' },
  zdravi: { nazev: 'Zdraví', popis: 'prohlídky, zubař, očkování, brýle' },
  zvirata: { nazev: 'Zvířata', popis: 'očkování, odčervení, klíšťata' },
  lide: { nazev: 'Lidé a výročí', popis: 'narozeniny, výročí, kroužky' },
  digital: { nazev: 'Digitální', popis: 'doména, zálohy, hesla' },
  jine: { nazev: 'Ostatní', popis: 'cokoli vlastního' }
};
const POCASI_POPIS = 'Ozve se samo podle předpovědi počasí pro tvoji polohu.';

/* ---------- šablony ---------- */
const SABLONY = {
  auto: [
    { nazev: 'STK', typ: 'termin', opakovani: '24m', predem: 30, pozn: 'Technická kontrola každé 2 roky (nové auto poprvé po 4 letech).' },
    { nazev: 'Dálniční známka', typ: 'termin', opakovani: '12m', predem: 14 },
    { nazev: 'Povinné ručení', typ: 'termin', opakovani: '12m', predem: 30, pozn: 'Výročí smlouvy – čas porovnat nabídky.' },
    { nazev: 'Havarijní pojištění', typ: 'termin', opakovani: '12m', predem: 30 },
    { nazev: 'Výměna oleje', typ: 'interval', opakovani: '12m', predem: 14 },
    { nazev: 'Lékárnička v autě', typ: 'termin', opakovani: '', predem: 30, pozn: 'Hlídá datum spotřeby obsahu.' },
    { nazev: 'Přezutí na zimní pneu', typ: 'pocasi', pravidlo: 'pneu_zimni', pozn: 'Ozve se, až budou 3 dny průměrně pod 7 °C.' },
    { nazev: 'Přezutí na letní pneu', typ: 'pocasi', pravidlo: 'pneu_letni', pozn: 'Ozve se na jaře, až bude týden nad 7 °C bez mrazů.' },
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
    { nazev: 'Lítačka', typ: 'termin', opakovani: '12m', predem: 7 },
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
const OPAKOVANI = [['', 'Jednorázově'], ['7d', 'Každý týden'], ['30d', 'Každých 30 dní'], ['1m', 'Každý měsíc'], ['3m', 'Každé 3 měsíce'],
  ['6m', 'Každého půl roku'], ['12m', 'Každý rok'], ['24m', 'Každé 2 roky'], ['60m', 'Každých 5 let'], ['120m', 'Každých 10 let']];
const PREDEM = [0, 1, 3, 7, 14, 30, 60, 90];

/* ---------- data a datum ---------- */
const DNY_KR = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];
const DNY = ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'];
const MESICE = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
const dnesISO = () => new Date().toLocaleDateString('sv-SE');
const naD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const rozdil = (a, b) => Math.round((naD(b) - naD(a)) / 864e5);
const hezke = s => { const d = naD(s); return d.getUTCDate() + '. ' + (d.getUTCMonth() + 1) + '. ' + d.getUTCFullYear(); };
function posun(s, op) {
  const m = /^(\d+)([dm])$/.exec(op || ''); if (!m || !s) return s;
  const d = naD(s);
  if (m[2] === 'd') d.setUTCDate(d.getUTCDate() + Number(m[1]));
  else { const den = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + Number(m[1])); d.setUTCDate(Math.min(den, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); }
  return d.toISOString().slice(0, 10);
}
function sklon(n, a, b, c) { return n === 1 ? a : n >= 2 && n <= 4 ? b : c; }

function stavPolozky(p) {
  const dnes = dnesISO();
  if (p.typ === 'pocasi' && !p.datum) return { druh: 'hlida', text: 'Hlídá počasí', stitek: null };
  if (p.typ === 'pocasi') return { druh: 'pocasi', text: p.poznamka || 'Podle počasí je čas', stitek: 'Teď' };
  const z = rozdil(dnes, p.datum);
  let text;
  if (z > 1) text = 'za ' + z + ' ' + sklon(z, 'den', 'dny', 'dní');
  else if (z === 1) text = 'zítra';
  else if (z === 0) text = 'dnes';
  else text = 'po termínu ' + (-z) + ' ' + sklon(-z, 'den', 'dny', 'dní');
  const druh = z < 0 ? 'po' : z <= p.predem ? 'brzy' : 'ok';
  return { druh, z, text, stitek: druh === 'ok' ? null : (z < 0 ? 'Po termínu' : z === 0 ? 'Dnes' : z === 1 ? 'Zítra' : z + ' ' + sklon(z, 'den', 'dny', 'dní')) };
}
const naRade = p => ['po', 'brzy', 'pocasi'].includes(stavPolozky(p).druh);
const poradi = (a, b) => (a.datum || '9999').localeCompare(b.datum || '9999');

/* ---------- API ---------- */
let TOKEN = ulozeno('token', '');
try { localStorage.removeItem('heslo'); } catch (e) {}   // stará verze si pamatovala heslo – pryč s ním
async function api(akce, data) {
  const r = await fetch(N.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ akce, token: TOKEN }, data || {})) });
  const j = await r.json();
  if (!j.ok) { if (j.prihlasit) odhlasit(j.chyba, true); throw new Error(j.chyba || 'Chyba serveru'); }
  return j.data;
}

let STAV = { polozky: [], poloha: null, pushPocet: 0, ucet: {} };
let POHLED = 'prehled';

async function nacti() {
  STAV = await api('stav');
  uloz('stav-cache', STAV);
  vykresli();
}

/* ---------- vykreslení ---------- */
function radekPolozky(p) {
  const s = stavPolozky(p);
  const popis = p.typ === 'pocasi' ? s.text
    : (p.typ === 'interval' ? 'Další ' : 'Do ') + hezke(p.datum) + (s.druh === 'ok' ? '' : '');
  return el('button', { className: 'radek', type: 'button', onclick: () => otevriDetail(p) },
    el('span', { className: 'ikona ' + p.kategorie, html: IK[p.kategorie] || IK.jine }),
    el('span', { className: 'radek-text' }, el('b', { textContent: p.nazev }), el('small', { textContent: popis })),
    s.stitek ? el('span', { className: 'stitek ' + (s.druh === 'po' ? 'po' : s.druh === 'pocasi' ? 'teď' : 'brzy'), textContent: s.stitek }) : null,
    el('span', { className: 'sipka', html: IK.sipka }));
}

function hlavicka(nadpis, podnadpis, zpet) {
  return el('div', {},
    zpet ? el('button', { className: 'zpet', type: 'button', onclick: () => prepni('prehled') }, el('span', { html: IK.zpet }), 'Přehled') : null,
    el('div', { className: 'hlava' },
      el('div', {}, el('h1', { textContent: nadpis }), podnadpis ? el('div', { className: 'datum', textContent: podnadpis }) : null),
      zpet ? null : el('button', { className: 'kulate', type: 'button', 'aria-label': 'Nastavení notifikací', html: IK.zvonek, onclick: otevriNastaveni })));
}

function vykresli() {
  const m = $('obsah'); m.replaceChildren();
  document.querySelectorAll('.lista [data-pohled]').forEach(b => b.toggleAttribute('aria-current', b.dataset.pohled === POHLED.split(':')[0]));
  document.querySelectorAll('.lista [aria-current]').forEach(b => b.setAttribute('aria-current', 'page'));
  if (POHLED === 'prehled') return vykresliPrehled(m);
  if (POHLED === 'vse') return vykresliSeznam(m, null);
  if (POHLED.startsWith('kat:')) return vykresliSeznam(m, POHLED.slice(4));
}

function vykresliPrehled(m) {
  const d = new Date();
  m.append(hlavicka('Přehled', DNY[d.getDay()] + ', ' + d.getDate() + '. ' + MESICE[d.getMonth()]));
  const vse = STAV.polozky.slice().sort(poradi);
  const rada = vse.filter(naRade).sort((a, b) => {
    const r = x => ({ po: 0, pocasi: 1, brzy: 2 })[stavPolozky(x).druh];
    return r(a) - r(b) || poradi(a, b);
  });

  // nastavení, které chybí
  if (!vse.length) {
    m.append(el('div', { className: 'karta hero klid' },
      el('h2', { textContent: 'Začni tím, co máš v hlavě.' }),
      el('p', { textContent: 'STK, Lítačka, daň z nemovitosti, zubař, očkování psa, narozeniny… Vyber si, co potřebuješ. Každý den v 9:00 ti připomenu, co se blíží, dokud to neodškrtneš.' }),
      el('button', { className: 'btn btn-hlavni', type: 'button', textContent: 'Přidat první věc', onclick: otevriPridat })));
  } else if (rada.length) {
    const p = rada[0], s = stavPolozky(p);
    m.append(el('div', { className: 'karta hero' + (s.druh === 'po' ? ' po' : '') },
      el('h2', { textContent: p.typ === 'pocasi' ? p.nazev + '.' : p.nazev + ' ' + s.text + '.' }),
      el('div', { className: 'kde', textContent: KAT[p.kategorie].nazev }),
      el('p', { textContent: p.typ === 'pocasi' ? p.poznamka : (p.poznamka || (p.typ === 'termin' ? 'Platnost končí ' + hezke(p.datum) + '.' : 'Naplánováno na ' + hezke(p.datum) + '.')) }),
      el('button', { className: 'btn btn-hlavni', type: 'button', textContent: 'Hotovo', onclick: () => otevriHotovo(p) })));
  } else {
    const dalsi = vse.find(p => p.datum);
    m.append(el('div', { className: 'karta hero klid' },
      el('h2', { textContent: 'Všechno v klidu.' }),
      el('p', { textContent: dalsi ? 'Nejbližší: ' + dalsi.nazev + ' ' + stavPolozky(dalsi).text + '.' : 'Nic se neblíží.' })));
  }

  if (rada.length > 1) {
    m.append(el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis', textContent: 'NA ŘADĚ' }), rada.slice(1).map(radekPolozky)));
  }

  if (!STAV.pushPocet || !STAV.poloha) m.append(bannerNastaveni());

  // kategorie
  const kat = el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis', textContent: 'OBLASTI' }));
  Object.keys(KAT).filter(k => vse.some(p => p.kategorie === k)).forEach(k => {
    const pol = vse.filter(p => p.kategorie === k);
    const blizko = pol.filter(p => p.datum).sort(poradi)[0];
    const cervena = pol.filter(p => stavPolozky(p).druh === 'po').length;
    const popis = !pol.length ? 'Zatím nic' : cervena ? cervena + ' po termínu, celkem ' + pol.length
      : pol.length + ' ' + sklon(pol.length, 'věc', 'věci', 'věcí') + (blizko ? ', nejbližší ' + blizko.nazev + ' ' + stavPolozky(blizko).text : '');
    kat.append(el('button', { className: 'radek', type: 'button', onclick: () => prepni('kat:' + k) },
      el('span', { className: 'ikona ' + k, html: IK[k] }),
      el('span', { className: 'radek-text' }, el('b', { textContent: KAT[k].nazev }), el('small', { textContent: popis, style: cervena ? 'color:var(--po);font-weight:600' : '' })),
      el('span', { className: 'sipka', html: IK.sipka })));
  });
  kat.append(el('button', { className: 'radek', type: 'button', onclick: () => otevriPridat() },
    el('span', { className: 'ikona', html: IK.plus.replace('width="28" height="28"', 'width="22" height="22"') }),
    el('span', { className: 'radek-text' }, el('b', { textContent: 'Přidat oblast' }), el('small', { textContent: 'Peníze, zdraví, zvířata, výročí…' })),
    el('span', { className: 'sipka', html: IK.sipka })));
  m.append(kat);

  // počasí
  const poc = el('div', { className: 'karta skryte', id: 'pocasiKarta' },
    el('div', { className: 'karta-nadpis' }, el('span', { html: IK.mrak }), 'POČASÍ'), el('div', { className: 'pocasi', id: 'pocasi' }));
  m.append(poc);
  nactiPocasi();
}

function bannerNastaveni() {
  const chybi = [];
  if (!STAV.pushPocet) chybi.push('notifikace');
  if (!STAV.poloha) chybi.push('poloha pro počasí');
  return el('div', { className: 'karta banner' },
    el('span', { className: 'ikona', html: IK.zvonek }),
    el('div', { style: 'flex:1' },
      el('b', { textContent: 'Dokonči nastavení' }),
      el('p', { textContent: 'Chybí ' + chybi.join(' a ') + '. Bez toho ti nemůžu připomínat.' }),
      el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Nastavit', onclick: otevriNastaveni })));
}

function vykresliSeznam(m, kat) {
  m.append(hlavicka(kat ? KAT[kat].nazev : 'Všechno', null, true));
  const pol = STAV.polozky.filter(p => !kat || p.kategorie === kat).sort(poradi);
  const k = el('div', { className: 'karta' });
  if (!pol.length) k.append(el('p', { className: 'prazdne', textContent: 'Zatím tu nic není.' }));
  pol.forEach(p => k.append(radekPolozky(p)));
  m.append(k);
  m.append(el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Přidat', onclick: () => otevriPridat(kat) }));
}

/* ---------- počasí ---------- */
const WMO = c => c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌦️' : c <= 86 ? '🌨️' : '⛈️';
async function nactiPocasi() {
  if (!STAV.poloha) return;
  try {
    const { lat, lon } = STAV.poloha;
    const j = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=Europe%2FPrague&forecast_days=7`).then(r => r.json());
    const box = $('pocasi'); if (!box) return;
    box.replaceChildren(...j.daily.time.map((t, i) => el('div', {},
      el('b', { textContent: i === 0 ? 'Dnes' : DNY_KR[naD(t).getUTCDay()] }),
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
  panel('Co hlídat?', karta,
    el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Vlastní připomínka', onclick: () => otevriFormular({ kategorie: 'jine', typ: 'termin', opakovani: '', predem: 7, nazev: '' }) }));
}

function otevriSablony(k) {
  const karta = el('div', { className: 'karta' });
  SABLONY[k].forEach(s => {
    const uz = !s.doplnit && STAV.polozky.some(p => p.nazev === s.nazev);
    karta.append(el('button', { className: 'radek', type: 'button', onclick: () => otevriFormular(Object.assign({ kategorie: k, zpet: k }, s)) },
      el('span', { className: 'ikona ' + k, html: IK[k] }),
      el('span', { className: 'radek-text' }, el('b', { textContent: s.nazev.replace(/ – $/, '') }),
        el('small', { textContent: s.typ === 'pocasi' ? 'Podle počasí' : (OPAKOVANI.find(o => o[0] === s.opakovani) || OPAKOVANI[0])[1] })),
      uz ? el('span', { className: 'stitek', textContent: 'Hlídám' }) : null,
      el('span', { className: 'sipka', html: IK.sipka })));
  });
  const p = panel(KAT[k].nazev, karta,
    el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Vlastní připomínka v této oblasti', onclick: () => otevriFormular({ kategorie: k, zpet: k, typ: 'termin', opakovani: '', predem: 7, nazev: '' }) }));
  p.insertBefore(el('button', { className: 'zpet', type: 'button', onclick: () => otevriPridat() }, el('span', { html: IK.zpet }), 'Oblasti'), p.children[1]);
}

function moznosti(sel, pole, hodnota) {
  pole.forEach(([v, t]) => sel.append(el('option', { value: v, textContent: t })));
  sel.value = String(hodnota);           // výběr až po vložení všech možností (spolehlivé i v Safari)
  if (sel.selectedIndex < 0) sel.selectedIndex = 0;
  return sel;
}
// šablona, ze které položka vznikla (podle oblasti a názvu)
function najdiSablonu(kat, nazev) {
  return (SABLONY[kat] || []).find(s => s.doplnit ? (nazev || '').startsWith(s.nazev) : s.nazev === nazev) || null;
}

function otevriFormular(v) {
  const upravuji = !!v.id;
  const typ = v.typ;
  // u šablony jsou oblast a druh dané, ve formuláři se nezobrazují
  const sablona = !!najdiSablonu(v.kategorie, v.nazev) && (typ === 'termin' || typ === 'interval' || typ === 'pocasi');
  const fNazev = el('input', { id: 'fNazev', value: v.nazev || '', maxLength: 60, placeholder: 'Např. Pojištění domácnosti' });
  const fKat = moznosti(el('select', { id: 'fKat' }), Object.entries(KAT).map(([k, x]) => [k, x.nazev]), v.kategorie);
  const fDatum = el('input', { id: 'fDatum', type: 'date' });
  const fOpak = moznosti(el('select', { id: 'fOpak' }), OPAKOVANI, v.opakovani || '');
  const fPredem = moznosti(el('select', { id: 'fPredem' }), PREDEM.map(d => [d, d === 0 ? 'Až v den termínu' : d + ' ' + sklon(d, 'den', 'dny', 'dní') + ' předem']), v.predem ?? 7);
  const fTyp = moznosti(el('select', { id: 'fTyp' }), [['termin', 'Platí do (doklad, STK, pojistka…)'], ['interval', 'Pravidelně (servis, kontrola…)']], typ === 'pocasi' ? 'termin' : typ);
  const fPozn = el('input', { id: 'fPozn', value: v.poznamka ?? v.pozn ?? '', maxLength: 300, placeholder: 'Nepovinné' });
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
    const t = fTyp.value;
    if (t === 'interval' && !upravuji) { lblDatum.textContent = 'Kdy naposledy hotovo'; napDatum.textContent = 'Další termín dopočítám podle opakování.'; if (!fDatum.value) fDatum.value = dnesISO(); }
    else if (t === 'interval') { lblDatum.textContent = 'Další termín'; napDatum.textContent = ''; }
    else { lblDatum.textContent = 'Platí do'; napDatum.textContent = 'Datum, kdy platnost končí nebo kdy je termín.'; }
  }
  fTyp.onchange = popisky; popisky();

  const pocasi = typ === 'pocasi';
  const ulozit = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: upravuji ? 'Uložit změny' : 'Začít hlídat' });
  ulozit.onclick = async () => {
    chyba.textContent = '';
    const nazev = fNazev.value.trim();
    if (nazev.length < 2) { chyba.textContent = 'Napiš, co se má hlídat.'; fNazev.focus(); return; }
    let datum = '';
    if (!pocasi) {
      if (!fDatum.value) { chyba.textContent = 'Vyplň datum.'; fDatum.focus(); return; }
      datum = fTyp.value === 'interval' && !upravuji ? posun(fDatum.value, fOpak.value) : fDatum.value;
      if (fTyp.value === 'interval' && !fOpak.value) { chyba.textContent = 'U pravidelné věci vyber, jak často.'; return; }
    }
    ulozit.disabled = true;
    try {
      await api('ulozit', { polozka: { id: v.id, kategorie: sablona ? v.kategorie : fKat.value, nazev, typ: pocasi ? 'pocasi' : fTyp.value, datum,
        opakovani: pocasi ? '' : fOpak.value, predem: pocasi ? 0 : fPredem.value, pravidlo: v.pravidlo, poznamka: fPozn.value } });
      zavriPanel(); toast(upravuji ? 'Uloženo' : 'Hlídám: ' + nazev); await nacti();
      if (!STAV.pushPocet) setTimeout(otevriNastaveni, 600);
      else if (!upravuji && v.zpet && SABLONY[v.zpet]) otevriSablony(v.zpet);   // zůstat v seznamu oblasti
    } catch (e) { chyba.textContent = e.message; ulozit.disabled = false; }
  };

  const pole = [el('label', { htmlFor: 'fNazev', textContent: 'Co' }), fNazev];
  if (!sablona) pole.push(el('label', { htmlFor: 'fKat', textContent: 'Oblast' }), fKat);
  if (pocasi) {
    pole.push(el('p', { className: 'napoveda', style: 'margin-top:14px', textContent: (v.poznamka || v.pozn || '') + ' ' + POCASI_POPIS }));
  } else {
    if (!sablona) pole.push(el('label', { htmlFor: 'fTyp', textContent: 'Druh' }), fTyp);
    pole.push(lblDatum, fDatum, napDatum);
    // u šablony „platí do“ (doklady, pojistky…) stačí datum a kdy připomínat; opakování zůstává ze šablony
    if (!sablona || fTyp.value === 'interval') pole.push(el('label', { htmlFor: 'fOpak', textContent: 'Opakování' }), fOpak);
    pole.push(el('label', { htmlFor: 'fPredem', textContent: 'Začít připomínat' }), fPredem,
      el('p', { className: 'napoveda', textContent: 'Od té doby ti připomenu každý den v 9:00, dokud to neodškrtneš.' }));
    if (!sablona) pole.push(el('label', { htmlFor: 'fPozn', textContent: 'Poznámka' }), fPozn);
  }
  panel(upravuji ? 'Upravit' : (v.nazev || 'Nová připomínka'), el('div', { className: 'karta' }, ...pole), chyba, ulozit);
}

function otevriDetail(p) {
  const s = stavPolozky(p);
  const info = el('div', { className: 'karta' },
    el('div', { className: 'karta-nadpis', textContent: KAT[p.kategorie].nazev.toUpperCase() }),
    el('p', { style: 'margin:10px 0 0;font-size:19px;font-weight:600', textContent: p.typ === 'pocasi' ? (p.datum ? 'Je čas' : 'Hlídá počasí') : (p.typ === 'termin' ? 'Platí do ' : 'Další termín ') + hezke(p.datum) }),
    p.typ !== 'pocasi' ? el('p', { className: 'napoveda', style: 'font-size:16px', textContent: s.text.charAt(0).toUpperCase() + s.text.slice(1) + (p.opakovani ? ', ' + (OPAKOVANI.find(o => o[0] === p.opakovani) || ['', ''])[1].toLowerCase() : '') }) : null,
    p.poznamka ? el('p', { style: 'margin:12px 0 0;color:var(--text2)', textContent: p.poznamka }) : null,
    p.naposledyHotovo ? el('p', { className: 'napoveda', textContent: 'Naposledy hotovo ' + hezke(p.naposledyHotovo) }) : null);
  const hot = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: 'Hotovo', onclick: () => otevriHotovo(p) });
  const upr = el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Upravit', onclick: () => otevriFormular(p) });
  const sm = el('button', { className: 'btn btn-cerveny', type: 'button', textContent: 'Smazat' });
  sm.onclick = async () => {
    if (sm.dataset.potvrd !== '1') { sm.dataset.potvrd = '1'; sm.textContent = 'Opravdu smazat?'; return; }
    sm.disabled = true;
    try { await api('smazat', { id: p.id }); zavriPanel(); toast('Smazáno'); nacti(); } catch (e) { toast(e.message); sm.disabled = false; }
  };
  panel(p.nazev, info, (p.typ !== 'pocasi' || p.datum) ? hot : null, el('div', { className: 'dve-tlacitka' }, upr, sm));
}

function otevriHotovo(p) {
  // počasí a jednorázové: hned; opakované: potvrdit nové datum
  const potvrd = async (novy) => {
    try { await api('hotovo', { id: p.id, novyDatum: novy }); zavriPanel(); toast('Hotovo, dobrá práce.'); nacti(); }
    catch (e) { toast(e.message); }
  };
  if (p.typ === 'pocasi' || !p.opakovani) return potvrd();
  const navrh = posun(p.typ === 'termin' ? p.datum : dnesISO(), p.opakovani);
  const f = el('input', { type: 'date', id: 'hDatum', value: navrh });
  const b = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: 'Potvrdit', onclick: () => { b.disabled = true; potvrd(f.value || navrh); } });
  panel('Hotovo: ' + p.nazev,
    el('div', { className: 'karta' },
      el('label', { htmlFor: 'hDatum', textContent: p.typ === 'termin' ? 'Nově platí do' : 'Příště' }), f,
      el('p', { className: 'napoveda', textContent: p.typ === 'termin' ? 'Doplnil jsem podle opakování, uprav, pokud je jinak (třeba nová Lítačka od jiného dne).' : 'Spočítáno od dneška.' })),
    b);
}

/* ---------- nastavení: notifikace a poloha ---------- */
function otevriNastaveni() {
  const stavPush = el('p', { className: 'napoveda', textContent: STAV.pushPocet ? 'Zapnuto na ' + STAV.pushPocet + ' ' + sklon(STAV.pushPocet, 'zařízení', 'zařízeních', 'zařízeních') + '.' : 'Zatím vypnuto.' });
  const bPush = el('button', { className: 'btn ' + (STAV.pushPocet ? 'btn-tichy' : 'btn-hlavni'), type: 'button', textContent: STAV.pushPocet ? 'Zapnout i na tomhle telefonu' : 'Zapnout notifikace' });
  bPush.onclick = async () => {
    bPush.disabled = true; bPush.textContent = 'Zapínám…';
    const id = await ziskejPushId();
    if (!id) {
      stavPush.textContent = !pushPodporovan() && jeIOS && !jeNaPlose ? 'Na iPhonu nejdřív přidej appku na plochu (Sdílet → Přidat na plochu) a otevři ji odtamtud.' : 'Notifikace nejsou povolené. Povol je v nastavení telefonu a zkus to znovu.';
      bPush.disabled = false; bPush.textContent = 'Zkusit znovu'; return;
    }
    try { await api('push', { pushId: id }); toast('Notifikace zapnuté'); await nacti(); otevriNastaveni(); }
    catch (e) { stavPush.textContent = e.message; bPush.disabled = false; bPush.textContent = 'Zkusit znovu'; }
  };
  const bTest = el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Poslat zkušební', onclick: async () => { try { await api('test'); toast('Odesláno'); } catch (e) { toast(e.message); } } });

  const stavPol = el('p', { className: 'napoveda', textContent: STAV.poloha ? 'Nastaveno.' : 'Potřebuju ji kvůli počasí (mráz, přezutí).' });
  const bPol = el('button', { className: 'btn ' + (STAV.poloha ? 'btn-tichy' : 'btn-hlavni'), type: 'button', textContent: STAV.poloha ? 'Aktualizovat polohu' : 'Použít moji polohu' });
  bPol.onclick = () => {
    if (!navigator.geolocation) { stavPol.textContent = 'Tenhle prohlížeč polohu neumí.'; return; }
    bPol.disabled = true;
    navigator.geolocation.getCurrentPosition(async pos => {
      try { await api('poloha', { lat: pos.coords.latitude, lon: pos.coords.longitude }); toast('Poloha uložena'); await nacti(); otevriNastaveni(); }
      catch (e) { stavPol.textContent = e.message; bPol.disabled = false; }
    }, () => { stavPol.textContent = 'Polohu se nepodařilo zjistit. Povol ji pro tuhle appku.'; bPol.disabled = false; }, { timeout: 15000, maximumAge: 600000 });
  };

  panel('Nastavení',
    el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, 'NOTIFIKACE'),
      el('p', { style: 'margin:12px 0 4px', textContent: 'Každý den v 9:00, dokud věc neodškrtneš.' }), stavPush, el('div', { style: 'margin-top:12px' }, bPush),
      STAV.pushPocet ? el('div', { style: 'margin-top:10px' }, bTest) : null),
    el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, 'POLOHA'), stavPol, el('div', { style: 'margin-top:12px' }, bPol)),
    STAV.ucet && STAV.ucet.admin ? kartaPozvanek() : null,
    el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, 'ÚČET'),
      el('p', { style: 'margin:12px 0 0', textContent: (STAV.ucet && STAV.ucet.email) || ulozeno('email', '') }),
      el('div', { style: 'margin-top:12px' }, el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Změnit heslo', onclick: otevriZmenuHesla })),
      STAV.ucet && !STAV.ucet.admin ? el('div', { style: 'margin-top:10px' }, el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Smazat účet', onclick: otevriSmazaniUctu })) : null),
    el('button', { className: 'btn btn-cerveny', type: 'button', textContent: 'Odhlásit', onclick: () => { zavriPanel(); odhlasit(''); } }));
}

/* pozvánky (jen správce): kód, sdílení, nový kód, vypnutí registrace */
function kartaPozvanek() {
  const u = STAV.ucet;
  const odkaz = location.origin + BASE + '?pozvanka=' + encodeURIComponent(u.pozvanka || '');
  const text = 'Zvu tě do appky Osobní asistent. Hlídá termíny a údržbu (STK, doklady, servis, zubař…) a ráno v 9:00 připomene, co je potřeba. ' +
    'Otevři odkaz, zaregistruj se svým e-mailem a pak si appku přidej na plochu: ' + odkaz;
  const zmen = async data => { try { const r = await api('pozvanka', data); Object.assign(STAV.ucet, r); otevriNastaveni(); } catch (e) { toast(e.message); } };
  const bSdilet = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: 'Poslat pozvánku', onclick: async () => {
    if (navigator.share) { try { await navigator.share({ title: 'Osobní asistent', text }); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(text); toast('Pozvánka zkopírovaná'); } catch (e) { toast(odkaz); }
  } });
  const k = el('div', { className: 'karta' }, el('div', { className: 'karta-nadpis' }, 'POZVÁNKY'));
  if (u.pozvanka) {
    k.append(el('p', { style: 'margin:12px 0 4px' }, 'Kód: ', el('b', { textContent: u.pozvanka, style: 'letter-spacing:2px' })),
      el('p', { className: 'napoveda', textContent: 'Kdo má kód, může si založit účet. Účty: ' + u.pocetUctu + ' z ' + u.maxUctu + '. Každý vidí jen svoje věci; v tabulce na tvém Google účtu je vidíš i ty.' }),
      el('div', { style: 'margin-top:12px' }, bSdilet),
      el('div', { className: 'dve-tlacitka', style: 'margin-top:10px' },
        el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Nový kód', onclick: () => zmen({ nova: true }) }),
        el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Vypnout registraci', onclick: () => zmen({ vypnout: true }) })));
  } else {
    k.append(el('p', { className: 'napoveda', textContent: 'Registrace je vypnutá. Účty: ' + u.pocetUctu + ' z ' + u.maxUctu + '.' }),
      el('div', { style: 'margin-top:12px' }, el('button', { className: 'btn btn-tichy', type: 'button', textContent: 'Zapnout registraci', onclick: () => zmen({ nova: true }) })));
  }
  return k;
}

function otevriSmazaniUctu() {
  const ch = el('div', { className: 'chyba', role: 'alert' });
  const b = el('button', { className: 'btn btn-cerveny', type: 'submit', textContent: 'Smazat účet i všechny připomínky', style: 'margin-top:16px' });
  const f = el('form', { noValidate: true },
    el('p', { textContent: 'Smažu tvůj účet a všechno, co hlídáš. Nejde to vrátit.' }),
    ...poleHesla('sHeslo', 'Heslo pro potvrzení', 'current-password'), b, ch);
  f.onsubmit = async e => {
    e.preventDefault(); b.disabled = true;
    try { await api('smazatUcet', { heslo: $('sHeslo').value }); zavriPanel(); odhlasit('Účet je smazaný.', true); }
    catch (x) { ch.textContent = x.message; b.disabled = false; }
  };
  panel('Smazat účet', f);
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
}

/* přihlašovací obrazovka: přihlášení / registrace / zapomenuté heslo */
const MIN_HESLO = 6;
let REGISTRACE = false;
function poleHesla(id, popisek, auto) {
  return [el('label', { htmlFor: id, textContent: popisek }),
    el('input', { id, type: 'password', autocomplete: auto, autocapitalize: 'off', required: true })];
}
function poleEmailu(hodnota) {
  return [el('label', { htmlFor: 'lEmail', textContent: 'E-mail' }),
    el('input', { id: 'lEmail', type: 'email', autocomplete: 'username', autocapitalize: 'off', inputMode: 'email', value: hodnota || '' })];
}
function kontrolaNovych(a, b) {
  if (a.length < MIN_HESLO) return 'Heslo musí mít aspoň ' + MIN_HESLO + ' znaků.';
  if (a !== b) return 'Hesla se neshodují.';
  return '';
}
function verejne(akce, data) {   // volání bez přihlášení
  return fetch(N.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ akce }, data || {})) })
    .then(r => r.json()).then(j => { if (!j.ok) throw new Error(j.chyba || 'Chyba serveru'); return j.data; });
}
function loginRezim(rezim) {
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
    $('lPopis').textContent = 'Založ si vlastní účet. Uvidíš v něm jen svoje připomínky.';
    const info = el('p', { className: 'napoveda' });
    const krok2 = el('div', { className: 'skryte' },
      el('label', { htmlFor: 'lKod', textContent: 'Kód z e-mailu' }),
      el('input', { id: 'lKod', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, pattern: '[0-9]*' }),
      ...poleHesla('lNove', 'Heslo', 'new-password'), ...poleHesla('lNove2', 'Heslo znovu', 'new-password'),
      el('p', { className: 'napoveda', textContent: 'Aspoň ' + MIN_HESLO + ' znaků.' }));
    const bOdeslat = tlacitko('Poslat ověřovací kód');
    f.append(el('label', { htmlFor: 'lPozv', textContent: 'Pozvánkový kód' }),
      el('input', { id: 'lPozv', autocapitalize: 'characters', autocomplete: 'off', value: POZVANKA_URL || '' }),
      ...poleEmailu(''), info, krok2, bOdeslat,
      el('p', { className: 'napoveda', style: 'margin-top:14px', textContent: 'Připomínky se ukládají v Google tabulce správce appky, který k nim má přístup.' }),
      odkaz('Už mám účet', () => loginRezim('prihlaseni')));
    let poslano = false;
    f.onsubmit = e => {
      e.preventDefault();
      const pozvanka = $('lPozv').value.trim(), em = $('lEmail').value.trim();
      if (!poslano) return zamkni(async () => {
        if (!pozvanka) throw new Error('Vyplň pozvánkový kód.');
        if (!/^\S+@\S+\.\S+$/.test(em)) throw new Error('Zadej platný e-mail.');
        const r = await verejne('registraceKod', { email: em, pozvanka });
        poslano = true; krok2.classList.remove('skryte'); bOdeslat.textContent = 'Založit účet';
        info.textContent = 'Kód odešel na ' + r.email + '. Podívej se i do spamu.'; $('lKod').focus();
      });
      zamkni(async () => {
        const kod = $('lKod').value.trim(); if (!/^\d{6}$/.test(kod)) throw new Error('Zadej 6místný kód z e-mailu.');
        const a = $('lNove').value, c = kontrolaNovych(a, $('lNove2').value); if (c) throw new Error(c);
        await prihlasen(await verejne('registrovat', { email: em, pozvanka, kod, heslo: a }));
        toast('Účet založen. Zapni si notifikace.');
        setTimeout(otevriNastaveni, 600);
      });
    };
  } else if (rezim === 'kod') {
    $('lPopis').textContent = 'Pošlu ti na e-mail 6místný kód. Platí 15 minut.';
    const info = el('p', { className: 'napoveda' });
    const bPoslat = odkaz('Poslat kód na e-mail', async () => {
      chyba(''); bPoslat.disabled = true;
      try { const r = await verejne('zapomenute', { email: email() }); info.textContent = 'Kód odešel na ' + r.email + '. Podívej se i do spamu.'; $('lKod').focus(); }
      catch (x) { chyba(x.message); bPoslat.disabled = false; return; }
      setTimeout(() => { bPoslat.disabled = false; bPoslat.textContent = 'Poslat znovu'; }, 60000);
    });
    f.append(...poleEmailu(ulozeno('email', '')), bPoslat, info,
      el('label', { htmlFor: 'lKod', textContent: 'Kód z e-mailu' }),
      el('input', { id: 'lKod', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 6, pattern: '[0-9]*' }),
      ...poleHesla('lNove', 'Nové heslo', 'new-password'), ...poleHesla('lNove2', 'Nové heslo znovu', 'new-password'),
      tlacitko('Uložit nové heslo'), odkaz('Zpět na přihlášení', () => loginRezim('prihlaseni')));
    f.onsubmit = e => {
      e.preventDefault();
      zamkni(async () => {
        const kod = $('lKod').value.trim(); if (!/^\d{6}$/.test(kod)) throw new Error('Zadej 6místný kód z e-mailu.');
        const a = $('lNove').value, c = kontrolaNovych(a, $('lNove2').value); if (c) throw new Error(c);
        await prihlasen(await verejne('obnovit', { email: email(), kod, noveHeslo: a }));
        toast('Heslo změněno');
      });
    };
  } else {
    $('lPopis').textContent = 'Hlídá termíny a údržbu za tebe.';
    f.append(...poleEmailu(ulozeno('email', '')), ...poleHesla('lHeslo', 'Heslo', 'current-password'), tlacitko('Přihlásit'),
      odkaz('Zapomněl jsem heslo', () => loginRezim('kod')));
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
  $('lForm').append(el('button', { id: 'lReg', className: 'btn btn-tichy', type: 'button', textContent: 'Založit nový účet', style: 'margin-top:10px', onclick: () => loginRezim('registrace') }));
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
  const b = el('button', { className: 'btn btn-hlavni', type: 'submit', textContent: 'Změnit heslo', style: 'margin-top:16px' });
  const f = el('form', { noValidate: true },
    ...poleHesla('zStare', 'Současné heslo', 'current-password'),
    ...poleHesla('zNove', 'Nové heslo', 'new-password'), ...poleHesla('zNove2', 'Nové heslo znovu', 'new-password'),
    el('p', { className: 'napoveda', textContent: 'Aspoň ' + MIN_HESLO + ' znaků. Na ostatních telefonech se pak přihlásíš znovu.' }), b, ch);
  f.onsubmit = async e => {
    e.preventDefault();
    const a = $('zNove').value, c = kontrolaNovych(a, $('zNove2').value); if (c) { ch.textContent = c; return; }
    b.disabled = true;
    try { await api('zmenHeslo', { heslo: $('zStare').value, noveHeslo: a }); zavriPanel(); toast('Heslo změněno'); }
    catch (x) { ch.textContent = x.message; b.disabled = false; }
  };
  panel('Změnit heslo', f);
}
document.querySelectorAll('.lista [data-pohled]').forEach(b => b.onclick = () => prepni(b.dataset.pohled));
$('bPlus').onclick = () => otevriPridat(POHLED.startsWith('kat:') ? POHLED.slice(4) : null);
document.addEventListener('visibilitychange', () => { if (!document.hidden && TOKEN) nacti().catch(() => {}); });

let POZVANKA_URL = new URLSearchParams(location.search).get('pozvanka');
if (POZVANKA_URL) history.replaceState(null, '', location.pathname);
if (TOKEN) {
  const c = ulozeno('stav-cache', null);
  if (c) { STAV = c; ukazAppku(); vykresli(); }
  loginRezim('prihlaseni');
  nacti().then(ukazAppku).catch(e => { if (TOKEN && !c) $('lChyba').textContent = e.message; });
} else startLogin();
