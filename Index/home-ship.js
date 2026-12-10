/* HOME-SHIP: แถบ "สถานะการส่งของ" ในหน้าแดชบอร์ด — 3 เส้นทาง ยึดวันที่จากช่องวันที่ (homeDateFilter)
 *  - คลัง → สาขา : window.WhTraceStats (wh-trace-ui.js) — manifest + Yusen + สาขารับ
 *  - สาขา → คลัง / สาขา → สาขา : /api/shipment-status?route=ret|tf
 * โหลดหลัง smart-dash.js — ถอดออกได้โดยลบ <script> (หน้าแดชบอร์ดกลับเป็นเดิม) */
(function () {
  'use strict';
  var input = document.getElementById('homeDateFilter');
  if (!input) return;

  var css = document.createElement('style');
  css.textContent = [
    '.hs-sec{display:flex;flex-direction:column;gap:10px}',
    '.hs-head{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;font-size:13px;color:var(--ink-soft,#6F6560)}',
    '.hs-head b{font-size:15px;font-weight:600;color:var(--ink,#241F1D)}',
    '.hs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px 14px}',
    '.hs-col{min-width:0}',
    '.hs-ttl{display:flex;justify-content:space-between;align-items:baseline;width:100%;margin:0 0 8px;padding:0;border:0;background:none;font:inherit;font-size:14px;font-weight:600;color:var(--ink,#241F1D);cursor:pointer;text-align:left}',
    '.hs-ttl span{font-weight:500;font-size:12.5px;color:var(--ink-soft,#6F6560)}',
    '.hs-ttl:hover{color:var(--brand,#C8102E)}',
    '.hs-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
    '.hs-tile{background:var(--panel,#fff);border:1px solid var(--line,#E7DFDA);border-radius:10px;padding:10px 14px;min-width:0}',
    '.hs-tile .l{display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--ink-soft,#6F6560);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.hs-tile .l i{width:8px;height:8px;border-radius:50%;flex:none}',
    '.hs-tile .v{margin-top:2px;font-family:"Space Grotesk","IBM Plex Sans Thai",sans-serif;font-size:26px;font-weight:600;line-height:1.2;font-variant-numeric:tabular-nums;color:var(--ink,#241F1D)}',
    '.hs-err{font-size:12.5px;color:var(--ink-soft,#6F6560);padding:10px 0}'
  ].join('\n');
  document.head.appendChild(css);

  var sec = document.createElement('section');
  sec.className = 'hs-sec';
  sec.innerHTML = '<div class="hs-head"><b>สถานะการส่งของ</b><span id="hsDate"></span></div><div class="hs-grid" id="hsGrid"></div>';

  function mount() {
    var host = document.querySelector('#view-home .sd-right');
    if (!host) return false;
    var cards = host.querySelector('.wh3d-cards');
    if (cards && cards.nextSibling) host.insertBefore(sec, cards.nextSibling); else host.appendChild(sec);
    return true;
  }

  var fmt = function (n) { return Number(n || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 }); };
  var dmy = function (s) { var p = String(s || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var GREY = '#8A817B', BLUE = '#2563A6', AMBER = '#B4650A', GREEN = '#2E6B4F', RED = '#C8102E';
  function card(key, title, total, rows, sub, err) {
    var body = err ? '<div class="hs-err">' + esc(err) + '</div>' : '<div class="hs-tiles">' + rows.map(function (r) {
      return '<div class="hs-tile"><div class="l"><i style="background:' + r[2] + '"></i>' + r[0] + '</div><div class="v">' + fmt(r[1]) + '</div></div>';
    }).join('') + '</div>';
    return '<div class="hs-col"><button type="button" class="hs-ttl" data-hs-tab="' + key + '">' + title +
      '<span>' + (err ? '' : 'ทั้งหมด ' + fmt(total) + ' ใบ') + '</span></button>' + body + '</div>';
  }

  var seq = 0;
  async function load() {
    var d = input.value; if (!d) return;
    var my = ++seq, grid = document.getElementById('hsGrid');
    document.getElementById('hsDate').textContent = 'วันที่ส่ง ' + dmy(d);
    grid.innerHTML = '<div class="hs-card"><div class="hs-sub">กำลังโหลด…</div></div>';

    var apiStat = async function (route) {
      var r = await fetch('/api/shipment-status?' + new URLSearchParams({ dateFrom: d, dateTo: d, route: route, pageSize: '1' }));
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
      var s = j.summary || {}, c = function (k) { return (s[k] && s[k].count) || 0; };
      var done = c('complete') + c('partial') + c('over');
      var pcs = 0; Object.keys(s).forEach(function (k) { pcs += (s[k].pair || 0) + (s[k].accessories || 0); });
      // รอรับเข้า "ในวันนี้" = ทั้งหมดของวันนั้น − ที่สาขารับแล้ว (แท็บคืนคลังนับค้างย้อนหลังแยกต่างหาก)
      return { total: j.total || 0, onway: Math.max(0, (j.total || 0) - done), complete: c('complete'), partial: c('partial'), over: c('over'), pcs: pcs };
    };
    var res = await Promise.allSettled([
      typeof window.WhTraceStats === 'function' ? window.WhTraceStats(d, d) : Promise.reject(new Error('ไม่พบโมดูลติดตามใบจากคลัง')),
      apiStat('ret'), apiStat('tf')
    ]);
    if (my !== seq) return;
    var ok = function (i) { return res[i].status === 'fulfilled' ? res[i].value : null; };
    var er = function (i) { return res[i].status === 'rejected' ? 'โหลดไม่สำเร็จ — ' + (res[i].reason && res[i].reason.message || '') : ''; };
    var w = ok(0), rt = ok(1), tf = ok(2);
    var rowsApi = function (x) { return [['รอรับเข้า', x.onway, GREY], ['รับครบ', x.complete, GREEN], ['รับบางส่วน', x.partial, AMBER], ['รับเกิน', x.over, RED]]; };
    grid.innerHTML =
      card('wh', 'คลัง → สาขา', w && w.total, w && [['รอ Yusen รับ', w.wait, GREY], ['Yusen รับแล้ว', w.transit, BLUE], ['ถึงสาขา · รอดรับ', w.delivered, AMBER], ['สาขารับแล้ว', w.received + w.mismatch, GREEN]],
        w && ('ส่ง ' + fmt(w.shipQty) + ' ชิ้น · สาขารับแล้ว ' + fmt(w.recQty) + ' ชิ้น' + (w.mismatch ? ' · รับไม่ตรง ' + fmt(w.mismatch) + ' ใบ' : '') + (w.yusenMissing ? ' · ยังไม่มีข้อมูล Yusen' : '')), er(0)) +
      card('ret', 'สาขา → คลัง (คืนคลัง)', rt && rt.total, rt && rowsApi(rt), rt && ('ส่ง ' + fmt(rt.pcs) + ' ชิ้น'), er(1)) +
      card('tf', 'สาขา → สาขา', tf && tf.total, tf && rowsApi(tf), tf && ('ส่ง ' + fmt(tf.pcs) + ' ชิ้น'), er(2));
    if (window.SmartDash && window.SmartDash.fit) window.SmartDash.fit();
  }

  sec.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hs-tab]'); if (!b) return;
    var tab = b.getAttribute('data-hs-tab');
    if (typeof window.showView === 'function') window.showView('shipment');
    setTimeout(function () { var t = document.querySelector('[data-ship-tab="' + tab + '"]'); if (t) t.click(); }, 60);
  });
  input.addEventListener('change', load);

  function start() { if (mount()) load(); }
  if (document.readyState === 'complete') setTimeout(start, 0); else window.addEventListener('load', function () { setTimeout(start, 0); });
})();
