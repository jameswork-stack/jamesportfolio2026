import { useEffect, useMemo, useRef, useState } from "react";
import { LayoutDashboard, X, ShoppingCart, Package } from "lucide-react";
import "./BusinessDashboardDemo.css";

const SAMPLE_YEAR = 2026;
const FIRST_DATE = `${SAMPLE_YEAR}-01-01`;
const LAST_DATE = `${SAMPLE_YEAR}-12-31`;
const currency = new Intl.NumberFormat("en-PH", {
  style: "currency", currency: "PHP", maximumFractionDigits: 0,
});
const shortDate = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en-PH", { month: "short", timeZone: "UTC" });
const displayDate = (date) => shortDate.format(new Date(`${date}T00:00:00Z`));

// Fixed synthetic daily records: no database, randomness, or live payments.
export function createSampleRecords(year = SAMPLE_YEAR) {
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  const records = [];
  for (let timestamp = start, day = 0; timestamp < end; timestamp += 86400000, day++) {
    const date = new Date(timestamp);
    const month = date.getUTCMonth();
    const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
    const trend = [0, 450, 700, 520, 950, 850, 1300, 1050, 1500, 1200, 1750, 2400][month];
    const revenue = 4200 + trend + (weekend ? 1500 : 0) + ((day * 761 + 113) % 2350);
    const cogs = Math.round(revenue * (0.33 + ((day * 7) % 8) / 100));
    const expense = 1250 + ((day * 137 + 59) % 650);
    records.push({ date: date.toISOString().slice(0, 10), revenue, cogs, expense });
  }
  return records;
}

const records = createSampleRecords();

export function filterByDate(data, from, to) {
  if (!from || !to || from > to) return [];
  return data.filter((row) => row.date >= from && row.date <= to);
}

export function summarize(data) {
  const totals = data.reduce((sum, row) => ({
    revenue: sum.revenue + row.revenue,
    cogs: sum.cogs + row.cogs,
    expense: sum.expense + row.expense,
  }), { revenue: 0, cogs: 0, expense: 0 });
  const grossProfit = totals.revenue - totals.cogs;
  return { ...totals, grossProfit, netProfit: grossProfit - totals.expense };
}

export function groupSales(data) {
  const daily = data.length <= 31;
  const groups = new Map();
  for (const row of data) {
    const key = daily ? row.date : row.date.slice(0, 7);
    groups.set(key, (groups.get(key) || 0) + row.revenue);
  }
  return Array.from(groups, ([key, revenue]) => ({
    key, revenue, label: daily
      ? displayDate(key)
      : monthName.format(new Date(`${key}-01T00:00:00Z`)),
  }));
}

function chartScale(maximum) {
  if (!maximum) return 100;
  const magnitude = Math.pow(10, Math.floor(Math.log10(maximum / 4)));
  const step = Math.ceil((maximum / 4) / magnitude) * magnitude;
  return step * 4;
}

function compactPeso(value) {
  if (value >= 1000000) return `₱${Number((value / 1000000).toFixed(1))}M`;
  if (value >= 1000) return `₱${Number((value / 1000).toFixed(1))}k`;
  return currency.format(value);
}

function SalesChart({ data }) {
  const [activeKey, setActiveKey] = useState(null);
  const max = chartScale(Math.max(0, ...data.map((d) => d.revenue)));
  const selected = data.find((d) => d.key === activeKey);

  if (data.length === 0) return <p className="business-demo-empty">No sales records for the selected dates.</p>;

  return (
    <>
      <div className="business-demo-chart-detail" aria-live="polite">
        {selected ? <><strong>{selected.label}</strong><span>{currency.format(selected.revenue)} revenue</span></>
          : <span>Select a bar to see the exact revenue.</span>}
      </div>
      <div className="business-demo-chart-scroll">
        <div
          className="business-demo-chart"
          style={{ "--chart-min-width": `${Math.max(300, data.length * 45)}px`, "--chart-columns": data.length }}
          aria-label="Revenue bar chart"
        >
          <div className="business-demo-axis" aria-hidden="true">
            {[4, 3, 2, 1, 0].map((n) => <span key={n}>{compactPeso(max * n / 4)}</span>)}
          </div>
          <div className="business-demo-chart-area">
            <div className="business-demo-gridlines" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((n) => <i key={n} />)}
            </div>
            <div className="business-demo-bars">
              {data.map((point) => (
                <div className="business-demo-bar-column" key={point.key}>
                  <button
                    type="button"
                    className="business-demo-bar"
                    style={{ "--bar-height": `${point.revenue / max * 100}%` }}
                    aria-label={`${point.label}, revenue ${currency.format(point.revenue)}`}
                    title={`${point.label}: ${currency.format(point.revenue)}`}
                    aria-pressed={activeKey === point.key}
                    onClick={() => setActiveKey(point.key)}
                    onFocus={() => setActiveKey(point.key)}
                  />
                </div>
              ))}
            </div>
            <div className="business-demo-x-labels" aria-hidden="true">
              {data.map((point) => <span key={point.key}>{point.label}</span>)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function BusinessDashboardDemo({ onClose }) {
  const dialogRef = useRef(null);
  const [from, setFrom] = useState(FIRST_DATE);
  const [to, setTo] = useState(LAST_DATE);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  const validRange = Boolean(from && to && from >= FIRST_DATE && to <= LAST_DATE && from <= to);
  const selected = useMemo(() => validRange ? filterByDate(records, from, to) : [], [from, to, validRange]);
  const totals = useMemo(() => summarize(selected), [selected]);
  const sales = useMemo(() => groupSales(selected), [selected]);

  function close() {
    dialogRef.current?.close();
    onClose();
  }

  function resetRange() {
    setFrom(FIRST_DATE);
    setTo(LAST_DATE);
  }

  const cards = [
    { label: "Revenue", value: totals.revenue, note: "Total sales", tone: "blue", icon: ShoppingCart },
    { label: "COGS", value: totals.cogs, note: "Cost of goods sold", tone: "amber", icon: Package },
    { label: "Gross Profit", value: totals.grossProfit, note: "Revenue − COGS", tone: "teal" },
    { label: "Expense", value: totals.expense, note: "Operating expenses", tone: "rose" },
    { label: "Net Profit", value: totals.netProfit, note: "Gross profit − expense", tone: "green" },
  ];

  return (
    <dialog ref={dialogRef} className="business-demo-dialog" aria-labelledby="business-demo-title" onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className="business-demo-shell">
        <header className="business-demo-header">
          <span className="business-demo-header-icon"><LayoutDashboard size={23} aria-hidden="true" /></span>
          <div className="business-demo-heading">
            <h2 id="business-demo-title">Business Dashboard</h2>
            <p>Sample business data · January–December {SAMPLE_YEAR}</p>
          </div>
          <button type="button" className="business-demo-close" onClick={close} aria-label="Close business dashboard"><X size={21} /></button>
        </header>
        <div className="business-demo-body">
          <section className="business-demo-filters" aria-label="Date range filters">
            <div className="business-demo-filter-heading">
              <h3>Financial Overview</h3>
              <span>{validRange ? `${selected.length} days of sample records` : "Select a valid date range"}</span>
            </div>
            <div className="business-demo-date-fields">
              <label>From<input type="date" min={FIRST_DATE} max={LAST_DATE} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
              <label>To<input type="date" min={FIRST_DATE} max={LAST_DATE} value={to} onChange={(e) => setTo(e.target.value)} /></label>
              <button type="button" className="business-demo-reset" onClick={resetRange}>Full Year</button>
            </div>
          </section>
          {!validRange && <p className="business-demo-error" role="alert">Choose a From and To date within {SAMPLE_YEAR}. From must be on or before To.</p>}
          <div className="business-demo-metrics" aria-live="polite">
            {cards.map(({ label, value, note, tone, icon: Icon }) => (
              <article className={`business-demo-metric business-demo-metric-${tone}`} key={label}>
                <div className="business-demo-metric-label"><span>{label}</span>{Icon && <Icon size={16} aria-hidden="true" />}</div>
                <strong>{validRange ? currency.format(value) : "—"}</strong>
                <p>{note}</p>
              </article>
            ))}
          </div>
          <section className="business-demo-sales">
            <div className="business-demo-sales-heading">
              <div>
                <h3>Sales Overview</h3>
                <p>{selected.length <= 31 ? "Daily" : "Monthly"} revenue for the selected date range</p>
              </div>
              <span className="business-demo-legend"><i /> Revenue</span>
            </div>
            <SalesChart data={sales} />
          </section>
          <p className="business-demo-note">All records are fictional. Net profit is calculated as revenue minus COGS and operating expenses. No Firestore data is accessed.</p>
        </div>
      </div>
    </dialog>
  );
}
