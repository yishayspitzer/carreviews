/* ================= CarReviews v31 – additions to voice.html =================
   loaded by voice.html AFTER voice30.js. Adds the page "פארדעכטיג":
   every review that one of the rules below marks, with the reason, and the buttons that already exist
   (hide with a reason, delete, block).
   A mark is only a hint for the admin: nothing is hidden, deleted or blocked by itself.
   "געקוקט, עס איז גוט" takes a review off the list until a NEW reason shows up for it.
   Needs v31_suspect.sql (table cr_suspect_ok). Without it the page works, only the "געקוקט" marks are not saved.
   Later an AI check can add its own reasons to the same list (RULES31 + the flags of a review).   */

I.alert = '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>';

/* ---- the rules: change a number here to make a rule stricter or looser ---- */
const SUS31 = {
  PAIR_N: 4, PAIR_DAYS: 30,                   // one person: 4+ reviews on the same company inside 30 days
  ONE_N: 3,                                   // a person with 3+ reviews, all of them on one company
  PRICE_MIN: 3, PRICE_LO: 0.5, PRICE_HI: 2,   // 3+ other prices on the route; under half / over double their median
  BURST_N: 4, BURST_H: 24, FAN_N: 3, FAN_OTHERS: 2, FAN_GAP: 1.5,  // FAN: 3+ reviews on one company, average 1.5+ stars away from 2+ other people on it. BURST: 4+ in 24h;                    // same as the mark on the website: 3+ by one person within 24h of this review
  CLUSTER_N: 4, CLUSTER_H: 48,                // same as the mark on the website: 4+ on one company within 48h of this review
  DUPE_LEN: 15,                               // same text (15+ letters) as another review
  LOW_MIN: 3                                  // weak: 3+ ratings given, all of them 1, and "not recommended"
};
/* key, strong?, weight (order of the list), name in the filter.
   A weak mark alone does not put a review on the list: it only adds to the picture. */
const RULES31 = [
  ['cophone', true, 3, 'נומער פון א קאמפאני'],
  ['dupe',    true, 3, 'דער זעלבער טעקסט'],
  ['pair',    false, 2, 'פיל רעוויוס אויף איין קאמפאני'],
  ['oneco',   false, 2, 'שרייבט נאר אויף איין קאמפאני'],
  ['contrast', true, 3, 'אנדערש ווי אלע אנדערע אויף דער קאמפאני'],
  ['burst',   true, 2, 'פיל רעוויוס אין איין טאג'],
  ['price',   true, 2, 'אומגעווענליכער פרייז'],
  ['cluster', true, 1, 'פיל אויף א קאמפאני אין 2 טעג'],
  ['lowest',  false, 1, 'אלע ציונים די נידעריגסטע'],
  ['perfect', false, 1, 'אלע 5 שטערן']
];
const RULE31 = {}; RULES31.forEach(x => { RULE31[x[0]] = x; });

/* the same areas as AREA_OF in app.js: an older review holds the exact place and is compared as its area */
const AREA31 = {
  'Kensington':'Boro Park',
  'Midwood':'Flatbush',
  'Spring Valley':'Monsey', 'Kaser':'Monsey', 'Wesley Hills':'Monsey', 'Airmont':'Monsey', 'Viola':'Monsey', 'Chestnut Ridge':'Monsey', 'Pomona':'Monsey', 'New City':'Monsey', 'Suffern':'Monsey', 'Nanuet':'Monsey', 'Nyack':'Monsey',
  'Monroe':'Kiryas Joel', 'Highland Mills':'Kiryas Joel', 'Woodbury':'Kiryas Joel', 'Blooming Grove':'Kiryas Joel', 'Chester':'Kiryas Joel', 'Middletown':'Kiryas Joel', 'Goshen':'Kiryas Joel',
  'Kiamesha Lake':'Monticello', 'Rock Hill':'Monticello',
  'South Fallsburg':'Fallsburg', 'Woodridge':'Fallsburg', 'Mountaindale':'Fallsburg', 'Hurleyville':'Fallsburg', 'Loch Sheldrake':'Fallsburg',
  'Swan Lake':'Liberty', 'Parksville':'Liberty',
  'Napanoch':'Ellenville', 'Kerhonkson':'Ellenville', 'Spring Glen':'Ellenville',
  'Far Rockaway':'Five Towns',
};
const area31 = v => (v && Object.prototype.hasOwnProperty.call(AREA31, v)) ? AREA31[v] : v;

const SUS_STEP31 = 60, SUS_MAX31 = 20000, SUS_ID31 = /^[0-9a-f-]{36}$/i;
let susRaw31 = null;      // what came from the database: { revs, users, cos, ok }
let sus31 = null;         // one entry per review, with its marks (null = not loaded yet)
let susErr31 = '', susOkErr31 = '', susCut31 = false, susBusy31 = null;
let susF31 = 'open', susK31 = '', susWho31 = '', susShow31 = SUS_STEP31;

(() => {
  const st = document.createElement('style');
  st.textContent = '.sflags31{display:flex;flex-direction:column;gap:6px;align-items:flex-start;margin-top:12px}' +
    '.sflag31{display:flex;gap:8px;align-items:flex-start;background:#fff7ed;border:1px solid #fdba74;color:#9a3412;border-radius:10px;padding:7px 11px;font-size:14px;font-weight:700;line-height:1.5}' +
    '.sflag31 .ic{flex:none;margin-top:3px}' +
    '.sflag31.weak{background:#f1f5f9;border-color:#cbd5e1;color:#334155;font-weight:600}' +
    '.swho31{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;font-weight:600}';
  document.head.appendChild(st);
})();

/* nav: right after "מעלדונגען" */
const susOpen31 = () => (sus31 || []).filter(x => x.listed && x.st === 'open').length;
if (!PAGES.some(p => p[0] === 'suspect')) {
  const at31 = PAGES.findIndex(p => p[0] === 'reports');
  PAGES.splice(at31 >= 0 ? at31 + 1 : PAGES.length, 0, ['suspect', 'alert', 'פארדעכטיג', susOpen31]);
}

/* ---------- data ---------- */
async function susRows31(make){
  const out = [];
  for (let from = 0; from < SUS_MAX31; from += 1000) {
    const { data, error } = await make().range(from, from + 999);
    if (error) throw error;
    out.push(...(data || []));
    if (!data || data.length < 1000) return { rows:out, cut:false };
  }
  return { rows:out, cut:true };
}
async function loadSus31(){
  if (susBusy31) return susBusy31;
  susBusy31 = (async () => {
    try {
      const { data:s } = await sb.auth.getSession();
      if (!s || !s.session) return;
      const [rv, us, co, okr] = await Promise.all([
        susRows31(() => sb.from('reviews').select('*').order('created_at', { ascending:false }).order('id')),
        sb.rpc('admin_users_v2'),
        sb.from('companies').select('id,name,phone'),
        sb.from('cr_suspect_ok').select('review_id,flags,ok_at')
      ]);
      const users = {}; (us.data || []).forEach(u => { users[u.id] = u; });
      const ok = {}; (okr.data || []).forEach(o => { ok[o.review_id] = o; });
      susOkErr31 = okr.error ? (okr.error.message || String(okr.error)) : '';
      susCut31 = rv.cut; susErr31 = '';
      susRaw31 = { revs:rv.rows, users, cos:co.data || [], ok };
    } catch (e) {
      susErr31 = (e && e.message) || String(e);
      if (!susRaw31) susRaw31 = { revs:[], users:{}, cos:[], ok:{} };
    }
    susCompute31();
  })();
  try { await susBusy31; } finally { susBusy31 = null; }
}

const susDigits31 = p => String(p == null ? '' : p).replace(/\D/g, '').slice(-10);
const susMoney31 = v => String(Math.round(v * 100) / 100);
const susSynth31 = n => /^Phone \d{2,4}$/.test(String(n || ''));          // the name the phone line gives a caller by itself
/* helpers on a sorted list of numbers */
const susLo31 = (a, v) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; if (a[m] < v) l = m + 1; else h = m; } return l; };    // first place with a[i] >= v
const susHi31 = (a, v) => { let l = 0, h = a.length; while (l < h) { const m = (l + h) >> 1; if (a[m] <= v) l = m + 1; else h = m; } return l; };   // first place with a[i] > v
const susNear31 = (a, t0, span) => susHi31(a, t0 + span) - susLo31(a, t0 - span);            // how many lie within `span` of t0, before or after
/* the most entries that fit in ONE window of `span` that also holds t0 */
function susWindow31(a, t0, span){
  let best = 0;
  for (let i = susLo31(a, t0 - span); i < a.length && a[i] <= t0; i++) { const n = susHi31(a, a[i] + span) - i; if (n > best) best = n; }
  return best;
}
/* median of a sorted list, leaving out the entry at place `skip` (-1 = leave nothing out) */
function susMedian31(a, skip){
  const n = a.length - (skip >= 0 ? 1 : 0), at = k => a[skip >= 0 && k >= skip ? k + 1 : k];
  return n % 2 ? at((n - 1) / 2) : (at(n / 2 - 1) + at(n / 2)) / 2;
}

/* ---------- the rules ---------- */
function susCompute31(){
  const raw = susRaw31;
  if (!raw) { sus31 = null; return; }
  const S = SUS31, H = 3600 * 1000;
  const T = new Map(); raw.revs.forEach(r => T.set(r, new Date(r.created_at).getTime() || 0));
  const at = r => T.get(r);
  const phRev = {}; (typeof reviews !== 'undefined' && Array.isArray(reviews) ? reviews : []).forEach(x => { if (x && x.id) phRev[x.id] = x; });
  const puBy = {}; (typeof phones !== 'undefined' && Array.isArray(phones) ? phones : []).forEach(p => { const d = susDigits31(p.phone); if (d.length === 10 && !puBy[d]) puBy[d] = p; });
  const coMap = {}, coByPhone = {};
  raw.cos.forEach(c => { coMap[c.id] = c; const d = susDigits31(c.phone); if (d.length === 10 && !coByPhone[d]) coByPhone[d] = c; });
  const who = r => r.user_id || (r.phone_hash ? 'h:' + r.phone_hash : 'r:' + r.id);
  const text = r => String(r.comment || '').trim().toLowerCase();
  const priced = r => Number(r.price_paid) > 0 && !!r.trip_from && !!r.trip_to && !(Number(r.stops) > 0);   // v43: a price with stops is not compared (neither checked nor used as the usual price)
  const route = r => [area31(r.trip_from), area31(r.trip_to)].sort().join('|') + '|' + (r.round_trip ? 'round' : 'one');
  const live = r => r.approved !== false && !r.hidden_at;
  const byWho = {}, byCo = {}, byPair = {}, nText = {}, cosOf = {}, prices = {};
  const push = (m, k, v) => { (m[k] = m[k] || []).push(v); };
  raw.revs.forEach(r => {
    const w = who(r), tx = text(r), t = at(r);
    push(byWho, w, t); push(byCo, r.company_id, t); push(byPair, w + '|' + r.company_id, t);
    (cosOf[w] = cosOf[w] || new Set()).add(String(r.company_id));
    if (tx.length >= S.DUPE_LEN) nText[tx] = (nText[tx] || 0) + 1;
    if (priced(r) && live(r)) push(prices, route(r), Number(r.price_paid));
  });
  const avgR = r => { const v = [r.punctuality, r.service, r.cleanliness, r.driving, r.driver_service].filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const coWho = {};   // company -> person -> that person's review averages (only reviews that are live)
  raw.revs.forEach(r => { if (!live(r)) return; const a = avgR(r); if (a == null) return; const m = (coWho[r.company_id] = coWho[r.company_id] || {}); (m[who(r)] = m[who(r)] || []).push(a); });
  const num = (x, y) => x - y;
  [byWho, byCo, byPair, prices].forEach(m => Object.keys(m).forEach(k => m[k].sort(num)));

  sus31 = raw.revs.map(r => {
    const w = who(r), t0 = at(r), flags = [], add = (k, t) => flags.push({ k, t });
    const u = raw.users[r.user_id] || null, pr = phRev[r.id] || null;
    const phone = (pr && pr.phone) || (u && u.phone) || '', d10 = susDigits31(phone);

    const hit = d10.length === 10 ? coByPhone[d10] : null;
    if (hit) add('cophone', String(hit.id) === String(r.company_id) ? 'דער נומער פון דעם שרייבער איז דער נומער פון דער קאמפאני אליין' : 'דער נומער פון דעם שרייבער געהערט צו א קאמפאני: ' + (hit.name || '?'));
    else if (u && u.is_company) add('cophone', 'דער שרייבער איז געצייכנט ווי א קאמפאני');

    const tx = text(r), same = tx.length >= S.DUPE_LEN ? nText[tx] : 0;
    if (same > 1) add('dupe', same === 2 ? 'דער זעלבער טעקסט ווי אן אנדערער רעוויו' : `דער זעלבער טעקסט ווי ${same - 1} אנדערע רעוויוס`);

    const pn = susWindow31(byPair[w + '|' + r.company_id], t0, S.PAIR_DAYS * 24 * H);
    if (pn >= S.PAIR_N) add('pair', `${pn} רעוויוס פון דעם מענטש אויף דער קאמפאני אין ${S.PAIR_DAYS} טעג`);

    const nWho = byWho[w].length;
    if (nWho >= S.ONE_N && cosOf[w].size === 1) add('oneco', `אלע ${nWho} רעוויוס פון דעם מענטש זענען אויף דער איינער קאמפאני`);

    const nPair = (byPair[w + '|' + r.company_id] || []).length, mc = coWho[r.company_id] || {};
    if (nPair >= S.FAN_N && mc[w]) {
      const others = Object.keys(mc).filter(k => k !== w).map(k => mean(mc[k]));
      if (others.length >= S.FAN_OTHERS) {
        const my = mean(mc[w]), ot = mean(others);
        if (Math.abs(my - ot) >= S.FAN_GAP) add('contrast', `דער דורכשניט פון דעם מענטש אויף דער קאמפאני איז ${my.toFixed(1)} (${nPair} רעוויוס), פון ${others.length} אנדערע מענטשן ${ot.toFixed(1)}`);
      }
    }

    const bn = susNear31(byWho[w], t0, S.BURST_H * H);
    if (bn >= S.BURST_N) add('burst', `${bn} רעוויוס פון דעם מענטש בתוך ${S.BURST_H} שעה פון דעם רעוויו`);

    if (priced(r)) {
      const all = prices[route(r)] || [], p = Number(r.price_paid), skip = live(r) ? susLo31(all, p) : -1, n = all.length - (skip >= 0 ? 1 : 0);
      if (n >= S.PRICE_MIN) {
        const med = susMedian31(all, skip);
        if (p < med * S.PRICE_LO || p > med * S.PRICE_HI) add('price', `פרייז $${susMoney31(p)}; געווענליך $${susMoney31(med)} אויף דער רוט (${n} אנדערע פרייזן)`);
      }
    }

    const cn = susNear31(byCo[r.company_id], t0, S.CLUSTER_H * H);
    if (cn >= S.CLUSTER_N) add('cluster', `${cn} רעוויוס אויף דער קאמפאני בתוך ${S.CLUSTER_H} שעה פון דעם רעוויו`);

    const vals = [r.punctuality, r.service, r.cleanliness, r.driving, r.driver_service].filter(v => v != null);
    if (vals.length >= S.LOW_MIN && vals.every(v => v === 1) && r.recommend === false) add('lowest', 'אלע ציונים די נידעריגסטע + נישט רעקאמענדירט');
    if ([r.punctuality, r.service, r.cleanliness, r.driving].every(v => v === 5) && r.recommend === true) add('perfect', 'אלע 5 שטערן + רעקאמענדירט');

    const keys = flags.map(f => f.k), strong = keys.filter(k => RULE31[k][1]);
    const okRow = raw.ok[r.id] || null, seen = okRow ? String(okRow.flags || '').split(',').filter(Boolean) : null;
    const fresh = seen ? strong.filter(k => !seen.includes(k)) : [];
    const pu = d10.length === 10 ? (puBy[d10] || null) : null;
    const names = r.via_phone ? [pu && pu.name, u && u.full_name] : [u && u.full_name, pu && pu.name];
    return {
      r, who:w, at:t0, flags, keys, strong, fresh, listed:strong.length > 0,
      w: keys.reduce((a, k) => a + RULE31[k][2], 0),
      st: r.hidden_at ? 'hidden' : (seen && !fresh.length) ? 'ok' : 'open',
      okAt: okRow ? okRow.ok_at : null,
      u, pu, phone:d10, name: names.find(n => n && !susSynth31(n)) || '', email:(!r.via_phone && u && u.email) || '',
      co: (coMap[r.company_id] && coMap[r.company_id].name) || (pr && pr.company) || '?',
      nWho
    };
  });
}
const susGet31 = id => (SUS_ID31.test(String(id)) && (sus31 || []).find(x => x.r.id === id)) || null;

/* ---------- page ---------- */
function susList31(){
  if (!sus31) return [];
  const s = q.trim().toLowerCase(), dg = /^[\d\s()+.\-]+$/.test(s) ? s.replace(/\D/g, '') : '';
  let list = susWho31 ? sus31.filter(x => x.who === susWho31)
    : sus31.filter(x => (susK31 ? x.keys.includes(susK31) : x.listed) && (susF31 === 'all' || x.st === susF31));
  if (s) list = list.filter(x => (dg && x.phone.includes(dg)) || [x.co, x.name, x.email].some(v => String(v || '').toLowerCase().includes(s)));
  return list.sort((a, b) => susWho31 ? b.at - a.at : (b.w - a.w) || (b.at - a.at));
}
function renderSus31(){
  if (susRaw31) susCompute31();
  const all = (sus31 || []).filter(x => x.listed), nOk = all.filter(x => x.st === 'ok').length;
  const inF = x => susF31 === 'all' || x.st === susF31;
  const tools = susWho31 ? '' :
    `<select class="in" aria-label="וועלכע צו ווייזן" onchange="susF31=this.value;susShow31=SUS_STEP31;renderSus31()">
       <option value="open" ${susF31==='open'?'selected':''}>אפענע</option>
       <option value="ok" ${susF31==='ok'?'selected':''}>שוין געקוקט</option>
       <option value="hidden" ${susF31==='hidden'?'selected':''}>פארשטעקט</option>
       <option value="all" ${susF31==='all'?'selected':''}>אלע</option></select>
     <select class="in" aria-label="לויט סיבה" onchange="susK31=this.value;susShow31=SUS_STEP31;renderSus31()">
       <option value="" ${susK31===''?'selected':''}>אלע סיבות</option>
       ${RULES31.map(([k, strong, w, n]) => `<option value="${k}" ${susK31===k?'selected':''}>${esc(n)}${strong?'':' (שוואך)'} (${(sus31 || []).filter(x => x.keys.includes(k) && inF(x)).length})</option>`).join('')}</select>`;
  head('פארדעכטיג', sus31 ? `${susOpen31()} אפענע · ${nOk} שוין געקוקט` : 'רעוויוס וואס א כלל האט געצייכנט',
    searchBox('זוך קאמפאני, נאמען אדער נומער...') + tools + refreshBtn);
  if (!sus31) {
    $('content').innerHTML = '<div class="card empty">…</div>';
    loadSus31().then(() => { if (page === 'suspect' && sus31) renderSus31(); });
    return;
  }
  const one = susWho31 ? sus31.find(x => x.who === susWho31) : null;
  $('content').innerHTML =
    (susErr31 ? `<div class="card" style="border-inline-start:5px solid #dc2626"><b>מען האט נישט געקענט ליינען די רעוויוס.</b> <span class="muted ltr">${esc(susErr31)}</span></div>` : '') +
    (susOkErr31 ? `<div class="card" style="border-inline-start:5px solid #f59e0b"><b>די "געקוקט" צייכנס ווערן נאך נישט געשפייכערט.</b> <span class="muted ltr">${esc(susOkErr31)}</span></div>` : '') +
    (susCut31 ? `<div class="card muted">די כללים זענען גערעכנט נאר אויף די לעצטע ${SUS_MAX31} רעוויוס.</div>` : '') +
    (susWho31
      ? `<div class="card row between"><div>אלע רעוויוס פון: <b>${esc(susWhoName31(one))}</b></div><button class="btn sm ghost" onclick="susWho31='';susShow31=SUS_STEP31;renderSus31()">${ic('x')} צוריק צו דער ליסטע</button></div>`
      : `<div class="card muted" style="line-height:1.7">דא שטייען רעוויוס וואס א כלל האט געצייכנט. <b>א צייכן איז נאר א סימן צו קוקן, נישט קיין ראיה.</b>
          גארנישט ווערט פארשטעקט, אויסגעמעקט אדער בלאקירט אליין. "געקוקט, עס איז גוט" נעמט א רעוויו אראפ פון דער ליסטע, ביז עס קומט א נייע סיבה.</div>`) +
    `<div id="listBox">${susHtml31()}</div>`;
}
const susWhoName31 = x => !x ? '?' : [x.name, x.phone ? fmtPhone(x.phone) : '', x.email].filter(Boolean).join(' · ') || 'אומבאקאנט';
function susHtml31(){
  const list = susList31();
  if (!list.length) return empty(susWho31 || q.trim() || susK31 || susF31 !== 'open' ? 'גארנישט געפונען' : 'קיין פארדעכטיגע רעוויוס', '✅');
  return '<div class="g2">' + list.slice(0, susShow31).map(susCard31).join('') + '</div>' +
    (list.length > susShow31 ? `<div style="text-align:center;margin-top:6px"><button class="btn ghost" onclick="susShow31+=SUS_STEP31;renderList()">ווייז מער (${list.length - susShow31})</button></div>` : '');
}
function susCard31(x){
  const r = x.r, idOk = SUS_ID31.test(String(r.id)), id = idOk ? r.id : '';
  const vals = [r.punctuality, r.service, r.cleanliness, r.driving, r.driver_service].filter(v => v != null);
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  const tone = avg >= 4 ? 'bg-green' : avg >= 3 ? 'bg-gold' : 'bg-red';
  const stars = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg));
  const rt = [['אנקום', r.punctuality], ['סערוויס', r.service], ['רייניקייט', r.cleanliness], ['פארן', r.driving], ['דרייווער', r.driver_service]].filter(y => y[1] != null).map(y => `<span>${y[0]}<b>${esc(y[1])}</b></span>`).join('');
  const ride = [r.trip_from && r.trip_to ? `${esc(r.trip_from)} → ${esc(r.trip_to)}` : '', r.price_paid != null ? '$' + esc(r.price_paid) : '', r.round_trip ? 'הין און צוריק' : '', Number(r.stops) > 0 ? `מיט ${esc(r.stops)} סטאפ${Number(r.stops) === 1 ? '' : 'ס'}` : '', esc(r.trip_date || '')].filter(Boolean).join(' · ');
  const hid = x.st === 'hidden';
  const reason = hid ? ((typeof REASONS17 !== 'undefined' && REASONS17[r.hidden_reason]) || r.hidden_reason || '') : '';
  const state = hid ? `<span class="pill p-red">פארשטעקט${reason ? ' · ' + esc(reason) : ''}</span>`
    : r.approved === false ? '<span class="pill p-orange">ווארט אויף באשטעטיגונג</span>' : '<span class="pill p-green">אויפן זייטל</span>';
  const edge = hid ? 'var(--red)' : x.st === 'ok' ? 'var(--green)' : 'var(--orange)';
  const blocked = (r.via_phone && x.pu && x.pu.blocked) || (!r.via_phone && x.u && x.u.banned);
  const mine = typeof myId !== 'undefined' && myId && r.user_id === myId;
  const canBlock = idOk && !blocked && !mine && ((r.via_phone && x.pu) || (!r.via_phone && x.u));
  return `<div class="card rev" style="border-inline-start-color:${edge}">
      <div class="row between" style="align-items:flex-start">
        <div class="row" style="gap:12px">${avg ? `<span class="score ${tone}">${avg.toFixed(1)}</span>` : ''}<div><b style="font-size:18px">${esc(x.co)}</b>
          <div class="row" style="gap:6px;margin-top:4px">${avg ? `<span class="stars">${stars}</span>` : ''}${state}${x.st === 'ok' ? `<span class="pill p-blue">${ic('check')} געקוקט ${esc(fmtDate(x.okAt))}</span>` : ''}</div></div></div>
        <div class="meta"><span>${ic('clock')} ${esc(fmtDate(r.created_at))}</span><span>${r.via_phone ? ic('phone') + ' טעלעפאן' : '🌐 וועבסייט'}</span></div>
      </div>
      <div class="swho31">${x.name ? `<b>${esc(x.name)}</b>` : ''}${x.phone ? `<span class="ltr">${esc(fmtPhone(x.phone))}</span>` : ''}${x.email ? `<span class="ltr muted">${esc(x.email)}</span>` : ''}${!x.name && !x.phone && !x.email ? '<span class="muted">אומבאקאנטער שרייבער</span>' : ''}
        ${blocked ? '<span class="pill p-red">בלאקירט</span>' : ''}
        ${idOk && !susWho31 && x.nWho > 1 ? `<button class="btn sm ghost" onclick="susWhoGo31('${id}')">אלע ${x.nWho} רעוויוס פון דעם מענטש</button>` : ''}</div>
      ${x.flags.length ? `<div class="sflags31">${x.flags.map(f => `<div class="sflag31 ${RULE31[f.k][1] ? '' : 'weak'}">${ic('alert')}<span>${esc(f.t)}${x.fresh.includes(f.k) ? ' <b>(ניי זינט דו האסט געקוקט)</b>' : ''}</span></div>`).join('')}</div>` : '<div class="muted" style="margin-top:10px">קיין צייכן אויף דעם רעוויו</div>'}
      <div class="rt">${rt || '<span class="muted">קיין רייטינגס</span>'}${r.recommend === true ? `<span style="background:#dcfce7;border-color:#86efac;color:#166534">${ic('up')} רעקאמענדירט</span>` : r.recommend === false ? `<span style="background:#fee2e2;border-color:#fca5a5;color:#991b1b">${ic('down')} נישט רעקאמענדירט</span>` : ''}</div>
      ${ride ? `<div class="muted" style="margin-top:8px">🚗 ${ride}</div>` : ''}
      ${r.comment ? `<div class="cmt">${esc(r.comment)}</div>` : ''}
      ${idOk ? `<div class="actions">
        ${x.st === 'open' && x.flags.length ? `<button class="btn green" onclick="susOk31('${id}')">${ic('check')} געקוקט, עס איז גוט</button>` : ''}
        ${x.st === 'ok' ? `<button class="btn ghost" onclick="susUnOk31('${id}')">צוריק צו "אפענע"</button>` : ''}
        ${hid ? `<button class="btn ghost" onclick="unhideReview('${id}')">${ic('eye')} ווייזן ווידער</button>` : `<button class="btn orange" onclick="hideReview('${id}')">${ic('eyeoff')} פארשטעקן (מיט א סיבה)</button>`}
        <button class="btn ghost danger" onclick="removeReview('${id}')">${ic('trash')} מעק אויס</button>
        ${canBlock ? `<button class="btn ghost danger" onclick="susBlock31('${id}')">${ic('ban')} ${r.via_phone ? 'בלאקירן דעם נומער' : 'בלאקירן דעם באניצער'}</button>` : ''}
      </div>` : ''}</div>`;
}

/* ---------- actions ---------- */
function susWhoGo31(id){
  const x = susGet31(id); if (!x) return;
  susWho31 = x.who; susShow31 = SUS_STEP31; q = ''; renderSus31(); window.scrollTo({ top:0 });
}
async function susOk31(id){
  const x = susGet31(id); if (!x) return;
  const row = { review_id:x.r.id, flags:x.keys.join(','), ok_at:new Date().toISOString() };
  const { error } = await sb.from('cr_suspect_ok').upsert(row);
  if (error) { toast('נישט געשפייכערט: ' + (error.message || ''), true); return; }
  susRaw31.ok[x.r.id] = row;
  toast('געצייכנט: געקוקט'); renderSus31(); renderNav();
}
async function susUnOk31(id){
  const x = susGet31(id); if (!x) return;
  const { error } = await sb.from('cr_suspect_ok').delete().eq('review_id', x.r.id);
  if (error) { toast('נישט געשפייכערט: ' + (error.message || ''), true); return; }
  delete susRaw31.ok[x.r.id];
  toast('צוריק אין "אפענע"'); renderSus31(); renderNav();
}
async function susBlock31(id){
  const x = susGet31(id); if (!x) return;
  const r = x.r;
  if (r.via_phone && x.pu && !x.pu.blocked) {
    if (!confirm(`בלאקירן דעם נומער ${fmtPhone(x.pu.phone)}?\nער וועט מער נישט קענען ניצן דעם האטליין. זיינע רעוויוס בלייבן.`)) return;
    await setPhone(x.pu.phone, false, true);
  } else if (!r.via_phone && x.u && !x.u.banned) {
    if (!confirm(`בלאקירן דעם באניצער ${x.name || x.email || ''}?\nער וועט מער נישט קענען שרייבן אויפן וועבסייט. זיינע רעוויוס בלייבן.`)) return;
    const { error } = await sb.rpc('admin_set_ban', { target:r.user_id, ban:true, del_reviews:false });
    if (error) { toast(error.message || 'טעות', true); return; }
    toast('בלאקירט');
  } else return;
  await loadSus31(); renderNav(); if (page === 'suspect') renderSus31();
}

/* ---------- hooks ---------- */
const _render30 = window.render, _renderList30 = window.renderList, _loadAll30 = window.loadAll, _reload30 = window.reload17, _go30 = window.go;
window.render = function(){ if (page === 'suspect') return renderSus31(); return _render30(); };
window.renderList = function(){
  if (page === 'suspect') { const b = $('listBox'); if (b) b.innerHTML = susHtml31(); return; }
  return _renderList30();
};
window.loadAll = async function(){ await Promise.all([_loadAll30(), loadSus31()]); susCompute31(); renderNav(); };
/* after a review was hidden / shown again / deleted: read the reviews again first, then the old code draws the page */
window.reload17 = async function(){ await loadSus31(); return _reload30(); };
window.go = function(p){ if (p === 'suspect') { susWho31 = ''; susShow31 = SUS_STEP31; } return _go30(p); };

/* voice18.js already started the page: read the data and draw the menu again so that the new page (and its number) is in it */
try { renderNav(); } catch (e) {}
loadSus31().then(() => { try { renderNav(); } catch (e) {} }, () => {});
