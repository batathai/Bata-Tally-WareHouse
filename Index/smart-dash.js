/* SMART-DASH v2: จัดหน้าเมนูที่มีภาพ 3D ให้ภาพอยู่ขวาสุดแบบคงที่ ฝั่งซ้ายเป็นตัวกรอง/ตารางเดิม
 * - เมนูที่ใช้ API สด (จ่ายสินค้าออก ฯลฯ) มีแถบ "สรุปตามช่วงวันที่เลือก" ตัวเลขเรียบๆ ไม่มีกราฟ ไม่มีข้อความประเมิน
 * - ตัวเลขคำนวณจากข้อมูลที่ตารางเดิมโหลดอยู่แล้ว (ไม่ยิง API เพิ่ม)
 * - ถอดออกได้โดยลบบรรทัด <script src="smart-dash.js"> (หน้าเดิมกลับมาใช้ได้) */
(function () {
  'use strict';
  var CSS = [
    '.sd-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,40%);gap:18px;align-items:start}',
    '.sd-left{order:2;position:sticky;top:0;min-width:0;height:560px}',
    '.sd-left .wh3m-host,.sd-left .wh3d-wrap{height:100% !important;margin-bottom:0}',
    '.sd-left #warehouse3d{height:100% !important;min-height:0 !important}',
    '.sd-left .wh3m-cards{display:none !important}',
    '.sd-right{min-width:0;display:flex;flex-direction:column;gap:18px}',
    '.sd-right>.wh3d-cards{position:static !important;width:auto !important;flex-direction:row !important;flex-wrap:wrap;pointer-events:auto !important;gap:10px}',
    '.sd-right .wh3d-card{width:auto !important;flex:1 1 150px;min-width:150px}',
    '.sd-right .wh3d-val{font-size:22px}',
    /* HERO layout (ทุกเมนูยกเว้นหน้าหลัก): ภาพ 3D เป็นแผ่นเดียวกับหน้า ไม่มีกรอบ อยู่มุมขวาบนแถวแรก
       ส่วนที่เหลือ (ตัวกรอง/ตาราง) กว้างเต็มหน้า — .sd-right ยังเป็น parent ของเนื้อหาเดิม (display:contents) */
    '.sd-grid.sd-home{grid-template-columns:minmax(0,1fr);row-gap:8px}',
    '.sd-home>.sd-left{order:2;position:relative;height:640px}',
    '.sd-home .sd-left .wh3d-wrap{border:0 !important;box-shadow:none !important;background:transparent !important;border-radius:0 !important}',
    '.sd-grid.sd-hero{grid-template-columns:minmax(0,1fr) 360px;column-gap:16px;row-gap:18px}',
    '.sd-hero>.sd-right{display:contents}',
    '.sd-hero>.sd-left{order:0;position:relative;grid-column:2;grid-row:1;height:230px !important;min-width:0}',
    '.sd-hero .sd-left .wh3m-stage{min-height:0 !important;height:100% !important}',
    '.sd-hero .sd-left .wh3m-host{border:0 !important;box-shadow:none !important;background:transparent !important;border-radius:0 !important;margin:0}',
    '.sd-hero>.sd-right>*{grid-column:1/-1;min-width:0}',
    '.sd-hero>.sd-right>*:first-child{grid-column:1;grid-row:1}',
    '#view-shipment .ship-scroll th,#view-shipment .ship-scroll td{padding:10px 10px;font-size:13px}',
    '#view-shipment .ship-scroll th{white-space:normal;line-height:1.25;vertical-align:bottom}',
    '#view-shipment .ship-scroll td{white-space:normal;line-height:1.3}',
    '#view-shipment .ship-scroll td.num{white-space:nowrap}',
    '#wtPanel .wt-scroll th,#wtPanel .wt-scroll td{padding:9px 8px}',
    '#wtPanel .wt-scroll td{white-space:normal;font-size:13px;line-height:1.35}',
    '#wtPanel .wt-scroll th{font-size:12px}',
    '@media (max-width:1100px){.sd-grid{grid-template-columns:1fr}.sd-left{order:0;position:relative;height:340px !important}.sd-grid.sd-hero{grid-template-columns:minmax(0,1fr)}.sd-hero>.sd-left{grid-column:1;grid-row:1;height:220px !important}.sd-hero>.sd-right>*:first-child{grid-column:1;grid-row:auto}}',
    '.sd-sum{background:var(--panel,#fff);border:1px solid var(--line,#E7DFDA);border-radius:12px;padding:14px 18px}',
    '.sd-sum h3{margin:0 0 2px;font-size:15px;font-weight:600;color:var(--ink,#241F1D)}',
    '.sd-sum .r{margin:0 0 10px;font-size:12.5px;color:var(--ink-soft,#6F6560)}',
    '.sd-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}',
    '.sd-tile{border:1px solid var(--line,#E7DFDA);border-radius:10px;padding:10px 14px;min-width:0}',
    '.sd-tile .l{font-size:12px;color:var(--ink-soft,#6F6560);margin-bottom:2px}',
    '.sd-tile .v{font-family:"Space Grotesk","IBM Plex Sans Thai",sans-serif;font-size:22px;font-weight:600;color:var(--ink,#241F1D);font-variant-numeric:tabular-nums}',
    '.sd-tile .v small{font-size:12px;font-weight:500;color:var(--ink-soft,#6F6560);margin-left:4px;font-family:"IBM Plex Sans Thai",sans-serif}',
    '.sd-empty{background:var(--panel,#fff);border:1px dashed var(--line,#E7DFDA);border-radius:12px;padding:18px;color:var(--ink-soft,#6F6560);font-size:14px}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'sd-style'; st.textContent = CSS; document.head.appendChild(st);

  var LIVE = { dispatch: 1, transfer: 1, 'return': 1 };
  var EMPTY = { receive: 1, stockaudit: 1, bulklocation: 1, stockonhand: 1 };
  var NAMES = ['home', 'receive', 'dispatch', 'transfer', 'return', 'shipment', 'transport', 'stockaudit', 'bulklocation', 'stockonhand'];

  function fmt(n) { var x = Number(n); return isFinite(x) ? x.toLocaleString('th-TH', { maximumFractionDigits: 0 }) : '—'; }
  function dmy(s) { var p = String(s || '').slice(0, 10).split('-'); return p.length === 3 && p[0] ? p[2] + '/' + p[1] + '/' + p[0] : ''; }

  /* ───────── จัดหน้า: 3D ซ้ายสุด / ตัวกรอง+ตารางเดิมด้านขวา ───────── */
  function layoutView(name) {
    var view = document.getElementById('view-' + name); if (!view || view.dataset.sdDone) return;
    var left = name === 'home' ? view.querySelector(':scope > .wh3d-wrap') : view.querySelector(':scope > .wh3m-host');
    if (!left) return;
    var kids = Array.prototype.slice.call(view.childNodes);
    var grid = document.createElement('div'); grid.className = 'sd-grid' + (name === 'shipment' || name === 'transport' ? ' sd-hero' : name === 'home' ? ' sd-home' : '');  /* hero = สถานะการส่งของ+การขนส่ง · home = 3D ใหญ่กลางหน้า · เมนูอื่นใช้ 3D คอลัมน์ขวาแบบเดิม */
    var L = document.createElement('div'); L.className = 'sd-left';
    var R = document.createElement('div'); R.className = 'sd-right';
    view.insertBefore(grid, view.firstChild); grid.appendChild(L); grid.appendChild(R);
    L.appendChild(left);
    if (name === 'home') { var cards = left.querySelector('.wh3d-cards'); if (cards) R.appendChild(cards); }
    if (LIVE[name]) {
      var s = document.createElement('section'); s.className = 'sd-sum'; s.setAttribute('data-sd', name);
      s.innerHTML = '<h3>สรุปตามช่วงวันที่เลือก</h3><p class="r">เลือกช่วงวันที่ด้านล่างเพื่อดูยอดรวม</p><div class="sd-tiles"></div>';
      R.appendChild(s);
    } else if (EMPTY[name]) {
      var e = document.createElement('div'); e.className = 'sd-empty'; e.textContent = 'เมนูนี้ยังไม่มีข้อมูลแสดง'; R.appendChild(e);
    }
    kids.forEach(function (n) { if (n === left) return; if (n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())) R.appendChild(n); });
    view.dataset.sdDone = '1';
  }
  function fitLeft() {
    var main = document.querySelector('.main');
    Array.prototype.forEach.call(document.querySelectorAll('.sd-grid'), function (g) {
      var L = g.firstChild; if (!g.offsetParent) return;
      if (g.classList.contains('sd-hero')) { L.style.height = ''; return; }
      if (window.innerWidth <= 1100) { L.style.height = ''; return; }
      var gr = g.getBoundingClientRect(), mr = main ? main.getBoundingClientRect() : { top: 0 };
      var top = gr.top - mr.top + (main ? main.scrollTop : 0), avail = (main ? main.clientHeight : window.innerHeight) - top - 14;
      var minH = 440;
      if (g.classList.contains('sd-home')) {  /* ลบความสูงของแถวอื่นในหน้า (การ์ดด้านบน + แถบสถานะการส่งใต้ภาพ) ให้ภาพ+ข้อมูลพอดีหนึ่งหน้า */
        Array.prototype.forEach.call(g.children, function (c) { if (c !== L && c.offsetParent) avail -= c.offsetHeight + 8; });
        minH = 280;
      }
      L.style.height = Math.max(minH, Math.round(avail)) + 'px';
    });
  }

  /* ───────── แถบสรุป: รวมจากตาราง "สรุปยอดรายวัน" ที่โหลดอยู่แล้ว ───────── */
  function summarize(view, daily) {
    var box = document.querySelector('.sd-sum[data-sd="' + view + '"]'); if (!box) return;
    var f = function (k) { var el = document.querySelector('[data-live="' + view + '"][data-filter="' + k + '"]'); return el ? el.value : ''; };
    var a = dmy(f('dateFrom')), b = dmy(f('dateTo')), range = a ? (b && b !== a ? a + ' – ' + b : a) : '';
    var r = box.querySelector('.r'), t = box.querySelector('.sd-tiles');
    if (!daily || !daily.length) { r.textContent = (range ? range + ' · ' : '') + 'ไม่พบข้อมูลในช่วงนี้'; t.innerHTML = ''; return; }
    var s = { inv: 0, pair: 0, acc: 0, amt: 0 };
    daily.forEach(function (d) { s.inv += Number(d.invoiceCount) || 0; s.pair += Number(d.pair) || 0; s.acc += Number(d.accessories) || 0; s.amt += Number(d.totalAmount) || 0; });
    r.textContent = range || 'ช่วงวันที่ที่เลือก';
    var tile = function (l, v, u) { return '<div class="sd-tile"><div class="l">' + l + '</div><div class="v">' + fmt(v) + '<small>' + u + '</small></div></div>'; };
    t.innerHTML = tile('จำนวนใบ', s.inv, 'ใบ') + tile('รองเท้า', s.pair, 'คู่') + tile('อุปกรณ์เสริม', s.acc, 'ชิ้น') + tile('มูลค่ารวม', s.amt, 'บาท');
  }

  /* ───────── เชื่อมกับ index.html ───────── */
  NAMES.forEach(layoutView);
  var _sv = window.showView;
  if (typeof _sv === 'function') window.showView = function (n) { var r = _sv.apply(this, arguments); try { layoutView(n === 'dashboard' ? 'home' : n); fitLeft(); setTimeout(fitLeft, 80); } catch (e) { console.warn('SmartDash', e); } return r; };
  var _rd = window.renderLiveDaily;
  if (typeof _rd === 'function') window.renderLiveDaily = function (view, daily) { var r = _rd.apply(this, arguments); try { summarize(view, daily); } catch (e) { console.warn('SmartDash', e); } return r; };
  window.addEventListener('resize', fitLeft);
  setTimeout(fitLeft, 300);
  window.SmartDash = { fit: fitLeft, layout: layoutView };
})();
