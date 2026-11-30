/* ================= CarReviews v28 – additions to voice.html =================
   loaded by voice.html AFTER voice18.js. Adds:
   - "היסטאריע" page: every call to the hotline and every website sign-in, newest first,
     with search, a filter (calls / sign-ins) and an Excel download
   - a "היסטאריע" button next to every number in "טעלעפאן נומערן" (opens that number's history)
   - saves the admin's own sign-in when it happens on this page
   Needs v28_history.sql (admin_call_history, admin_login_history, cr_log_login).   */

I.hist = '<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><polyline points="12 7 12 12 16 14"/>';
I.dl = '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>';
if (!I.lock) I.lock = '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';

const HIST_STEP28 = 200, HIST_MAX28 = 5000;
const HRES28 = { ok:['אריינגעלאזט','p-green'], denied:['נישט אריינגעלאזט','p-red'], hidden:['באהאלטענער נומער','p-gray'] };
const HSRC28 = { web:'וועבסייט', voice:'טעלעפאן אדמין', old:'פון פאר דער היסטאריע' };
let hist28 = null, histErr28 = '', histCut28 = false, histF28 = 'all', histShow28 = HIST_STEP28, histView28 = [], histQ28 = '';

(() => {
  const st = document.createElement('style');
  st.textContent = '.hwho28{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer;text-align:start}' +
    '.hwho28:hover .num,.hwho28:hover b{text-decoration:underline}.hwho28:focus-visible{outline:2px solid var(--blue);outline-offset:3px;border-radius:6px}' +
    '.hday28{font-weight:700}';
  document.head.appendChild(st);
})();

/* nav: right after "טעלעפאן נומערן" */
if (!PAGES.some(p => p[0] === 'history')) PAGES.splice(PAGES.findIndex(p => p[0] === 'phones') + 1, 0, ['history', 'hist', 'היסטאריע', () => 0]);

/* ---------- data ---------- */
async function loadHist28(){
  const [c, l] = await Promise.all([
    sb.rpc('admin_call_history', { p_limit:HIST_MAX28 }),
    sb.rpc('admin_login_history', { p_limit:HIST_MAX28 })
  ]);
  const e = c.error || l.error;
  histErr28 = e ? (e.message || String(e)) : '';
  const rows = [];
  (c.data || []).forEach(x => rows.push({ t:'call', at:x.created_at, phone:x.phone || '', name:x.name || '', email:'', res:x.result || '', hash:x.phone_hash || '' }));
  (l.data || []).forEach(x => rows.push({ t:'login', at:x.signed_in_at, phone:x.phone || '', name:x.full_name || '', email:x.email || '', res:x.source || '', hash:'' }));
  rows.sort((a, b) => new Date(b.at) - new Date(a.at));
  histCut28 = (c.data || []).length >= HIST_MAX28 || (l.data || []).length >= HIST_MAX28;
  hist28 = rows;
}
const histDay28 = d => { try { return new Date(d).toLocaleDateString('en-US', { weekday:'short', year:'numeric', month:'short', day:'numeric' }); } catch (e) { return String(d || ''); } };
const histTime28 = d => { try { return new Date(d).toLocaleTimeString('en-US', { hour:'numeric', minute:'2-digit' }); } catch (e) { return ''; } };

function histFilter28(){
  const s = q.trim().toLowerCase();
  const dg = /^[\d\s()+.\-]+$/.test(s) ? s.replace(/\D/g, '') : '';      // only a real phone search is matched by digits
  return (hist28 || []).filter(r => (histF28 === 'all' || r.t === histF28) && (!s ||
    (dg && r.phone.replace(/\D/g, '').includes(dg)) ||
    [r.name, r.email, r.phone, r.hash].some(x => String(x || '').toLowerCase().includes(s))));
}

/* ---------- page ---------- */
function renderHistory28(){
  const nC = (hist28 || []).filter(r => r.t === 'call').length, nL = (hist28 || []).length - nC;
  head('היסטאריע', hist28 ? `${nC} רופן · ${nL} לאגינס` : 'אלע רופן און אלע לאגינס',
    searchBox('זוך נומער, נאמען אדער אימעיל...') +
    `<select class="in" aria-label="וואס צו ווייזן" onchange="histF28=this.value;histShow28=HIST_STEP28;renderList()">
       <option value="all" ${histF28==='all'?'selected':''}>רופן און לאגינס</option>
       <option value="call" ${histF28==='call'?'selected':''}>נאר רופן</option>
       <option value="login" ${histF28==='login'?'selected':''}>נאר לאגינס</option></select>` +
    `<button class="btn ghost" onclick="histCsv28()">${ic('dl')} Excel</button>` +
    `<button class="btn ghost" onclick="histReload28()">${ic('refresh')} אפדעיטן</button>`);
  if (!hist28) {
    $('content').innerHTML = '<div class="card empty">…</div>';
    loadHist28().then(() => { if (page === 'history') renderHistory28(); });
    return;
  }
  $('content').innerHTML = `<div class="card muted" style="line-height:1.7">
      <b>רופן:</b> יעדער רוף צום האטליין, זינט מען האט אנגעהויבן אויפשרייבן.
      <b>לאגינס:</b> יעדעס מאל וואס איינער לאגט זיך אריין אויפן וועבסייט, פון היינט און ווייטער; פון פריער איז געבליבן נאר דער לעצטער לאגין פון יעדן.
      דריקט אויף א נומער אדער א נאמען צו זען נאר יענעם מענטש.</div>
    <div id="listBox">${historyHtml28()}</div>`;
}
function historyHtml28(){
  if (q !== histQ28) { histQ28 = q; histShow28 = HIST_STEP28; }
  const missing = /could not find the function|PGRST202|does not exist/i.test(histErr28);
  const err = histErr28 ? `<div class="card" style="border-color:#fca5a5;color:#991b1b"><b>${missing ? 'די היסטאריע איז נאך נישט אינסטאלירט אין דאטאבעיס (v28_history.sql).' : 'די היסטאריע האט זיך נישט אינגאנצן געלאדנט.'}</b>
      <div class="muted ltr" style="margin-top:4px">${esc(histErr28)}</div></div>` : '';
  const list = histFilter28();
  histView28 = list;
  if (!list.length) return err + empty(hist28 && hist28.length ? 'גארנישט געפונען' : 'נאך קיין היסטאריע נישטא', '🕘');
  const nC = list.filter(r => r.t === 'call').length, nL = list.length - nC;
  const rows = list.slice(0, histShow28).map((r, i) => {
    const kind = r.t === 'call' ? `<span class="pill p-blue">${ic('phone')} רוף</span>` : `<span class="pill p-purple">${ic('lock')} לאגין</span>`;
    let who;
    if (r.t === 'call') {
      if (r.phone) who = `<button type="button" class="hwho28" onclick="histPick28(${i})"><span class="num ltr">${esc(fmtPhone(r.phone))}</span>${r.name ? ` <span class="muted">· ${esc(r.name)}</span>` : ''}</button>`;
      else if (r.hash) who = `<button type="button" class="hwho28" onclick="histPick28(${i})"><b>אומבאקאנטער נומער</b> <span class="muted ltr">#${esc(r.hash.slice(0, 6))}</span></button>`;
      else who = '<span class="muted">—</span>';
    } else {
      who = `<button type="button" class="hwho28" onclick="histPick28(${i})"><b>${esc(r.name || '—')}</b> <span class="muted ltr">${esc(r.email)}</span>${r.phone ? ` <span class="muted ltr">· ${esc(fmtPhone(r.phone))}</span>` : ''}</button>`;
    }
    const rs = r.t === 'call' ? (HRES28[r.res] || [r.res || '—', 'p-gray']) : [HSRC28[r.res] || r.res || '—', 'p-gray'];
    return `<tr><td>${kind}</td>
      <td><span class="ltr hday28">${esc(histDay28(r.at))}</span> <span class="muted ltr">${esc(histTime28(r.at))}</span></td>
      <td>${who}</td>
      <td><span class="pill ${rs[1]}">${esc(rs[0])}</span></td></tr>`;
  }).join('');
  const more = list.length > histShow28 ? `<div style="text-align:center;margin-top:12px"><button class="btn ghost" onclick="histShow28+=HIST_STEP28;renderList()">ווייז נאך (${list.length - histShow28} בלייבן)</button></div>` : '';
  const cut = histCut28 ? `<div class="muted" style="margin-top:10px">מען זעט נאר די לעצטע ${HIST_MAX28} פון יעדן סארט.</div>` : '';
  return err + `<div class="row between" style="margin:0 2px 10px">
      <div class="muted"><b>${list.length}</b> שורות · ${nC} רופן · ${nL} לאגינס</div>
      ${q.trim() ? `<button class="btn sm ghost" onclick="histClear28()">${ic('x')} ווייז אלעמען</button>` : ''}
    </div>
    <div class="card" style="padding:0;overflow:hidden"><table class="tbl"><thead><tr><th>סארט</th><th>ווען</th><th>ווער</th><th>רעזולטאט</th></tr></thead><tbody>${rows}</tbody></table></div>` + more + cut;
}

/* ---------- actions ---------- */
function histOpen28(text){
  page = 'history'; q = text || ''; editIdx = null; histShow28 = HIST_STEP28;
  renderNav(); render(); window.scrollTo({ top:0 });
}
function histPick28(i){
  const r = histView28[i]; if (!r) return;
  const k = r.phone ? fmtPhone(r.phone) : (r.email || r.hash || '');
  if (k) histOpen28(k);
}
function histGo28(idx){ const p = phones[idx]; if (p) histOpen28(fmtPhone(p.phone)); }
function histClear28(){ histOpen28(''); }
function histReload28(){ hist28 = null; renderHistory28(); }
function histCsv28(){
  const list = hist28 ? histFilter28() : [];
  if (!list.length) { toast('נישטא וואס אראפצולאדן', true); return; }
  // a cell that starts like a formula gets a leading ' so that Excel shows it as plain text
  const cell = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const day = d => { try { return new Date(d).toLocaleDateString('en-CA'); } catch (e) { return ''; } };
  const tm = d => { try { return new Date(d).toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' }); } catch (e) { return ''; } };
  const rows = [['Type', 'Date', 'Time', 'Phone', 'Name', 'Email', 'Result']];
  list.forEach(r => rows.push([r.t === 'call' ? 'call' : 'login', day(r.at), tm(r.at), r.phone ? fmtPhone(r.phone) : '', r.name, r.email,
    r.t === 'call' ? (r.res || '') : (r.res === 'voice' ? 'phone admin' : r.res === 'old' ? 'before history' : 'website')]));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n'], { type:'text/csv;charset=utf-8' }));
  a.download = 'carreviews-history-' + new Date().toLocaleDateString('en-CA') + '.csv';
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

/* ---------- render hooks ---------- */
const _render18 = window.render, _renderList18 = window.renderList;
window.render = function(){ if (page === 'history') return renderHistory28(); return _render18(); };
window.renderList = function(){
  if (page === 'history') { const b = $('listBox'); if (b) b.innerHTML = historyHtml28(); return; }
  return _renderList18();
};

/* "טעלעפאן נומערן": the same table as before + a "היסטאריע" button on every row */
window.phonesHtml = function(){
  const s=q.trim().toLowerCase().replace(/[-\s()]/g,'');
  const list = phones.filter(p=>!s || String(p.phone||'').replace(/\D/g,'').includes(s.replace(/\D/g,'')) || (p.name||'').toLowerCase().includes(q.trim().toLowerCase()));
  if(!list.length) return empty('קיין נומערן נישט געפונען','📱');
  const rows = list.map(p=>{
    const idx = phones.indexOf(p);
    const st = p.blocked ? '<span class="pill p-red">בלאקירט</span>' : p.allowed ? '<span class="pill p-green">דערלויבט</span>' : '<span class="pill p-orange">ווארט</span>';
    const edit = editIdx===idx ? `<tr><td colspan="6"><div class="editbox"><div class="cols">
        <div><label class="f">נומער</label><input id="pp${idx}" class="in ltr" value="${esc(fmtPhone(p.phone))}"></div>
        <div><label class="f">נאמען</label><input id="pn${idx}" class="in" value="${esc(p.name||'')}"></div></div>
        <div class="actions"><button class="btn sm" onclick="editPhone(${idx})">${ic('save')} שפייכערן</button><button class="btn sm ghost" onclick="editIdx=null;renderList()">${ic('x')} אפשטעלן</button></div></div></td></tr>` : '';
    return `<tr>
      <td>${st}</td>
      <td><span class="num ltr">${esc(fmtPhone(p.phone))}</span></td>
      <td><b>${esc(p.name||'')||'<span class="muted">—</span>'}</b></td>
      <td><span class="pill p-gray">${p.n_reviews||0} רעוויוס</span></td>
      <td class="muted">${ic('clock')} ${esc(fmtDate(p.last_call))}</td>
      <td><div class="row" style="gap:6px;justify-content:flex-end">
        <button class="btn sm ghost" onclick="histGo28(${idx})">${ic('hist')} היסטאריע</button>
        <button class="btn sm ghost" onclick="editIdx=${editIdx===idx?'null':idx};renderList()">${ic('edit')} ענדערן</button>
        ${p.allowed&&!p.blocked ? `<button class="btn sm orange" onclick="setPhone('${esc(p.phone)}',false,false)">נעם אוועק</button>` : `<button class="btn sm green" onclick="setPhone('${esc(p.phone)}',true,false)">${ic('check')} דערלויבן</button>`}
        ${p.blocked ? `<button class="btn sm gray" onclick="setPhone('${esc(p.phone)}',${!!p.allowed},false)">אנטבלאקירן</button>` : `<button class="btn sm red" onclick="setPhone('${esc(p.phone)}',false,true)">${ic('ban')} בלאקירן</button>`}
        <button class="btn sm ghost danger" onclick="delPhone('${esc(p.phone)}')">${ic('trash')}</button>
      </div></td></tr>${edit}`;
  }).join('');
  return `<div class="card" style="padding:0;overflow:hidden"><table class="tbl"><thead><tr><th>סטאטוס</th><th>נומער</th><th>נאמען</th><th>רעוויוס</th><th>לעצטער רוף</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
};

/* the admin's own sign-in on this page also goes into the history (the server saves each sign-in once) */
function logLogin28(){
  try {
    sb.auth.getSession().then(({ data }) => {
      if (data && data.session) sb.rpc('cr_log_login', { p_source:'voice' }).then(() => {}, () => {});
    }, () => {});
  } catch (e) {}
}
const _login18 = window.login;
window.login = async function(){ await _login18(); logLogin28(); };
logLogin28();

/* voice18.js already started the page: draw the menu again so that the new page is in it */
try { renderNav(); } catch (e) {}
