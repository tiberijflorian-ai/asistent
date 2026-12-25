/* ===== Svoz odpadu: termíny ze soupisu, upozornění večer předem každých 15 minut do vypnutí ===== */
const ODPADY = ['sko', 'plasty', 'papir', 'bio'];
const SVOZ_HODINY = [15, 16, 17, 18, 19, 20, 21, 22];
const SVOZ_KONEC = 12;                      // v den svozu do poledne (stejně jako server)
const POPELNICE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>' + '</svg>';
const umiSvoz = () => !!(STAV.svoz && STAV.svoz.terminy);         // starší server svoz nezná
const odpadyDne = d => ODPADY.filter(o => (STAV.svoz.terminy[o] || []).includes(d));
const nazvyOdpadu = o => o.map(x => t('odpad_' + x)).join(', ');
const denSvozu = s => denKratce(naD(s)) + ' ' + hezke(s);
function dnySvozu() {                       // budoucí dny svozu popořadě
  if (!umiSvoz()) return [];
  const dnes = dnesISO();
  return [...new Set(ODPADY.flatMap(o => STAV.svoz.terminy[o] || []))].filter(d => d >= dnes).sort();
}
function svozNaRade() {                     // zítřejší svoz (celý den předem), dnešní do poledne
  const dnes = dnesISO(), zitra = posun(dnes, '1d');
  return dnySvozu().find(d => d > STAV.svoz.potvrzeno && ((d === dnes && new Date().getHours() < SVOZ_KONEC) || d === zitra)) || '';
}

function kartaSvozTed() {
  const d = svozNaRade(); if (!d) return null;
  const b = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: t('svozVenku') });
  b.onclick = async () => {
    b.disabled = true;
    try { STAV.svoz = await api('svozHotovo', { datum: d }); uloz('stav-cache', STAV); toast(t('svozVypnuto')); vykresli(); }
    catch (e) { toast(e.message); b.disabled = false; }
  };
  return el('div', { className: 'karta hero', id: 'svozTed' },
    el('h2', { textContent: t(d === dnesISO() ? 'svozDnes' : 'svozZitra', nazvyOdpadu(odpadyDne(d))) }),
    el('p', { textContent: t('svozPripominam', STAV.svoz.hodina) }), b);
}

function kartaSvoz() {
  if (!umiSvoz()) return null;
  const dny = dnySvozu();
  if (!dny.length && !STAV.svoz.potvrzeno) return null;
  const konec = dny[dny.length - 1];
  const k = el('div', { className: 'karta', id: 'svozKarta' }, el('div', { className: 'karta-nadpis', textContent: t('svozNadpis') }));
  dny.slice(0, 3).forEach(d => k.append(radekSvozu(d, otevriSvoz)));
  if (!konec || rozdil(dnesISO(), konec) <= 14) k.append(el('p', { className: 'napoveda', style: 'color:var(--po)', textContent: konec ? t('svozKonci', hezke(konec)) : t('svozDosel') }));
  k.append(el('button', { className: 'btn btn-tichy', type: 'button', style: 'margin-top:12px', textContent: t('svozUpravit'), onclick: otevriSvoz }));
  return k;
}
const tecky = o => el('span', { className: 'tecky', 'aria-hidden': 'true' }, o.map(x => el('i', { className: 'odpad-' + x })));
function radekSvozu(d, fn) {
  const o = odpadyDne(d), z = rozdil(dnesISO(), d);
  return el('button', { className: 'radek', type: 'button', onclick: () => fn() }, tecky(o),
    el('span', { className: 'radek-text' }, el('b', { textContent: velke(nazvyOdpadu(o)) }), el('small', { textContent: denSvozu(d) })),
    z <= 1 ? el('span', { className: 'stitek brzy', textContent: t(z ? 'stZitra' : 'stDnes') }) : null);
}

async function ulozSvoz(terminy, hodina) {
  STAV.svoz = await api('svozUlozit', { terminy, hodina: hodina || STAV.svoz.hodina });
  uloz('stav-cache', STAV); vykresli();
}

function otevriSvoz() {
  const ter = STAV.svoz.terminy, dnes = dnesISO();
  const karta = el('div', { className: 'karta' });
  ODPADY.forEach(o => {
    const d = (ter[o] || []).filter(x => x >= dnes);
    karta.append(el('button', { className: 'radek', type: 'button', onclick: () => otevriOdpad(o) }, tecky([o]),
      el('span', { className: 'radek-text' }, el('b', { textContent: velke(t('odpad_' + o)) }),
        el('small', { textContent: d.length ? t('svozPocet', denSvozu(d[0]), d.length) : t('svozZadny') })),
      el('span', { className: 'sipka', html: IK.sipka })));
  });
  const hod = moznosti(el('select', { id: 'sHodina' }), SVOZ_HODINY.map(h => [h, h + ':00']), STAV.svoz.hodina);
  hod.onchange = async () => { try { await ulozSvoz(ter, Number(hod.value)); toast(t('ulozeno')); } catch (e) { toast(e.message); hod.value = STAV.svoz.hodina; } };
  panel(t('svozTitul'), 
    el('button', { className: 'btn btn-hlavni', type: 'button', style: 'margin-bottom:14px', textContent: t('svozZeSoupisu'), onclick: () => otevriSoupis('') }),
    karta,
    el('div', { className: 'karta' }, el('label', { htmlFor: 'sHodina', style: 'margin-top:0', textContent: t('svozOd') }), hod,
      el('p', { className: 'napoveda', textContent: t('svozJak') })));
}

/* jeden druh: ruční doplnění, pravidelný svoz, oprava jednotlivých dnů */
function otevriOdpad(o) {
  const dny = (STAV.svoz.terminy[o] || []).filter(x => x >= dnesISO());
  const chyba = el('div', { className: 'chyba', role: 'alert' });
  const zmen = async nove => {
    chyba.textContent = '';
    try { await ulozSvoz(Object.assign({}, STAV.svoz.terminy, { [o]: nove })); otevriOdpad(o); toast(t('ulozeno')); }
    catch (e) { chyba.textContent = e.message; }
  };
  const datum = el('input', { id: 'oDatum', type: 'date', min: dnesISO() });
  const opak = moznosti(el('select', { id: 'oOpak' }), [['', t('svozJednou')], ['7d', t('op_7d')], ['14d', t('svoz14')], ['28d', t('svoz28')]], '');
  const pridej = el('button', { className: 'btn btn-hlavni', type: 'button', style: 'margin-top:14px', textContent: t('pridat'), onclick: () => {
    if (!datum.value) { chyba.textContent = t('vyplnDatum'); return; }
    const nove = [datum.value], konec = datum.value.slice(0, 4) + '-12-31';
    if (opak.value) for (let d = posun(datum.value, opak.value); d <= konec; d = posun(d, opak.value)) nove.push(d);
    zmen(dny.concat(nove));
  } });
  const seznam = dny.length ? el('div', { className: 'karta' }, dny.map(d => el('div', { className: 'radek', style: 'cursor:default' },
    el('span', { className: 'radek-text' }, el('b', { textContent: denSvozu(d) })),
    el('button', { className: 'kulate male', type: 'button', 'aria-label': t('smazat') + ' ' + hezke(d), html: IK.zavrit, onclick: () => zmen(dny.filter(x => x !== d)) })))) : null;
  const vse = el('button', { className: 'btn btn-cerveny', type: 'button', textContent: t('svozSmazVse') });
  vse.onclick = () => { if (vse.dataset.potvrd !== '1') { vse.dataset.potvrd = '1'; vse.textContent = t('opravduSmazat'); return; } zmen([]); };
  const p = panel(velke(t('odpad_' + o)), el('div', { className: 'karta' },
    el('label', { htmlFor: 'oDatum', style: 'margin-top:0', textContent: t('svozDen') }), datum,
    el('label', { htmlFor: 'oOpak', textContent: t('lOpak') }), opak,
    el('p', { className: 'napoveda', textContent: t('svozDoKonce') }), pridej, chyba), seznam, dny.length ? vse : null);
  p.insertBefore(el('button', { className: 'zpet', type: 'button', onclick: otevriSvoz }, el('span', { html: IK.zpet }), t('svozTitul')), p.children[1]);
}

/* Kód ze soupisu: 2027~sko-0105-0119~plasty-0112~2028~sko-0104 (rok platí pro druhy za ním).
   Navíc „letni“ = letní svoz směsného (jen kdo ho má zaplacený) a „platba“ = poslední den placení poplatku. Vrací null, když není v pořádku. */
function ctiKodSvozu(text) {
  const m = /(?:^|[?&\s])svoz=([^\s&#]+)/.exec(text);
  const casti = (m ? m[1] : text.trim()).split('~'), ven = {};
  let rok = '';
  for (const c of casti) {
    if (/^20\d\d$/.test(c)) { rok = c; continue; }
    const [o, ...dny] = c.split('-');
    if (!rok || ![...ODPADY, 'letni', 'platba'].includes(o) || !dny.length) return null;
    for (const d of dny) {
      const s = rok + '-' + d.slice(0, 2) + '-' + d.slice(2);
      if (!/^\d{4}$/.test(d) || isNaN(naD(s)) || naD(s).toISOString().slice(0, 10) !== s) return null;
      (ven[o] = ven[o] || []).push(s);
    }
  }
  return ODPADY.some(o => ven[o]) ? ven : null;
}

/* poplatek za odpad: běžná připomínka v Peníze a úřady, 14 dní předem, pak každý den v 9:00 do Hotovo */
const poplatekSab = () => SABLONY.penize.find(s => s.nazev === 'Poplatek za odpad');
const poplatek = () => sablonaJ(poplatekSab());
async function ulozPoplatek(datum) {
  const nazvy = nazvySablony(poplatekSab()), je = STAV.polozky.find(p => nazvy.includes(p.nazev));
  if (je && je.datum >= datum) return;        // už nastaveno (nebo letos zaplaceno a posunuto na další rok)
  await api('ulozit', { polozka: Object.assign({ kategorie: 'penize', typ: 'termin', opakovani: '12m', nazev: poplatek().nazev }, je || {}, { datum, predem: 14 }) });
  await nacti();
}

function otevriSoupis(kod) {
  const pole = el('textarea', { id: 'sKod', rows: 3, value: kod || '', autocapitalize: 'off', spellcheck: false });
  const nahled = el('div', {}), chyba = el('div', { className: 'chyba', role: 'alert' });
  const uloz_ = el('button', { className: 'btn btn-hlavni', type: 'button', textContent: t('svozNastavit') });
  let nove = null, letni = false;
  const dnyDruhu = o => nove[o].concat(o === 'sko' && letni && nove.letni || []).sort();
  const prekresli = () => {
    nahled.replaceChildren(); chyba.textContent = ''; nove = pole.value.trim() ? ctiKodSvozu(pole.value) : null; uloz_.disabled = !nove;
    if (pole.value.trim() && !nove) chyba.textContent = t('svozSpatnyKod');
    if (nove) nahled.append(el('div', { className: 'karta' }, ODPADY.filter(o => nove[o]).map(o => el('div', { className: 'radek', style: 'cursor:default' }, tecky([o]),
      el('span', { className: 'radek-text' }, el('b', { textContent: velke(t('odpad_' + o)) + ' (' + dnyDruhu(o).length + ')' }),
        el('small', { style: 'white-space:normal', textContent: dnyDruhu(o).map(d => Number(d.slice(8)) + '. ' + Number(d.slice(5, 7)) + '.').join(', ') }))))));
    if (nove && nove.letni && nove.sko) {
      const ano = el('input', { id: 'sLetni', type: 'checkbox', checked: letni, onchange: () => { letni = ano.checked; prekresli(); } });
      nahled.prepend(el('label', { className: 'karta volba', htmlFor: 'sLetni' }, ano, el('span', { textContent: t('svozLetni', nove.letni.length) })));
    }
    if (nove && nove.platba) nahled.append(el('div', { className: 'karta' }, el('b', { textContent: poplatek().nazev }),
      el('p', { className: 'napoveda', textContent: t('svozPlatba', hezke(nove.platba[0]), hezke(posun(nove.platba[0], '-14d'))) })));
  };
  pole.oninput = prekresli;
  uloz_.onclick = async () => {
    uloz_.disabled = true;
    // nahradí jen roky, které jsou v kódu; ostatní termíny (třeba zbytek letošního roku) zůstanou
    const roky = new Set(ODPADY.flatMap(o => nove[o] || []).map(d => d.slice(0, 4))), cil = {};
    ODPADY.forEach(o => { cil[o] = (STAV.svoz.terminy[o] || []).filter(d => !roky.has(d.slice(0, 4))).concat(nove[o] ? dnyDruhu(o) : []); });
    try {
      await ulozSvoz(cil);
      if (nove.platba) await ulozPoplatek(nove.platba[0]);
      zavriPanel(); toast(t('svozNastaveno')); if (!STAV.pushPocet) setTimeout(otevriNastaveni, 600); }
    catch (e) { chyba.textContent = e.message; uloz_.disabled = false; }
  };
  panel(t('svozZeSoupisu'), el('div', { className: 'karta' }, el('p', { style: 'margin:0', textContent: t('svozSoupisJak') }),
    el('label', { htmlFor: 'sKod', textContent: t('svozKod') }), pole, chyba), nahled, uloz_);
  prekresli();
}
