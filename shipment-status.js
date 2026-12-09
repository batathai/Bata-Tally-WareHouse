/**
 * Bata WMS — "สถานะการส่งของ" (Goods on Way + Goods Received), LAN-only.
 *
 * Joins the MySQL `dispatch` table (sender side: what was shipped) with the
 * MySQL `receiving` table (receiver side: what arrived) and gives each
 * shipped invoice a status:
 *   onway    กำลังส่ง     — no matching receiving rows yet
 *   complete รับครบ       — received Pair and Accessories equal what was sent
 *   partial  รับบางส่วน   — received less than sent (and nothing over)
 *   over     รับเกิน      — received more than sent in Pair or Accessories
 *
 * Deliberately independent of LIVE_TABLE in Index/index.html: that map only
 * decides which table a *menu* displays (a confirmed business choice — do
 * not "fix" it). The loop direction here is fixed by what the tables mean,
 * dispatch = shipped → receiving = received, so it can't be inverted by the
 * menu mapping.
 *
 * Join key: invoice + receiver (confirmed with the user 2026-09-23).
 * SHIP_MATCH_KEY=invoice in .env switches to invoice-only matching if
 * /api/shipment-status/diagnose shows the receiver codes don't line up.
 *
 * DiffTotalAmount is intentionally NOT computed: the legacy value is
 * price-based and non-zero even when qty diffs are zero, formula unknown.
 * Only qty diffs (Pair / Accessories) are returned.
 *
 * Returns to the warehouse (receiver 57702): some are received in
 * `stockmovement` (doc = 'R') with no row in `receiving`. For those, and only
 * when `receiving` has nothing, the stockmovement 'R' totals are used.
 *
 * Usage in api-server.js — register BEFORE the generic `/api/:view` routes,
 * otherwise `/api/shipment-status` is swallowed as an unknown view:
 *   const registerShipmentStatus = require('./shipment-status');
 *   registerShipmentStatus(app, getPool);
 */

const MATCH_BY_RECEIVER = (process.env.SHIP_MATCH_KEY || 'invoice_receiver') !== 'invoice';
const SORT_KEYS = ['documentDate', 'sender', 'receiver', 'invoice', 'pair', 'accessories', 'rcvPair', 'rcvAccessories',
  'diffPair', 'diffAccessories', 'totalAmount', 'statusLabel', 'daysOpen']; // SHIP-SORT
const MAX_RANGE_DAYS = 366;     // dispatch window cap (1 year) — keeps the join bounded
const ROW_CAP = 20000;          // max invoices pulled per request before paging in JS
const RECEIVE_LOOKBACK_DAYS = 7; // receiving rows may carry a slightly earlier date
const QUERY_TIMEOUT_MS = 60000;
// SHIPPING-TABS: route=ret (store → warehouse) / route=tf (store → store) / none (all)
const RETURN_RECEIVER = '57702';
const WAREHOUSE_SENDER = '68000'; // route=tf is store → store only
const PENDING_LOOKBACK_DAYS = 180; // "รอรับเข้า" in the return tab ignores the date filter
const SEARCH_LOOKBACK_DAYS = 365;  // invoice search ignores the date and status filters
const SEARCH_MIN_CHARS = 5;

const AGE_FILTERS = [7, 15, 30]; // return tab: pending longer than N days
const STATUS_LABEL = { onway: 'รอรับเข้า', complete: 'รับครบ', partial: 'รับบางส่วน', over: 'รับเกิน' };

function isIsoDate(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }

// WHERE for the dispatch side. sender/receiver/invoice come from the client
// as LIKE filters, same behaviour as the other live views.
function buildDispatchWhere(q) {
  const where = ['documentDate >= ?', 'documentDate <= ?'];
  const params = [q.dateFrom, q.dateTo];
  if (q.sender) { where.push('sender LIKE ?'); params.push(`%${q.sender}%`); }
  if (q.receiver) { where.push('receiver LIKE ?'); params.push(`%${q.receiver}%`); }
  if (q.invoice) { where.push('invoice LIKE ?'); params.push(`%${q.invoice}%`); }
  if (q.route === 'ret') { where.push('receiver = ?'); params.push(RETURN_RECEIVER); }
  if (q.route === 'tf') {
    where.push('receiver <> ?', 'sender <> ?');
    params.push(RETURN_RECEIVER, WAREHOUSE_SENDER);
  }
  return { whereSql: `WHERE ${where.join(' AND ')}`, params };
}

function buildStatusQuery(q) {
  const d = buildDispatchWhere(q);
  const rKeys = MATCH_BY_RECEIVER ? 'invoice, receiver' : 'invoice';
  const joinOn = MATCH_BY_RECEIVER
    ? 'r.invoice = d.invoice AND r.receiver = d.receiver'
    : 'r.invoice = d.invoice';

  const sql = `
    SELECT
      d.invoice, d.sender, d.receiver, d.bookedDate, d.documentDate,
      d.pair, d.accessories, d.totalAmount,
      r.pair         AS rcvPair,
      r.accessories  AS rcvAccessories,
      r.totalAmount  AS rcvAmount,
      r.receiveCount AS receiveCount,
      r.firstReceived AS firstReceived,
      r.lastReceived  AS lastReceived
    FROM (
      SELECT
        invoice, receiver,
        MIN(sender)       AS sender,
        MIN(bookedDate)   AS bookedDate,
        MIN(documentDate) AS documentDate,
        SUM(CASE WHEN isFootware = 1 THEN items ELSE 0 END) AS pair,
        SUM(CASE WHEN isFootware = 0 THEN items ELSE 0 END) AS accessories,
        SUM(amount) AS totalAmount
      FROM \`dispatch\`
      ${d.whereSql}
      GROUP BY invoice, receiver
    ) d
    LEFT JOIN (
      SELECT
        ${rKeys},
        SUM(CASE WHEN isFootware = 1 THEN items ELSE 0 END) AS pair,
        SUM(CASE WHEN isFootware = 0 THEN items ELSE 0 END) AS accessories,
        SUM(amount) AS totalAmount,
        COUNT(DISTINCT bookedDate) AS receiveCount,
        MIN(documentDate) AS firstReceived,
        MAX(documentDate) AS lastReceived
      FROM \`receiving\`
      WHERE documentDate >= DATE_SUB(?, INTERVAL ${RECEIVE_LOOKBACK_DAYS} DAY)
        AND invoice IN (SELECT DISTINCT invoice FROM \`dispatch\` ${d.whereSql})
      GROUP BY ${rKeys}
    ) r ON ${joinOn}
    ORDER BY d.documentDate DESC, d.invoice DESC
    LIMIT ${ROW_CAP + 1}
  `;
  return { sql, params: [...d.params, q.dateFrom, ...d.params] };
}

// Pure function (unit-testable): raw joined row → row with status + diffs.
function classify(row, today) {
  const sentPair = Number(row.pair) || 0;
  const sentAcc = Number(row.accessories) || 0;
  const received = row.rcvPair !== null && row.rcvPair !== undefined;
  const rcvPair = received ? Number(row.rcvPair) || 0 : 0;
  const rcvAcc = received ? Number(row.rcvAccessories) || 0 : 0;

  let status;
  if (!received) status = 'onway';
  else if (rcvPair > sentPair || rcvAcc > sentAcc) status = 'over';
  else if (rcvPair === sentPair && rcvAcc === sentAcc) status = 'complete';
  else status = 'partial';

  const docDate = String(row.documentDate || '').slice(0, 10);
  return {
    ...row,
    status,
    statusLabel: STATUS_LABEL[status],
    rcvPair: received ? rcvPair : null,
    rcvAccessories: received ? rcvAcc : null,
    diffPair: received ? rcvPair - sentPair : null,
    diffAccessories: received ? rcvAcc - sentAcc : null,
    receiveCount: received ? Number(row.receiveCount) || 0 : 0,
    daysOpen: status === 'onway' && docDate ? daysBetween(docDate, today) : null,
  };
}

function summarize(rows) {
  const s = {};
  for (const k of Object.keys(STATUS_LABEL)) s[k] = { count: 0, pair: 0, accessories: 0, totalAmount: 0 };
  for (const r of rows) {
    const b = s[r.status];
    b.count++;
    b.pair += Number(r.pair) || 0;
    b.accessories += Number(r.accessories) || 0;
    b.totalAmount += Number(r.totalAmount) || 0;
  }
  return s;
}

// Daily totals of what was sent (all statuses) inside the selected date range.
function dailySummary(rows) {
  const days = new Map();
  for (const r of rows) {
    const date = String(r.documentDate || '').slice(0, 10);
    const d = days.get(date) || { date, invoiceCount: 0, pair: 0, accessories: 0, totalAmount: 0 };
    d.invoiceCount++;
    d.pair += Number(r.pair) || 0;
    d.accessories += Number(r.accessories) || 0;
    d.totalAmount += Number(r.totalAmount) || 0;
    days.set(date, d);
  }
  return [...days.values()].sort((a, b) => b.date.localeCompare(a.date));
}

function toDateStr(v) {
  if (v instanceof Date) {
    const y = v.getFullYear(), m = String(v.getMonth() + 1).padStart(2, '0'), d = String(v.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return v;
}
function normalizeDates(row) {
  for (const k of ['bookedDate', 'documentDate', 'firstReceived', 'lastReceived']) row[k] = toDateStr(row[k]);
  return row;
}

function daysAgo(today, n) {
  const d = new Date(today + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

// ── Return receipts that exist only in stockmovement (doc = 'R') ──────────
function buildMovementReceiptQuery(dateFrom) {
  const sql = `
    SELECT invoice, receiver,
      SUM(pair) AS pair, SUM(accessories) AS accessories, SUM(totalAmount) AS totalAmount,
      COUNT(DISTINCT bookedDate) AS receiveCount,
      MIN(documentDate) AS firstReceived, MAX(documentDate) AS lastReceived
    FROM \`stockmovement\`
    WHERE doc = 'R' AND receiver = ?
      AND documentDate >= DATE_SUB(?, INTERVAL ${RECEIVE_LOOKBACK_DAYS} DAY)
    GROUP BY invoice, receiver`;
  return { sql, params: [RETURN_RECEIVER, dateFrom] };
}

const needsMovement = r => String(r.receiver) === RETURN_RECEIVER && (r.rcvPair === null || r.rcvPair === undefined);

// Pure function: fills the received columns of rows that `receiving` missed.
function mergeMovementReceipts(raw, receipts) {
  const byKey = new Map(receipts.map(m => [`${m.invoice}|${m.receiver}`, m]));
  return raw.map(r => {
    const m = needsMovement(r) && byKey.get(`${r.invoice}|${r.receiver}`);
    if (!m) return r;
    return {
      ...r,
      rcvPair: Number(m.pair) || 0, rcvAccessories: Number(m.accessories) || 0, rcvAmount: m.totalAmount,
      receiveCount: m.receiveCount, firstReceived: m.firstReceived, lastReceived: m.lastReceived,
      receivedFrom: 'stockmovement',
    };
  });
}

async function fetchRows(getPool, q, today) {
  const { sql, params } = buildStatusQuery(q);
  const [raw] = await getPool().query({ sql, timeout: QUERY_TIMEOUT_MS }, params);
  let merged = raw.slice(0, ROW_CAP);
  if (merged.some(needsMovement)) {
    try {
      const m = buildMovementReceiptQuery(q.dateFrom);
      const [receipts] = await getPool().query({ sql: m.sql, timeout: QUERY_TIMEOUT_MS }, m.params);
      merged = mergeMovementReceipts(merged, receipts);
    } catch (err) {
      // keep the page usable with `receiving` only
      console.error('[shipment-status] stockmovement lookup failed:', err);
    }
  }
  return {
    truncated: raw.length > ROW_CAP,
    rows: merged.map(normalizeDates).map(r => classify(r, today)),
  };
}

function registerShipmentStatus(app, getPool) {
  // ── List: one row per shipped invoice(+receiver) with status ──────────
  app.get('/api/shipment-status', async (req, res) => {
    const q = req.query;
    if (!isIsoDate(q.dateFrom) || !isIsoDate(q.dateTo)) {
      return res.status(400).json({ error: 'ต้องระบุ dateFrom และ dateTo (YYYY-MM-DD)' });
    }
    if (q.dateFrom > q.dateTo) return res.status(400).json({ error: 'dateFrom ต้องไม่เกิน dateTo' });
    if (daysBetween(q.dateFrom, q.dateTo) > MAX_RANGE_DAYS) {
      return res.status(400).json({ error: `เลือกช่วงวันที่ได้ไม่เกิน ${MAX_RANGE_DAYS} วัน` });
    }

    try {
      const today = toDateStr(new Date());
      const search = String(q.invoice || '').trim().length >= SEARCH_MIN_CHARS;
      const base = search ? { ...q, dateFrom: daysAgo(today, SEARCH_LOOKBACK_DAYS), dateTo: today } : q;
      const main = await fetchRows(getPool, base, today);
      let truncated = main.truncated;
      const summary = summarize(main.rows);
      const wanted = !search && q.status && STATUS_LABEL[q.status] ? q.status : null;
      let filtered = wanted ? main.rows.filter(r => r.status === wanted) : main.rows;

      let aging = null;
      // Return tab: pending documents must not drop out because of the date filter.
      if (q.route === 'ret' && !search) {
        // at least 180 days back, further if the selected range starts earlier
        const lookback = daysAgo(today, PENDING_LOOKBACK_DAYS);
        const old = await fetchRows(getPool,
          { ...q, dateFrom: q.dateFrom < lookback ? q.dateFrom : lookback, dateTo: today }, today);
        const pending = old.rows.filter(r => r.status === 'onway')
          .sort((x, y) => String(x.documentDate).localeCompare(String(y.documentDate)));
        summary.onway = summarize(pending).onway;
        truncated = truncated || old.truncated;
        if (wanted === 'onway') filtered = pending;
        aging = Object.fromEntries(AGE_FILTERS.map(n => [n, pending.filter(r => r.daysOpen > n).length]));
        const minDays = Number(q.minDays);
        if (wanted === 'onway' && AGE_FILTERS.includes(minDays)) filtered = pending.filter(r => r.daysOpen > minDays);
      }

      // SHIP-SORT: เรียงทั้งชุดก่อนตัดหน้า (คลิกหัวตาราง) — ค่าว่างอยู่ท้ายเสมอ
      if (SORT_KEYS.includes(q.sort)) {
        const dir = q.dir === 'desc' ? -1 : 1, k = q.sort;
        const blank = v => v === null || v === undefined || v === '';
        filtered = filtered.map((r, i) => [r, i]).sort((x, y) => {
          const a = x[0][k], b = y[0][k];
          if (blank(a) || blank(b)) return (blank(a) - blank(b)) || (x[1] - y[1]);
          const c = (typeof a === 'number' && typeof b === 'number') ? a - b
            : String(a).localeCompare(String(b), 'th', { numeric: true });
          return (c * dir) || (x[1] - y[1]);
        }).map(x => x[0]);
      }

      const page = Math.max(1, parseInt(q.page, 10) || 1);
      const pageSize = Math.min(500, Math.max(1, parseInt(q.pageSize, 10) || 100));
      const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

      res.json({
        rows, total: filtered.length, summary, truncated, aging,
        daily: dailySummary(main.rows), dailyTruncated: main.truncated,
        matchKey: MATCH_BY_RECEIVER ? 'invoice+receiver' : 'invoice',
      });
    } catch (err) {
      console.error('[GET /api/shipment-status] failed:', err);
      res.status(500).json({ error: 'Query failed — see server log' });
    }
  });

  // ── Diagnose: is the data fit for this join? (read-only checks) ───────
  // 1) indexes on invoice/documentDate  2) top senders per table
  // 3) match rate for shipments 30–44 days old (should be mostly received)
  app.get('/api/shipment-status/diagnose', async (req, res) => {
    const pool = getPool();
    const run = (sql, params = []) => pool.query({ sql, timeout: QUERY_TIMEOUT_MS }, params).then(([r]) => r);
    try {
      const indexCols = async (t) => [...new Set((await run(`SHOW INDEX FROM \`${t}\``)).map(i => i.Column_name))];
      const topSenders = (t) => run(`
        SELECT sender, COUNT(DISTINCT invoice) AS invoices
        FROM \`${t}\`
        WHERE documentDate >= CURDATE() - INTERVAL 30 DAY
        GROUP BY sender ORDER BY invoices DESC LIMIT 10`);

      const [dIdx, rIdx, dTop, rTop] = await Promise.all([
        indexCols('dispatch'), indexCols('receiving'), topSenders('dispatch'), topSenders('receiving'),
      ]);

      const [match] = await run(`
        SELECT
          COUNT(*) AS total,
          SUM(ri.invoice IS NOT NULL) AS matchInvoice,
          SUM(rr.invoice IS NOT NULL) AS matchInvoiceReceiver
        FROM (
          SELECT invoice, MIN(receiver) AS receiver
          FROM \`dispatch\`
          WHERE documentDate BETWEEN CURDATE() - INTERVAL 44 DAY AND CURDATE() - INTERVAL 30 DAY
          GROUP BY invoice
        ) d
        LEFT JOIN (
          SELECT DISTINCT invoice FROM \`receiving\`
          WHERE documentDate >= CURDATE() - INTERVAL 60 DAY
        ) ri ON ri.invoice = d.invoice
        LEFT JOIN (
          SELECT DISTINCT invoice, receiver FROM \`receiving\`
          WHERE documentDate >= CURDATE() - INTERVAL 60 DAY
        ) rr ON rr.invoice = d.invoice AND rr.receiver = d.receiver`);

      const total = Number(match.total) || 0;
      const pct = (n) => (total ? Math.round((Number(n) / total) * 1000) / 10 : null);
      res.json({
        indexes: { dispatch: dIdx, receiving: rIdx },
        topSenders: { dispatch: dTop, receiving: rTop },
        matchRate: {
          window: 'ใบส่งอายุ 30–44 วัน',
          total,
          invoicePct: pct(match.matchInvoice),
          invoiceReceiverPct: pct(match.matchInvoiceReceiver),
        },
        matchKey: MATCH_BY_RECEIVER ? 'invoice+receiver' : 'invoice',
      });
    } catch (err) {
      console.error('[GET /api/shipment-status/diagnose] failed:', err);
      res.status(500).json({ error: 'Diagnose failed — see server log' });
    }
  });
}

module.exports = registerShipmentStatus;
module.exports.classify = classify;
module.exports.summarize = summarize;
module.exports.mergeMovementReceipts = mergeMovementReceipts;
