'use strict';
/* AFPD League: Season-aware static site. Data lives in data.js. */
const BASE = window.AFPD_DATA;
const isAdmin = location.hash === '#admin';
const KEY = 'afpd-data-s' + BASE.season;
let S = BASE, hasLocal = false;
if (isAdmin) { try { const l = localStorage.getItem(KEY); if (l) { S = JSON.parse(l); hasLocal = true; } } catch (e) {} }

const T = { ff: 'Fireflies FC', vc: 'Vicious Coyotes FC', bk: 'FC Black Knights', wc: 'Wildcards' };
const PN = { GK: 'Goalkeeper', D: 'Defender', M: 'Midfielder', F: 'Forward' };
// Fixture sets A, B, C from the published fixture posters (home, away)
const SCH = {
  A: [['bk','ff'],['bk','vc'],['ff','vc'],['ff','bk'],['vc','bk'],['vc','ff']],
  B: [['ff','vc'],['ff','bk'],['vc','bk'],['vc','ff'],['bk','ff'],['bk','vc']],
  C: [['vc','bk'],['vc','ff'],['bk','ff'],['bk','vc'],['ff','vc'],['ff','bk']]
};
const SH = { ff: 'Fireflies', vc: 'Coyotes', bk: 'Knights', wc: 'Wildcards' };   // short names for small screens
const BG = {
  home:  ['bg-home',  '1920/1574', '#4a1313'],
  stats: ['bg-stats', '1920/2747', '#4d1b1d'],
  teams: ['bg-teams', '1920/2459', '#000000'],
  more:  ['bg-more',  '1920/1455', '#150a09'],
  admin: ['bg-admin', '1920/2079', '#260b0b']
};

let tab = 'home', prof = null, showAll = false;
let D = { gw: '', set: '', h: '', a: '', ev: [], pl: [], hs: 0, as: 0, fx: null };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const nm = k => `<span class="nf">${T[k]}</span><span class="ns">${SH[k]}</span>`;
const dot = (t, c = '') => `<i class="d ${t} ${c}"></i>`;
const pts = p => p[3] * 5 + p[4] * 3 + p[5] + p[6] * 2;          // goals*5 + assists*3 + clean-sheet pts + matches*2
const rank = () => S.players.map((p, i) => ({ p, i, pt: pts(p) })).sort((a, b) => b.pt - a.pt || b.p[3] - a.p[3]);
const lastGw = () => S.matches.reduce((m, x) => Math.max(m, x[0]), 0);

/* ---------- league table: points, then goal difference, then goals scored ---------- */
function table() {
  const r = {};
  ['ff', 'vc', 'bk'].forEach(k => r[k] = { k, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, f: [] });
  S.matches.forEach(([g, h, a, x, y]) => [[h, x, y], [a, y, x]].forEach(([t, f, c]) => {
    const o = r[t], k = f > c ? 'w' : f < c ? 'l' : 'd';
    o.p++; o.gf += f; o.ga += c; o[k]++; o.f.push(k.toUpperCase());
  }));
  return Object.values(r).map(o => ({ ...o, gd: o.gf - o.ga, pt: o.w * 3 + o.d }))
    .sort((a, b) => b.pt - a.pt || b.gd - a.gd || b.gf - a.gf);
}

/* ---------- shared pieces ---------- */
const res = m => `<div class="row r3"><span>${dot(m[1])}${nm(m[1])}</span><b>${m[3]} – ${m[4]}</b><span>${nm(m[2])}${dot(m[2])}</span></div>`;
const brow = (x, i) => `<div class="row sp br"><span class="bw"><span class="rk">${i + 1}.</span><span class="bn"><button class="l red" onclick="prof=${x.i};go('stats')">${esc(x.p[1])}</button><span class="bt">${dot(x.p[0])}<i>${T[x.p[0]]}</i></span></span></span><span class="red bp">${x.pt} Pts</span></div>`;

function nextFixture() {
  if (S.fx.length) return 'Schedule -' + (S.fx[0].sch || '?');
  const g = lastGw(), inGw = S.matches.filter(m => m[0] === g).length;
  const n = (!g || inGw >= 6) ? g + 1 : g;
  return n > S.gameweeks ? 'Season complete' : `Gameweek ${n} · TBA`;
}
const fxRows = () => S.fx.map((f, i) => `<div class="row r3"><span>${dot(f.h)}${nm(f.h)}<i class="note" style="margin:0 0 0 10px">GW${f.gw}</i></span><b>${isAdmin ? `<button class="l red" onclick="scoreFx(${i})">Score</button>` : 'vs'}</b><span>${nm(f.a)}${dot(f.a)}</span></div>`).join('');

/* ---------- pages ---------- */
const home = () => {
  const t = table();
  return `<section><h2 class="a">Standing - Season ${S.season}</h2><div class="card t"><div class="w"><table class="std"><tr><th>Team<th>P<th>W<th>D<th>L<th>GD<th>Pts</tr>${t.map((o, i) => `<tr><td>${i + 1}. ${dot(o.k, 'm')}${nm(o.k)}<td>${o.p}<td>${o.w}<td>${o.d}<td>${o.l}<td>${o.gd}<td class="td-r">${o.pt}`).join('')}</table></div><p class="note">*Ties are split by goal difference, then goal scored.</p></div></section>
<section><h2>Ballon d’Or race</h2>${rank().slice(0, 3).map(brow).join('')}</section>
<section><h2 class="lt">Next Fixture</h2><div class="pill">${nextFixture()}</div>${fxRows()}</section>
<section><h2>Latest Result</h2>${S.matches.length ? S.matches.slice(-6).reverse().map(res).join('') : '<p class="note big">No matches played yet.</p>'}<p class="note big">*Live scores appear here as soon as an admin saves a match.</p></section>`;
};

const leaders = (i, title) => `<div class="card lead"><h3>${title}</h3>${[...S.players].sort((a, b) => b[i] - a[i] || pts(b) - pts(a)).slice(0, 5).filter(p => p[i] > 0).map((p, n) => `<div class="li"><span>${n + 1}. ${esc(p[1])}${dot(p[0], 'l')}</span><b>${p[i]}</b></div>`).join('')}</div>`;
const h2h = (x, y) => {
  let a = 0, d = 0, b = 0;
  S.matches.forEach(([g, h, v, s, t]) => { if ((h === x && v === y) || (h === y && v === x)) { const f = h === x ? s : t, c = h === x ? t : s; f > c ? a++ : f < c ? b++ : d++; } });
  return `<div class="row r3 h2h"><span>${dot(x)}${nm(x)}</span><b>${a}W ${d}D ${b}L</b><span>${nm(y)}${dot(y)}</span></div>`;
};

const stats = () => {
  let pr = '';
  if (prof != null) {
    const p = S.players[prof];
    pr = `<section><div class="card"><button class="l red" onclick="prof=null;r()">← Close</button><h2 class="a" style="margin-top:10px">${esc(p[1])}</h2><p>${dot(p[0], 'l')}${T[p[0]]}<span class="pos">${PN[p[2]]}</span></p><div class="w"><table class="bd"><tr><th>Season<th>MP<th>Goals<th>Assists<th>CS pts<th>Total</tr><tr><td style="color:#fff">${S.season}<td>${p[6]}<td>${p[3]}<td>${p[4]}<td>${p[5]}<td>${pts(p)}</table></div></div></section>`;
  }
  const R = rank();
  return pr + `<section><h2 class="b">Ballon d’or</h2><div class="card vmw ${showAll ? '' : 'col'}"><div class="w"><table class="bd"><tr><th>Player<th>MP<th>G<th>A<th>CS<th>Pts</tr>${R.map(x => `<tr><td><button class="l" onclick="prof=${x.i};r();scrollTo(0,0)">${esc(x.p[1])}</button><td style="color:#fff">${x.p[6]}<td style="color:#fff">${x.p[3]}<td style="color:#fff">${x.p[4]}<td style="color:#fff">${x.p[5]}<td>${x.pt}`).join('')}</table></div><button class="vm ${showAll ? 'up' : ''}" onclick="showAll=!showAll;r()">${showAll ? 'View Less' : 'View More'}<i></i></button></div></section>
<section><h2 class="b">Leaders</h2>${leaders(3, 'Top Scorers')}${leaders(4, 'Most Assists')}${leaders(5, 'Clean Sheets Point')}</section>
<section><h2 class="b">Team Forms</h2><div class="card">${table().map(o => `<div class="fm"><span>${dot(o.k, 'l')}${nm(o.k)}</span><span class="ch">${o.f.slice(-5).map(x => `<i class="f ${x}">${x}</i>`).join('')}</span><em>GF ${o.gf} · GA ${o.ga}</em></div>`).join('')}</div></section>
<section><h2 class="b">Head-to-Head</h2>${h2h('bk', 'vc')}${h2h('ff', 'vc')}${h2h('ff', 'bk')}</section>`;
};

const teams = () => ['ff', 'vc', 'bk', 'wc'].map(k => `<div class="tgrp"><div class="tm"><h2 class="c">${T[k]}${dot(k, 'm')}</h2><span>Pts</span></div>${rank().filter(x => x.p[0] === k).map(x => `<div class="row gl tr"><span>${esc(x.p[1])}<span class="pos">${PN[x.p[2]]}</span></span><span class="red">${x.pt}</span></div>`).join('')}</div>`).join('');

const more = () => `<section><h2 class="c">News</h2>${S.news.map(n => `<div class="glass ct"><h3>${esc(n[1])}</h3><p>${esc(n[2])}</p><p class="dt">${esc(n[0])}</p></div>`).join('')}</section>
<section><h2 class="c">Hall Of Fame</h2>${[...S.hof].sort((a, b) => b[0] - a[0]).map(h => `<div class="glass ct"><h3>Season ${h[0]}</h3><p><b>Champions:</b> <em>${esc(h[1])}</em></p><p><b>Ballon d'Or:</b> <em>${esc(h[2])}</em></p></div>`).join('')}</section>
<section><h2 class="c">Points System</h2><div class="glass ct"><p>Win <strong>3</strong> · Draw <strong>1</strong> · Loss <strong>0</strong> (teams)</p><p>Goal <strong>5</strong> · Assist <strong>3</strong> · Match played <strong>2</strong> (player)</p><p>Clean sheet: GK <strong>6</strong> · Defender <strong>2</strong> · Midfielder <strong>1</strong></p></div></section>
<section><h2 class="c">League System</h2><div class="glass ct">${(S.rules || BASE.rules).map(x => `<p>${esc(x)}</p>`).join('')}</div><p class="note big">Venue: DSF, Hazaribag, Dhanmondi, Dhaka (6-a-side turf).</p></section>`;

/* ---------- admin ---------- */
const locked = () => `<section><h2 class="c">Admin</h2><div class="glass ct"><p>Admin tools are locked.</p><p class="note big">League admins: add <code>#admin</code> to the end of this page's address to unlock them. Real admin logins arrive with the live version.</p></div></section>`;
const sel = (id, ph, list, v, cls = '') => `<div class="sw ${cls}"><select onchange="pick('${id}',this.value)"><option value="" disabled hidden${v === '' ? ' selected' : ''}>${ph}</option>${list.map(([k, l]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
const stp = id => `<div class="st"><input id="${id}" type="number" min="0" value="${D[id]}"><div class="ar"><button type="button" onclick="step('${id}',1)">+</button><button type="button" onclick="step('${id}',-1)">–</button></div></div>`;
const lineup = s => {
  const t = D[s]; if (!t) return '';
  const L = S.players.map((p, i) => [i, p]).filter(([i, p]) => p[0] === t || p[0] === 'wc');
  return `<div class="glass lu"><div class="tm"><h2 class="c">${T[t]}${dot(t, 'm')}</h2></div>${L.map(([i, p]) => `<label class="lr"><input type="checkbox" class="pl" value="${i}:${s}"${D.pl.includes(i + ':' + s) ? ' checked' : ''}><span>${esc(p[1])}<span class="pos">${PN[p[2]]}</span></span></label>`).join('')}</div>`;
};
const adm = () => {
  const tm = ['ff', 'vc', 'bk'].map(k => [k, T[k]]);
  const po = S.players.map((p, i) => [i, p[1]]).filter(([i]) => [D.h, D.a, 'wc'].includes(S.players[i][0]));
  const goals = D.ev.map(e => `<div class="gr">${sel('', 'Scorer', po, e[0] ?? '', 'sel-sm gs').replace(`pick('',this.value)`, '')}${sel('', 'Assist (optional)', [['', 'No assist'], ...po], e[1] ?? '', 'sel-sm ga').replace(`pick('',this.value)`, '')}</div>`).join('');
  return `<section><h2 class="c">Generate Fixture</h2><div class="ad">${sel('gw', 'Select Gameweek', Array.from({ length: S.gameweeks }, (_, i) => [i + 1, 'Gameweek ' + (i + 1)]), D.gw)}${sel('set', 'Select Fixture Set', [['A', 'Schedule A'], ['B', 'Schedule B'], ['C', 'Schedule C']], D.set)}<button class="btn" onclick="gen()">Generate</button></div></section>
<section><h2 class="c">Record Match</h2><div class="sc">${sel('h', 'Select Team', tm, D.h, 'sel-sm')}<div class="sr">${stp('hs')}<span class="red">—</span>${stp('as')}</div>${sel('a', 'Select Team', tm, D.a, 'sel-sm')}</div>${lineup('h')}${lineup('a')}${goals}<div class="ad"><button class="btn" onclick="snap();D.ev.push([null,null]);r()">Add Goal</button><button class="btn" onclick="rec()">Save Match</button></div></section>
<section><h2 class="c">Publish Your Changes</h2><div class="ad"><button class="btn" onclick="exportData()">Download data.js</button><button class="btn" onclick="resetLocal()">Discard Local Changes</button></div><p class="note big">Changes are saved in this browser only. Download <code>data.js</code>, replace the file in your project, then deploy.</p></section>
<section><h2 class="c">Post News</h2><div class="gr"><input id="nt" class="fi" placeholder="Title"><input id="nb" class="fi" placeholder="Message"><button class="btn" onclick="news()">POST</button></div></section>`;
};

/* ---------- admin actions ---------- */
function snap() {
  if (!$('#hs')) return;
  D.hs = +$('#hs').value || 0; D.as = +$('#as').value || 0;
  D.pl = [...document.querySelectorAll('.pl:checked')].map(e => e.value);
  const g = [...document.querySelectorAll('.gs select')], a = [...document.querySelectorAll('.ga select')];
  D.ev = g.map((e, i) => [e.value === '' ? null : +e.value, a[i].value === '' ? null : +a[i].value]);
}
function pick(id, v) { snap(); D[id] = v; if (id === 'h' || id === 'a') D.pl = D.pl.filter(x => !x.endsWith(':' + id)); r(); }
function step(id, d) { const e = $('#' + id); e.value = Math.max(0, (+e.value || 0) + d); }
function scoreFx(i) { const f = S.fx[i]; D = { ...D, gw: f.gw, h: f.h, a: f.a, fx: i, ev: [], pl: [], hs: 0, as: 0 }; go('admin'); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); hasLocal = true; } catch (e) { alert('Could not save in this browser.'); } r(); }
function gen() {
  if (!D.gw || !D.set) return alert('Select a gameweek and a fixture set first.');
  if (S.fx.some(f => f.gw === +D.gw) && !confirm(`Gameweek ${D.gw} already has fixtures. Add another set?`)) return;
  S.fx.push(...SCH[D.set].map(([h, a]) => ({ gw: +D.gw, h, a, sch: D.set }))); save(); go('home');
}
function rec() {
  snap(); const { h, a } = D;
  if (!h || !a) return alert('Select both teams.');
  if (h === a) return alert('Pick two different teams.');
  if (!D.pl.length && !confirm('No players are ticked, so matches played and clean sheets will not be counted. Save anyway?')) return;
  const ev = D.ev.filter(e => e[0] !== null);
  if (ev.length && ev.length !== D.hs + D.as && !confirm(`You added ${ev.length} goal(s) but the score is ${D.hs} – ${D.as}. Save anyway?`)) return;
  D.pl.forEach(v => { const [i, s] = v.split(':'), p = S.players[i], conceded = s === 'h' ? D.as : D.hs; p[6]++; if (conceded === 0) p[5] += ({ GK: 6, D: 2, M: 1 })[p[2]] || 0; });
  ev.forEach(([g, x]) => { S.players[g][3]++; if (x !== null) S.players[x][4]++; });
  const gw = +D.gw || Math.min(S.gameweeks, Math.floor(S.matches.length / 6) + 1);
  S.matches.push([gw, h, a, D.hs, D.as]); if (D.fx != null) S.fx.splice(D.fx, 1);
  D = { ...D, h: '', a: '', ev: [], pl: [], hs: 0, as: 0, fx: null }; save(); go('home');
}
function news() {
  const t = $('#nt').value.trim(); if (!t) return alert('Add a title.');
  S.news.unshift([new Date().toISOString().slice(0, 10), t, $('#nb').value]); save(); go('more');
}
function exportData() {
  let j = JSON.stringify(S, null, 1).replace(/\[[^\[\]{}]*\]/g, m => { const c = '[' + m.slice(1, -1).replace(/\s*\n\s*/g, ' ').trim() + ']'; return c.length < 170 ? c : m; });
  const b = new Blob(['// AFPD League data: Season ' + S.season + '\nwindow.AFPD_DATA = ' + j + ';\n'], { type: 'text/javascript' }), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = 'data.js'; a.click();
}
function resetLocal() { if (confirm('Discard local changes and reload data.js?')) { localStorage.removeItem(KEY); location.reload(); } }

/* ---------- render ---------- */
function go(t) { tab = t; if (t !== 'stats') prof = null; r(); scrollTo(0, 0); }
function shell() {
  const tabs = [['home', 'Home'], ['stats', 'Stats'], ['teams', 'Teams'], ['more', 'More'], ['admin', 'Admin']];
  $('#app').innerHTML = `<div class="bg"></div>
<header class="hd"><img class="hd-art" src="assets/img/header.webp" alt=""><div class="hd-in"><img class="hd-logo" src="assets/img/logo.webp" alt="AFPD logo"><div><h1>A.F.P.D. League</h1><p>Active Football Players of Dhaka · <b>Season ${S.season}</b></p></div></div></header>
<nav>${tabs.map(([k, l]) => `<button data-t="${k}" onclick="go('${k}')">${l}</button>`).join('')}</nav>
<main></main>`;
}
function r() {
  if (!$('#app main')) shell();
  const v = { home, stats, teams, more, admin: isAdmin ? adm : locked }[tab](), [im, ar, end] = BG[tab];
  document.body.style.background = end;
  $('.bg').style.cssText = `--img:url(assets/img/${im}.webp);--imgm:url(assets/img/${im}-m.webp);--ar:${ar}`;
  document.querySelectorAll('nav button').forEach(b => { const on = b.dataset.t === tab; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  $('main').innerHTML = (isAdmin && hasLocal ? '<div class="msg">You are viewing changes saved in this browser. Download data.js from the Admin tab to publish them.</div>' : '') + v;
}
addEventListener('hashchange', () => location.reload());
r();
