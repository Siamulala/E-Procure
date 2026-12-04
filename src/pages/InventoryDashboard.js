import React, { useMemo, useRef, useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import PrintHeader from "../components/PrintHeader";
import ActionMenu from "../components/ActionMenu";
import html2canvas from "html2canvas";
import { useInventory } from "../contexts/InventoryContext";
import { formatKsh } from "../utils/currency";
import { chartColor, getTheme } from "../utils/themes";
import { addWatermarkToCanvas, addWatermarkToPdf } from "../utils/companyBrand";
import "../styles/Pages.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const COLORS = ["#2563eb", "#0f766e", "#d97706", "#7c3aed", "#db2777", "#0891b2"];
const COMPARED_ITEMS = [
  { key: "xponRouters", name: "Xpon Routers" },
  { key: "dropCables", name: "Drop Cables" },
  { key: "adssCables", name: "Adss Cables" },
];
const ADSS_CORE_ITEMS = [
  { key: "adssCore8Quantity", core: 8, name: "ADSS 8 core" },
  { key: "adssCore12Quantity", core: 12, name: "ADSS 12 core" },
  { key: "adssCore24Quantity", core: 24, name: "ADSS 24 core" },
  { key: "adssCore48Quantity", core: 48, name: "ADSS 48 core" },
];
const chartTick = (value) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);
const formatPercent = (value) => new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(value);
const formatQuantity = (value) => new Intl.NumberFormat("en", { maximumFractionDigits: 3 }).format(value);
const isAdssCableRecord = (record, itemCategories) => /\badss\b/i.test(
  `${record.item || ""} ${record.sku || ""} ${record.category || itemCategories.get(record.itemId) || ""}`
);
const getAdssCoreCount = (record, itemCategories) => {
  const match = `${record.item || ""} ${record.sku || ""} ${record.category || itemCategories.get(record.itemId) || ""}`.match(
    /\b(8|12|24|48)\s*-?\s*cores?\b|\b(8|12|24|48)\s*c\b|\bcore\s*(8|12|24|48)\b/i
  );
  return Number(match?.[1] || match?.[2] || match?.[3]) || 0;
};
const matchesComparedItem = (record, item, itemCategories) => {
  const name = String(record.item || "");
  const isRouter = /\bxpon\b/i.test(name) && /\brouters?\b/i.test(name);
  const isDropCable = /\bdrop\b/i.test(name) && /\bcables?\b/i.test(name);
  if (item.key === "xponRouters") return isRouter;
  if (item.key === "dropCables") return isDropCable;
  return !isRouter && !isDropCable && isAdssCableRecord(record, itemCategories);
};
const getQuantityComparisonItem = (record, itemCategories) => {
  if (!isAdssCableRecord(record, itemCategories)) return undefined;
  const core = getAdssCoreCount(record, itemCategories);
  return ADSS_CORE_ITEMS.find((item) => item.core === core);
};

const CategoryTooltip = ({ active, payload, formatKsh, formatPercent }) => {
  if (active && payload && payload[0]) {
    const data = payload[0].payload;
    return (
      <div style={{ backgroundColor: "#f9fafb", padding: "10px", border: "1px solid #d1d5db", borderRadius: "4px" }}>
        <p style={{ margin: "0 0 5px 0", fontWeight: 600 }}>{data.name}</p>
        <p style={{ margin: "0 0 3px 0", fontSize: "0.9em", color: "#374151" }}>Amount: {formatKsh(data.total, true)}</p>
        <p style={{ margin: 0, fontSize: "0.9em", color: "#374151" }}>Percentage: <strong>{formatPercent(data.percentage)}%</strong></p>
      </div>
    );
  }
  return null;
};

export default function InventoryDashboard({ theme = "white" }) {
  const surface = getTheme(theme).surface;
  const chartColors = useMemo(() => COLORS.map((color) => chartColor(color, surface)), [surface]);
  const comparisonColor = chartColor("#a5b4fc", surface);
  const { items, suppliers, purchaseTransactions, stockMovements } = useInventory();
  const currentYear = String(new Date().getFullYear());
  const years = [...new Set([currentYear, ...purchaseTransactions.map((row) => row.date.slice(0, 4)), ...stockMovements.map((row) => row.date.slice(0, 4))])]
    .filter((year) => /^\d{4}$/.test(year)).sort((a, b) => b.localeCompare(a));
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState("");
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const dashboardRef = useRef(null);

  const period = month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
  const periodPrefix = month ? `${year}-${month}-` : `${year}-`;
  const itemCategories = new Map(items.map((item) => [item.id, item.category]));
  const supplierIdsByName = new Map();
  const rememberSupplierName = (name, id) => {
    const key = String(name || "").trim().toLowerCase();
    if (!key || !id) return;
    if (!supplierIdsByName.has(key)) supplierIdsByName.set(key, new Set());
    supplierIdsByName.get(key).add(id);
  };
  suppliers.forEach((supplier) => rememberSupplierName(supplier.name, supplier.id));
  purchaseTransactions.forEach((row) => rememberSupplierName(row.supplier, row.supplierId));
  const supplierKey = (row) => {
    if (row.supplierId) return `id:${row.supplierId}`;
    const name = String(row.supplier || "").trim().toLowerCase();
    const ids = supplierIdsByName.get(name);
    return ids?.size === 1 ? `id:${[...ids][0]}` : `name:${name}`;
  };
  const supplierOptions = new Map(suppliers.map((supplier) => [
    `id:${supplier.id}`, `${supplier.name}${supplier.archived ? " (Archived)" : ""} (${supplier.id})`,
  ]));
  purchaseTransactions.forEach((row) => {
    const key = supplierKey(row);
    if (!supplierOptions.has(key)) {
      const name = row.supplier || "Unspecified supplier";
      supplierOptions.set(key, row.supplierId ? `${name} (${row.supplierId})` : `${name} (unlinked)`);
    }
  });
  if (selectedSupplier && !supplierOptions.has(selectedSupplier)) {
    supplierOptions.set(selectedSupplier, "Selected supplier (no longer available)");
  }
  const supplierLabel = selectedSupplier ? supplierOptions.get(selectedSupplier) : "All suppliers";
  const matchesSupplier = (row) => !selectedSupplier || supplierKey(row) === selectedSupplier;
  const purchases = purchaseTransactions.filter((row) => row.date.startsWith(periodPrefix) && matchesSupplier(row));
  const materialKey = (row) => row.itemId
    ? `id:${row.itemId}`
    : `unlinked:${JSON.stringify([String(row.item || "").trim().toLowerCase(), String(row.sku || "").trim().toLowerCase()])}`;
  const materialOptions = new Map(items.map((item) => [`id:${item.id}`, `${item.name}${item.sku ? ` (${item.sku})` : ""} [${item.id}]`]));
  purchaseTransactions.forEach((row) => {
    const key = materialKey(row);
    if (!materialOptions.has(key)) materialOptions.set(key, `${row.item || "Unspecified item"}${row.sku ? ` (${row.sku})` : ""}${row.itemId ? ` [${row.itemId}]` : " (unlinked)"}`);
  });
  if (selectedMaterial && !materialOptions.has(selectedMaterial)) materialOptions.set(selectedMaterial, "Selected item (no longer available)");
  const materialPurchases = purchases.filter((row) => !selectedMaterial || materialKey(row) === selectedMaterial);
  const materialMonthly = MONTHS.map((name, index) => {
    const prefix = `${year}-${String(index + 1).padStart(2, "0")}-`;
    return { month: name, total: materialPurchases.filter((row) => row.date.startsWith(prefix)).reduce((sum, row) => sum + Number(row.total), 0) };
  }).filter((_, index) => !month || index + 1 === Number(month));
  // Top 5 materials by total expenditure
  const topMaterials = Array.from(purchases.reduce((acc, row) => {
    const key = materialKey(row);
    const name = materialOptions.get(key) || row.item || "Unspecified";
    acc.set(key, (acc.get(key) || 0) + Number(row.total));
    return acc;
  }, new Map()).entries())
    .map(([key, total]) => ({ key, name: materialOptions.get(key) || "Unknown", total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);
  const comparedItemRecords = stockMovements
    .filter((movement) => movement.movementType === "in"
      && movement.isPurchase
      && movement.date.startsWith(periodPrefix)
      && matchesSupplier(movement)
      && COMPARED_ITEMS.some((item) => matchesComparedItem(movement, item, itemCategories)))
    .sort((a, b) => b.date.localeCompare(a.date) || String(a.item).localeCompare(String(b.item)));
  const quantityComparisonRecords = stockMovements
    .filter((movement) => movement.movementType === "in"
      && movement.isPurchase
      && movement.date.startsWith(periodPrefix)
      && matchesSupplier(movement)
      && getQuantityComparisonItem(movement, itemCategories))
    .sort((a, b) => b.date.localeCompare(a.date) || String(a.item).localeCompare(String(b.item)));
  const previousYear = String(Number(year) - 1);
  const previousPurchases = Number(previousYear) >= 2026
    ? purchaseTransactions.filter((row) => row.date.startsWith(month ? `${previousYear}-${month}-` : `${previousYear}-`) && matchesSupplier(row))
    : [];
  const hasPreviousPurchases = previousPurchases.length > 0;
  const annualTotal = purchases.reduce((sum, row) => sum + Number(row.total), 0);
  const monthly = MONTHS.map((month, index) => {
    const monthKey = `${year}-${String(index + 1).padStart(2, "0")}`;
    const rows = purchases.filter((row) => row.date.startsWith(`${monthKey}-`));
    return {
      month,
      total: rows.reduce((sum, row) => sum + Number(row.total), 0),
      previous: previousPurchases.filter((row) => row.date.startsWith(`${previousYear}-${String(index + 1).padStart(2, "0")}-`))
        .reduce((sum, row) => sum + Number(row.total), 0),
      ...Object.fromEntries(COMPARED_ITEMS.map((item) => [
        item.key,
        comparedItemRecords
          .filter((row) => row.date.startsWith(`${monthKey}-`)
            && matchesComparedItem(row, item, itemCategories))
          .reduce((sum, row) => sum + Number(row.quantity) * Number(row.unitCost), 0),
      ])),
      ...Object.fromEntries(ADSS_CORE_ITEMS.map(({ key }) => [
        key,
        quantityComparisonRecords
          .filter((row) => row.date.startsWith(`${monthKey}-`)
            && getQuantityComparisonItem(row, itemCategories)?.key === key)
          .reduce((sum, row) => sum + Number(row.quantity), 0),
      ])),
    };
  });
  const visibleMonthly = month ? monthly.filter((_, index) => index + 1 === Number(month)) : monthly;
  const adssCoreQuantityTotals = ADSS_CORE_ITEMS.map((item) => ({
    ...item,
    total: monthly.reduce((sum, row) => sum + row[item.key], 0),
  }));
  const topAdssCore = adssCoreQuantityTotals.reduce(
    (top, item) => item.total > top.total ? item : top,
    adssCoreQuantityTotals[0]
  );
  const supplierTotals = new Map();
  purchases.forEach((row) => {
    const key = supplierKey(row);
    supplierTotals.set(key, (supplierTotals.get(key) || 0) + Number(row.total));
  });
  const supplierData = [...supplierTotals].map(([key, total]) => ({ key, name: supplierOptions.get(key), total })).sort((a, b) => b.total - a.total);
  const categoryTotals = new Map();
  purchases.forEach((row) => categoryTotals.set(row.category, (categoryTotals.get(row.category) || 0) + Number(row.total)));
  const categoryData = [...categoryTotals]
    .map(([name, total]) => ({
      name,
      total,
      percentage: annualTotal > 0 ? (total / annualTotal) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const itemTotals = COMPARED_ITEMS.map((item) => ({
    ...item,
    total: monthly.reduce((sum, row) => sum + row[item.key], 0),
  }));
  const comparedItemTotal = itemTotals.reduce((sum, item) => sum + item.total, 0);
  const topItem = itemTotals.reduce((top, item) => item.total > top.total ? item : top, itemTotals[0]);
  const peakMonth = visibleMonthly.reduce((peak, row) => row.total > peak.total ? row : peak, visibleMonthly[0]);
  const peakItemMonth = visibleMonthly.reduce((peak, row) => row[topItem.key] > peak[topItem.key] ? row : peak, visibleMonthly[0]);
  const topSupplier = supplierData[0];

  const captureDashboard = async () => {
    const element = dashboardRef.current;
    if (!element) throw new Error("Dashboard is not available");
    return html2canvas(element, {
      backgroundColor: "#ffffff",
      scale: 1.5,
      useCORS: true,
      logging: false,
      onclone: (clonedDoc) => {
        clonedDoc.querySelectorAll(".no-print").forEach((node) => {
          node.style.display = "none";
        });
      },
    });
  };

  const copyDashboard = async () => {
    try {
      const canvas = await captureDashboard();
      await addWatermarkToCanvas(canvas);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (blob && navigator.clipboard && typeof window.ClipboardItem === "function") {
        await navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]);
        alert("Dashboard copied to clipboard.");
      } else {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = `dashboard-${new Date().toISOString().slice(0, 10)}.png`;
        link.click();
        alert("Clipboard images are not supported here — the dashboard was downloaded as a PNG instead.");
      }
    } catch (error) {
      alert(`Could not copy the dashboard: ${error.message}`);
    }
  };

  const downloadDashboard = async () => {
    try {
      const root = dashboardRef.current;
      if (!root) throw new Error("Dashboard is not available");
      const { jsPDF } = await import("jspdf");

      const PAGE_W = 1120;
      const PAGE_H = 760;
      const MARGIN = 24;
      const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: [PAGE_W, PAGE_H] });

      const targets = [];
      const header = root.querySelector(".print-header");
      const kpis = root.querySelector(".procurement-dashboard__kpis");
      if (header) targets.push(header);
      if (kpis) targets.push(kpis);
      root.querySelectorAll(".procurement-dashboard__chart").forEach((chart) => targets.push(chart));
      if (!targets.length) targets.push(root);

      let first = true;
      for (const target of targets) {
        const canvas = await html2canvas(target, {
          backgroundColor: "#ffffff",
          scale: 1.5,
          useCORS: true,
          logging: false,
          onclone: (clonedDoc) => {
            clonedDoc.querySelectorAll(".no-print").forEach((node) => {
              node.style.display = "none";
            });
          },
        });
        await addWatermarkToCanvas(canvas);
        if (!first) pdf.addPage([PAGE_W, PAGE_H], "landscape");
        const availW = PAGE_W - MARGIN * 2;
        const availH = PAGE_H - MARGIN * 2;
        const scale = Math.min(availW / canvas.width, availH / canvas.height);
        const width = canvas.width * scale;
        const height = canvas.height * scale;
        pdf.addImage(canvas.toDataURL("image/png"), "PNG", (PAGE_W - width) / 2, (PAGE_H - height) / 2, width, height);
        first = false;
      }
      await addWatermarkToPdf(pdf);
      pdf.save(`dashboard-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      alert(`Could not download the dashboard: ${error.message}`);
    }
  };

  const shareDashboard = async () => {
    try {
      const canvas = await captureDashboard();
      await addWatermarkToCanvas(canvas);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      const file = blob
        ? new File([blob], `dashboard-${new Date().toISOString().slice(0, 10)}.png`, { type: "image/png" })
        : null;
      if (file && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Dashboard Report", text: "Check out this dashboard" });
        return;
      }
    } catch (error) {
      // Fall back to link sharing below if file sharing is unavailable or cancelled.
    }
    const shareData = { title: "Dashboard Report", text: "Check out this dashboard" };
    if (navigator.share) {
      navigator.share(shareData).catch(() => {});
    } else if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).then(() => alert("Dashboard link copied!")).catch(() => alert("Share not supported"));
    } else {
      alert("Share not supported");
    }
  };

  const copyDashboardLink = () => {
    const url = window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(() => alert("Dashboard link copied!")).catch(() => alert(url));
    } else {
      alert(url);
    }
  };

  return (
    <div className="page-shell page-content procurement-dashboard" ref={dashboardRef}>
      <PrintHeader title="Dashboard" subtitle="Procurement and stock at a glance." />
      <section className="procurement-dashboard__toolbar">
        <div><p className="procurement-dashboard__eyebrow">PROCUREMENT OVERVIEW</p></div>
        <div className="procurement-dashboard__filters no-print">
          <label>Year <select className="input-field" value={year} onChange={(event) => setYear(event.target.value)}>{years.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label>Period <select className="input-field" value={month} onChange={(event) => setMonth(event.target.value)}><option value="">Annual</option>{MONTHS.map((name, index) => <option key={name} value={String(index + 1).padStart(2, "0")}>{name}</option>)}</select></label>
          <ActionMenu
            items={[
              { label: "Print", onClick: () => window.print() },
              { label: "Copy", onClick: copyDashboard },
              { label: "Download PDF", onClick: downloadDashboard },
              { label: "Copy link", onClick: copyDashboardLink },
              { label: "Share", onClick: shareDashboard },
            ]}
          />
        </div>
      </section>

      <div className="procurement-dashboard__kpis">
        <section className="page-card procurement-dashboard__kpi procurement-dashboard__kpi--primary">
          <p className="stat-title">{month ? "Monthly" : "Annual"} expenditure · {period}</p><strong className="procurement-dashboard__value">{formatKsh(annualTotal)}</strong>
        </section>
        <section className="page-card procurement-dashboard__kpi">
          <p className="stat-title">Xpon routers expenditure</p><strong className="procurement-dashboard__value">{formatKsh(itemTotals.find((item) => item.key === "xponRouters").total)}</strong>
        </section>
        <section className="page-card procurement-dashboard__kpi">
          <p className="stat-title">ADSS cables expenditure</p><strong className="procurement-dashboard__value">{formatKsh(itemTotals.find((item) => item.key === "adssCables").total)}</strong>
        </section>
        <section className="page-card procurement-dashboard__kpi">
          <p className="stat-title">Drop cables expenditure</p><strong className="procurement-dashboard__value">{formatKsh(itemTotals.find((item) => item.key === "dropCables").total)}</strong>
        </section>
      </div>

      <div className="procurement-dashboard__charts">
        <div className="procurement-dashboard__column">
        <section className="page-card procurement-dashboard__chart">
          <h2 className="panel-title">Monthly total expenditure</h2>
          {purchases.length || hasPreviousPurchases ? <div id="dashboard-chart-monthly-total" className="analytics-chart"><ResponsiveContainer width="100%" height="100%">
            {month
              ? <BarChart data={visibleMonthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis tickFormatter={chartTick} /><Tooltip formatter={(value) => formatKsh(value, true)} /><Legend /><Bar dataKey="total" name={year} fill={chartColors[0]} />{hasPreviousPurchases ? <Bar dataKey="previous" name={previousYear} fill={comparisonColor} /> : null}</BarChart>
              : <LineChart data={visibleMonthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis tickFormatter={chartTick} /><Tooltip formatter={(value) => formatKsh(value, true)} /><Legend /><Line type="monotone" dataKey="total" name={year} stroke={chartColors[0]} strokeWidth={3} />{hasPreviousPurchases ? <Line type="monotone" dataKey="previous" name={previousYear} stroke={comparisonColor} strokeDasharray="5 5" strokeWidth={3} /> : null}</LineChart>}
          </ResponsiveContainer></div> : <p className="panel-copy">No purchased stock in {period}.</p>}
          <div className="procurement-dashboard__insight">
            <strong>Purchase insight</strong>
            <p>{peakMonth.total > 0
              ? `${month ? `Purchase value in ${period} was` : `${peakMonth.month} was among the highest-spend months in ${year}, at`} ${formatKsh(peakMonth.total, true)}.${hasPreviousPurchases ? ` Recorded purchase value for the same month in ${previousYear} was ${formatKsh(peakMonth.previous, true)}.` : " No prior-year comparison is available."}`
              : `No purchase value was recorded in ${period}, so there is no peak spending month.`}</p>
          </div>
          <details><summary>Monthly values</summary><table className="data-table"><thead><tr><th>Month</th><th>{year}</th>{hasPreviousPurchases ? <th>{previousYear}</th> : null}</tr></thead><tbody>{visibleMonthly.map((row) => <tr key={row.month}><td>{row.month}</td><td>{formatKsh(row.total, true)}</td>{hasPreviousPurchases ? <td>{formatKsh(row.previous, true)}</td> : null}</tr>)}</tbody></table></details>
        </section>
        <section className="page-card procurement-dashboard__chart">
          <h2 className="panel-title">Monthly quantity purchased by item</h2>
          {quantityComparisonRecords.length ? <div id="dashboard-chart-quantity" className="analytics-chart"><ResponsiveContainer width="100%" height="100%">
            {month
              ? <BarChart data={adssCoreQuantityTotals}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis tickFormatter={formatQuantity} /><Tooltip formatter={(value) => formatQuantity(Number(value))} /><Bar dataKey="total" name="Quantity">{adssCoreQuantityTotals.map((item, index) => <Cell key={item.key} fill={chartColors[index + 2]} />)}</Bar></BarChart>
              : <LineChart data={visibleMonthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis tickFormatter={formatQuantity} /><Tooltip formatter={(value) => formatQuantity(Number(value))} /><Legend />{ADSS_CORE_ITEMS.map((item, index) => <Line key={item.key} type="monotone" dataKey={item.key} name={item.name} stroke={chartColors[index + 2]} strokeWidth={3} />)}</LineChart>}
          </ResponsiveContainer></div> : <p className="panel-copy">No purchased comparison-item records in {period}.</p>}
          <div className="procurement-dashboard__insight">
            <strong>ADSS core quantity comparison</strong>
            <p>{quantityComparisonRecords.length && topAdssCore.total > 0
              ? `${topAdssCore.name} had the highest purchased quantity among these ADSS cable types in ${period}, at ${formatQuantity(topAdssCore.total)}.`
              : `No ADSS core cable purchase quantities were recorded in ${period}.`}</p>
          </div>
          {quantityComparisonRecords.length ? <details>
            <summary>Total ADSS quantities</summary>
            <table className="data-table" aria-label="Total purchased ADSS quantities by core">
              <thead><tr><th>ADSS cable type</th><th>Total quantity purchased</th></tr></thead>
              <tbody>{adssCoreQuantityTotals.map((item) => <tr key={item.key}><td>{item.name}</td><td>{formatQuantity(item.total)}</td></tr>)}</tbody>
            </table>
          </details> : null}
          {quantityComparisonRecords.length ? <details>
            <summary>Monthly quantities</summary>
            <table className="data-table" aria-label="Monthly item purchase quantities">
              <thead><tr><th>Month</th>{ADSS_CORE_ITEMS.map((item) => <th key={item.key}>{item.name}</th>)}</tr></thead>
              <tbody>{visibleMonthly.map((row) => <tr key={row.month}><td>{row.month}</td>{ADSS_CORE_ITEMS.map((item) => <td key={item.key}>{formatQuantity(row[item.key])}</td>)}</tr>)}</tbody>
            </table>
          </details> : null}
          <details>
            <summary>Comparison inventory records</summary>
            <table className="data-table" aria-label="Purchased comparison inventory records">
              <thead><tr><th>Date</th><th>Compared item</th><th>Inventory item</th><th>Quantity</th><th>UOM</th><th>Supplier</th></tr></thead>
              <tbody>
                {quantityComparisonRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.date}</td>
                    <td>{getQuantityComparisonItem(record, itemCategories)?.name}</td>
                    <td>{record.item}</td>
                    <td>{formatQuantity(Number(record.quantity))}</td>
                    <td>{record.uom}</td>
                    <td>{record.supplier || "—"}</td>
                  </tr>
                ))}
                {!quantityComparisonRecords.length ? <tr><td colSpan="6">No purchased comparison-item records in {period}.</td></tr> : null}
              </tbody>
            </table>
          </details>
        </section>
        <section className="page-card procurement-dashboard__chart">
          <h2 className="panel-title">Supplier expenditure</h2>
          <label className="no-print">Supplier <select className="input-field" value={selectedSupplier} onChange={(event) => setSelectedSupplier(event.target.value)}><option value="">All suppliers</option>{[...supplierOptions].map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
          <p className="panel-copy">{supplierLabel} · {period}. Supplier selection filters the entire dashboard.</p>
          {purchases.length ? <div id="dashboard-chart-supplier" className="analytics-chart"><ResponsiveContainer width="100%" height="100%">
            <BarChart data={visibleMonthly}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" /><YAxis tickFormatter={chartTick} /><Tooltip formatter={(value) => formatKsh(value, true)} /><Bar dataKey="total" name="Expenditure" fill={chartColors[0]} /></BarChart>
          </ResponsiveContainer></div> : <p className="panel-copy">No supplier expenditure in {period}.</p>}
          <div className="procurement-dashboard__insight">
            <strong>Supplier insight</strong>
            <p>{selectedSupplier && annualTotal > 0
              ? `${supplierLabel} accounted for ${formatKsh(annualTotal, true)} in ${period}.${month ? "" : ` ${peakMonth.month} was its highest-spend month at ${formatKsh(peakMonth.total, true)}.`}`
              : topSupplier && annualTotal > 0
                ? `${topSupplier.name || "Unspecified supplier"} was among the highest-value suppliers in ${period}, with ${formatKsh(topSupplier.total, true)} (${formatPercent(topSupplier.total / annualTotal * 100)}% of purchase value). Review this share when considering supplier concentration.`
              : `No supplier purchase value is available for ${period}.`}</p>
          </div>
          <details><summary>Monthly supplier values</summary><table className="data-table" aria-label="Monthly supplier expenditure"><thead><tr><th>Month</th><th>Expenditure</th></tr></thead><tbody>{visibleMonthly.map((row) => <tr key={row.month}><td>{row.month}</td><td>{formatKsh(row.total, true)}</td></tr>)}</tbody></table></details>
          {supplierData.length ? <details><summary>Supplier values</summary><table className="data-table"><thead><tr><th>Supplier</th><th>Total</th></tr></thead><tbody>{supplierData.map((row) => <tr key={row.key}><td>{row.name}</td><td>{formatKsh(row.total, true)}</td></tr>)}</tbody></table></details> : null}
          <details>
            <summary>Supplier inventory records</summary>
            <div className="table-scroll">
              <table className="data-table" aria-label="Supplier inventory records">
                <thead><tr><th>Date</th><th>Item</th><th>Supplier</th><th>Quantity</th><th>UOM</th><th>Unit cost</th><th>Amount</th></tr></thead>
                <tbody>
                  {[...purchases].sort((a, b) => b.date.localeCompare(a.date)).map((row) => (
                    <tr key={row.id}><td>{row.date}</td><td>{row.item}</td><td>{row.supplier || "—"}</td><td>{formatQuantity(Number(row.quantity))}</td><td>{row.uom}</td><td>{formatKsh(row.amount, true)}</td><td>{formatKsh(row.total, true)}</td></tr>
                  ))}
                  {!purchases.length ? <tr><td colSpan="7">No purchased inventory records in {period}.</td></tr> : null}
                </tbody>
              </table>
            </div>
          </details>
        </section>
        </div>
        <div className="procurement-dashboard__column">
        <section className="page-card procurement-dashboard__chart">
          <h2 className="panel-title">Monthly expenditure by item</h2>
          {comparedItemTotal > 0 ? <div id="dashboard-chart-item" className="analytics-chart"><ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={itemTotals} dataKey="total" nameKey="name" innerRadius="45%" outerRadius="75%">{itemTotals.map((item, index) => <Cell key={item.key} fill={chartColors[index]} />)}</Pie><Tooltip formatter={(value) => formatKsh(value, true)} /><Legend /></PieChart>
          </ResponsiveContainer></div> : <p className="panel-copy">No purchase value for these items in {period}.</p>}
          <table className="data-table" aria-label="Selected period item expenditure"><thead><tr><th>Item</th><th>Amount</th></tr></thead><tbody>{itemTotals.map((item) => <tr key={item.key}><td>{item.name}</td><td>{formatKsh(item.total, true)}</td></tr>)}</tbody></table>
          <div className="procurement-dashboard__insight">
            <strong>Item insight</strong>
            <p>{comparedItemTotal > 0
              ? `${topItem.name} had the highest expenditure among these items in ${period}, at ${formatKsh(topItem.total, true)}.${month ? "" : ` ${peakItemMonth.month} was its highest-spend month at ${formatKsh(peakItemMonth[topItem.key], true)}.`}`
              : `No purchase value is available for Xpon Routers, Drop Cables, or Adss Cables in ${period}.`}</p>
          </div>
          {comparedItemTotal > 0 ? <details><summary>Item monthly values</summary><table className="data-table"><thead><tr><th>Month</th>{COMPARED_ITEMS.map((item) => <th key={item.key}>{item.name}</th>)}</tr></thead><tbody>{visibleMonthly.map((row) => <tr key={row.month}><td>{row.month}</td>{COMPARED_ITEMS.map((item) => <td key={item.key}>{formatKsh(row[item.key], true)}</td>)}</tr>)}</tbody></table></details> : null}
          <details>
            <summary>Inventory records</summary>
            <table className="data-table" aria-label="Purchased inventory records">
              <thead><tr><th>Date</th><th>Item</th><th>Quantity</th><th>UOM</th><th>Supplier</th><th>Unit cost</th><th>Amount</th></tr></thead>
              <tbody>
                {comparedItemRecords.map((record) => {
                  return (
                    <tr key={record.id}>
                      <td>{record.date}</td>
                      <td>{record.item}</td>
                      <td>{record.quantity}</td>
                      <td>{record.uom}</td>
                      <td>{record.supplier || "—"}</td>
                      <td>{formatKsh(record.unitCost, true)}</td>
                      <td>{formatKsh(Number(record.quantity) * Number(record.unitCost), true)}</td>
                    </tr>
                  );
                })}
                {!comparedItemRecords.length ? <tr><td colSpan="7">No purchased inventory records for these items in {period}.</td></tr> : null}
              </tbody>
            </table>
          </details>
        </section>
        <section className="page-card procurement-dashboard__chart">
          <h2 className="panel-title">Purchase expenditure by category</h2>
          {annualTotal > 0 ? <div id="dashboard-chart-category" className="analytics-chart" style={{ height: Math.max(280, categoryData.length * 35) }}><ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={categoryData} dataKey="total" nameKey="name" outerRadius="75%">{categoryData.map((row, index) => <Cell key={row.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip content={<CategoryTooltip formatKsh={formatKsh} formatPercent={formatPercent} />} /><Legend /></PieChart>
          </ResponsiveContainer></div> : <p className="panel-copy">No category purchase value in {period}.</p>}
          <div className="procurement-dashboard__insight">
            <strong>Category insight</strong>
            <p>{categoryData.length && annualTotal > 0
              ? `${categoryData[0].name} was the highest-value category in ${period}, with ${formatKsh(categoryData[0].total, true)} (${formatPercent(categoryData[0].percentage)}% of purchase value).`
              : `No category purchase value is available for ${period}.`}</p>
          </div>
          {categoryData.length ? <details><summary>Category values</summary><table className="data-table"><thead><tr><th>Category</th><th>Total</th><th>Percentage</th></tr></thead><tbody>{categoryData.map((row) => <tr key={row.name}><td>{row.name}</td><td>{formatKsh(row.total, true)}</td><td style={{ textAlign: "right", fontWeight: 500 }}>{formatPercent(row.percentage)}%</td></tr>)}</tbody></table></details> : null}
        </section>
        <section className="page-card procurement-dashboard__chart" aria-labelledby="material-purchase-title">
          <h2 id="material-purchase-title" className="panel-title">Top 5 Materials Purchase</h2>
          <div className="no-print" style={{ marginBottom: "12px" }}>
            <label style={{ display: "inline-block", fontSize: "13px", fontWeight: "500", marginRight: "8px" }}>
              <select
                value={selectedMaterial}
                onChange={(event) => setSelectedMaterial(event.target.value)}
                className="input-field"
                style={{ width: "auto", minWidth: "220px" }}
              >
                <option value="">All materials</option>
                {Array.from(materialOptions.entries()).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>
          {topMaterials.length ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Material</th>
                    <th>Expenditure</th>
                  </tr>
                </thead>
                <tbody>
                  {topMaterials.map((row, index) => (
                    <tr key={row.key}>
                      <td>{index + 1}</td>
                      <td>{row.name}</td>
                      <td>{formatKsh(row.total, true)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="panel-copy">No material purchases in {period}.</p>
          )}
        </section>
        </div>
      </div>
    </div>
  );
}
