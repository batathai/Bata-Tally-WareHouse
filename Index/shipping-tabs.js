/* SHIPPING-TABS: รวมเรื่องการส่งของไว้ในเมนู "สถานะการส่งของ" แยกเป็น 4 แท็บ
 * โหลดหลัง wh-trace-ui.js ใน index.html — เอาออกได้โดยลบบรรทัด <script> */
(function () {
  const view = document.getElementById('view-shipment');
  if (!view || typeof shipState === 'undefined') return;

  // ซ่อนเมนูเดิม "สินค้าคืนคลัง" และ "โอนสินค้าระหว่างคลัง" (รวมมาที่นี่แล้ว)
  // ลบ 3 บรรทัดนี้เพื่อให้เมนูกลับมา
  const hideOld = document.createElement('style');
  hideOld.textContent = '[data-view="return"],[data-view="transfer"]{display:none !important}';
  document.head.appendChild(hideOld);

  const TABS = [['all', 'ทั้งหมด'], ['wh', 'คลัง → สาขา'], ['ret', 'สาขา → คลัง (คืนคลัง)'], ['tf', 'สาขา → สาขา']];
  let current = 'ret';

  SHIP_TITLE.onway = 'รอรับเข้า';
  const onwayLabel = view.querySelector('#shipKpis [data-ship-status="onway"] .label');

  // ส่ง route ไปกับตัวกรองเดิม (setter ว่าง: ปุ่ม Reset จะล้างค่านี้ไม่ได้)
  const route = document.createElement('input');
  route.type = 'hidden';
  route.setAttribute('data-ship-filter', 'route');
  Object.defineProperty(route, 'value', { get: () => (current === 'ret' || current === 'tf' ? current : ''), set: () => {} });
  view.appendChild(route);

  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px';
  TABS.forEach(([key, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'live-btn';
    b.dataset.shipTab = key;
    b.textContent = label;
    b.style.minHeight = '44px';
    b.addEventListener('click', () => select(key, true));
    bar.appendChild(b);
  });
  view.prepend(bar);

  const note = document.createElement('div');
  note.className = 'foot-note';
  view.appendChild(note);

  // ปุ่มเช็คตามใบ Regroup (ย้ายมาจากเมนูโอนสินค้าระหว่างคลัง)
  const exportBtn = view.querySelector('[data-ship-action="export"]');
  if (exportBtn) {
    const link = document.createElement('a');
    link.className = 'live-btn';
    link.href = 'regroup-check.html';
    link.textContent = 'เช็คตามใบ Regroup';
    link.style.cssText = 'text-decoration:none;display:inline-flex;align-items:center';
    exportBtn.before(link);
  }

  // สรุปยอดรายวัน วางเหนือรายการเอกสาร
  const dailyHead = document.createElement('div');
  dailyHead.className = 'section-head';
  dailyHead.innerHTML = '<h3>สรุปยอดรายวัน</h3><div class="hint"></div>';
  const dailyPanel = document.createElement('div');
  dailyPanel.className = 'panel ship-scroll';
  dailyPanel.style.cssText = 'margin-bottom:22px;max-height:320px;overflow:auto';
  dailyPanel.innerHTML = '<table><thead><tr><th>วันที่ส่ง</th><th class="num">จำนวนใบ</th><th class="num">คู่</th>' +
    '<th class="num">อุปกรณ์เสริม</th><th class="num">ยอดส่ง</th></tr></thead><tbody></tbody></table>';
  // SHIP-SORT: คลิกหัวตารางสรุปรายวันเพื่อเรียง (ข้อมูลทุกวันโหลดมาครบอยู่แล้ว เรียงฝั่งหน้าเว็บ)
  dailyPanel.classList.add('sd-sortable');
  dailyPanel.querySelectorAll('th').forEach((th, ci) => th.addEventListener('click', () => {
    const asc = th.dataset.dir === 'asc' ? false : true;
    dailyPanel.querySelectorAll('th').forEach(x => { x.dataset.dir = ''; x.dataset.arrow = ''; x.classList.remove('sorted'); });
    th.dataset.dir = asc ? 'asc' : 'desc'; th.dataset.arrow = asc ? ' ▲' : ' ▼'; th.classList.add('sorted');
    const tb = dailyPanel.querySelector('tbody');
    const val = tr => { const c = tr.children[ci]; if (!c) return ''; const x = c.textContent.trim();
      const d = x.match(/^(\d{2})\/(\d{2})\/(\d{4})/); if (d) return d[3] + d[2] + d[1];
      const n = Number(x.replace(/,/g, '')); return x !== '' && isFinite(n) ? n : x; };
    Array.from(tb.querySelectorAll('tr')).filter(r => r.children.length === 5)
      .map((r, i) => [r, i, val(r)])
      .sort((a, b) => ((typeof a[2] === 'number' && typeof b[2] === 'number' ? a[2] - b[2] : String(a[2]).localeCompare(String(b[2]))) * (asc ? 1 : -1)) || a[1] - b[1])
      .forEach(x => tb.appendChild(x[0]));
  }));
  const listHead = view.querySelector('#shipTitle');
  if (listHead) listHead.closest('.section-head').before(dailyHead, dailyPanel);
  else view.append(dailyHead, dailyPanel);

  // ตัวกรองอายุใบค้าง (เฉพาะแท็บคืนคลัง)
  const AGES = [[0, 'ค้างทั้งหมด'], [7, 'ค้างเกิน 7 วัน'], [15, 'ค้างเกิน 15 วัน'], [30, 'ค้างเกิน 30 วัน']];
  let minDays = 0;
  let aging = null;
  const ageInput = document.createElement('input');
  ageInput.type = 'hidden';
  ageInput.setAttribute('data-ship-filter', 'minDays');
  Object.defineProperty(ageInput, 'value', { get: () => (current === 'ret' && minDays ? String(minDays) : ''), set: () => {} });
  view.appendChild(ageInput);
  const ageBar = document.createElement('div');
  ageBar.id = 'shipAgeBar';
  ageBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px';
  AGES.forEach(([n]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'live-btn';
    b.dataset.age = n;
    b.style.minHeight = '44px';
    b.addEventListener('click', () => {
      minDays = n;
      shipState.status = 'onway';
      shipState.page = 1;
      renderAges();
      loadShipment();
    });
    ageBar.appendChild(b);
  });
  dailyHead.before(ageBar);
  function renderAges() {
    AGES.forEach(([n, label]) => {
      const b = ageBar.querySelector(`[data-age="${n}"]`);
      b.textContent = label + (n && aging ? ` (${aging[n]} ใบ)` : '');
      b.classList.toggle('primary', n === minDays);
      b.setAttribute('aria-pressed', n === minDays);
    });
  }
  // กดการ์ดสถานะหรือ Reset แล้วยกเลิกตัวกรองอายุ (capture = ทำก่อนโหลดข้อมูล)
  view.addEventListener('click', (e) => {
    const t = e.target.closest('#shipKpis [data-ship-status], [data-ship-action="reset"], button');
    if (!t || ageBar.contains(t)) return;
    if (t.matches('#shipKpis [data-ship-status], [data-ship-action="reset"]') || /Reset/.test(t.textContent)) {
      minDays = 0;
      renderAges();
    }
  }, true);
  renderAges();

  const HINT = 'รวมทุกสถานะ ตามช่วงวันที่ส่งที่เลือก';
  function dailyMessage(text) {
    dailyPanel.querySelector('tbody').innerHTML = `<tr><td colspan="5" class="empty-note">${text}</td></tr>`;
  }
  function renderDaily(data) {
    dailyHead.querySelector('.hint').textContent =
      HINT + (data && data.dailyTruncated ? ' · ข้อมูลเกิน 20,000 ใบ ยอดไม่ครบ กรุณาลดช่วงวันที่' : '');
    if (!data || !data.daily) return dailyMessage('โหลดสรุปไม่สำเร็จ');
    if (!data.daily.length) return dailyMessage('ไม่พบข้อมูล');
    dailyPanel.querySelector('tbody').innerHTML = data.daily.map(d => `<tr><td>${liveFmtDate(d.date)}</td>` +
      [d.invoiceCount, d.pair, d.accessories, d.totalAmount]
        .map(n => `<td class="num">${liveFmtNum(n)}</td>`).join('') + '</tr>').join('');
  }

  // ใช้คำตอบของคำขอเดิม ไม่ยิง query ซ้ำ; รับเฉพาะคำขอล่าสุด
  const origFetch = window.fetch;
  let seq = 0;
  window.fetch = function (input, init) {
    const request = origFetch.call(window, input, init);
    if (typeof input === 'string' && input.startsWith('/api/shipment-status?')) {
      const mine = ++seq;
      dailyMessage('กำลังโหลด…');
      request.then(res => res.clone().json())
        .then(data => {
          if (mine !== seq) return;
          renderDaily(data);
          aging = (data && data.aging) || null;
          renderAges();
        })
        .catch(() => { if (mine === seq) renderDaily(null); });
    }
    return request;
  };

  // ผลตรวจความพร้อมข้อมูลแบบสั้น (แทน shipDiagnose เดิมใน index.html)
  window.shipDiagnose = async function () {
    const el = document.getElementById('shipDiag');
    el.classList.add('show');
    el.textContent = 'กำลังตรวจข้อมูล…';
    try {
      const res = await origFetch.call(window, '/api/shipment-status/diagnose');
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || ('HTTP ' + res.status));
      const m = d.matchRate || {};
      let match = 'ข้อมูลน้อยเกินไป ยังสรุปไม่ได้';
      if (m.total) {
        match = m.invoiceReceiverPct + '% ' + (m.invoiceReceiverPct >= 90 ? '✅ ใช้งานได้' : '⚠️ ต่ำ กรุณาแจ้งผู้ดูแลระบบ');
      }
      const indexed = ['dispatch', 'receiving'].every(t => (d.indexes[t] || []).includes('invoice'));
      el.innerHTML = '<h4>ผลตรวจข้อมูล</h4>' +
        `<div>จับคู่ใบส่งกับใบรับ: <b>${match}</b></div>` +
        `<div>ความเร็วค้นหา: ${indexed ? '✅ พร้อม' : '⚠️ ขาด index อาจช้า'}</div>` +
        '<div>ของที่คลังส่งออก: ดูที่แท็บ "คลัง → สาขา"</div>';
    } catch (err) {
      el.textContent = 'ตรวจไม่สำเร็จ — ' + err.message;
    }
  };

  function select(key, load) {
    current = key;
    bar.querySelectorAll('button').forEach(b => {
      const on = b.dataset.shipTab === key;
      b.classList.toggle('primary', on);
      b.setAttribute('aria-pressed', on);
    });
    const wt = document.getElementById('wtPanel');
    // SMART-DASH ห่อเนื้อหาไว้ใน .sd-grid > .sd-right จึงต้องวนที่นั่น (ไม่งั้นซ่อนทั้งหน้า)
    const host = view.querySelector(':scope > .sd-grid > .sd-right') || view;
    Array.from(host.children).forEach(el => {
      if (el === bar || el === route || el === ageInput || el.classList.contains('wh3m-host')) return;
      const show = el === wt ? key === 'wh' : key !== 'wh';
      el.style.display = show ? '' : 'none';
    });
    const receiver = view.querySelector('[data-ship-filter="receiver"]');
    receiver.style.display = key === 'ret' ? 'none' : '';
    if (key === 'ret') receiver.value = '';
    if (onwayLabel) onwayLabel.textContent = 'รอรับเข้า';
    note.textContent = key === 'ret'
      ? 'รอรับเข้า: แสดงใบค้างย้อนหลัง 180 วันโดยไม่ขึ้นกับช่องวันที่ · การ์ดอื่นนับตามช่วงวันที่ส่ง · พิมพ์เลขที่เอกสาร 5 ตัวขึ้นไป ค้นได้ทุกสถานะย้อนหลัง 1 ปี'
      : 'พิมพ์เลขที่เอกสาร 5 ตัวขึ้นไป ค้นได้ทุกสถานะย้อนหลัง 1 ปี';
    note.style.display = key === 'wh' ? 'none' : '';
    shipState.status = key === 'ret' ? 'onway' : '';
    shipState.page = 1;
    minDays = 0;
    ageBar.style.display = key === 'ret' ? 'flex' : 'none';
    renderAges();
    if (load && key !== 'wh') loadShipment();
  }

  select('ret', false);
})();
