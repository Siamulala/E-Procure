import React, { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { addWatermarkToCanvas } from "../utils/companyBrand";

export default function ChartToolbar({ targetId, title = "chart" }) {
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getTarget = () => document.getElementById(targetId);

  const renderCanvas = async () => {
    const element = getTarget();
    if (!element) throw new Error("Chart is not available");
    const canvas = await html2canvas(element, { backgroundColor: "#ffffff", scale: 1.5, useCORS: true, logging: false });
    await addWatermarkToCanvas(canvas);
    return canvas;
  };

  const safeName = `${title}`.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "chart";

  const copyImage = async () => {
    setBusy(true);
    try {
      const canvas = await renderCanvas();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (blob && navigator.clipboard && typeof window.ClipboardItem === "function") {
        await navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]);
        alert("Chart copied to clipboard.");
      } else {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = `${safeName}.png`;
        link.click();
        alert("Clipboard images are not supported here — the chart was downloaded as a PNG instead.");
      }
    } catch (error) {
      alert(`Could not copy the chart: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const downloadPng = async () => {
    setBusy(true);
    try {
      const canvas = await renderCanvas();
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${safeName}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      alert(`Could not download the chart: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const run = (action) => {
    setOpen(false);
    action();
  };

  return (
    <div className="chart-actions no-print" ref={menuRef}>
      <button type="button" className="dashboard-actions-toggle" onClick={() => setOpen((value) => !value)} title="Chart actions" aria-haspopup="true" aria-expanded={open}>⋯</button>
      {open ? (
        <div className="dashboard-actions-menu">
          <button type="button" className="dashboard-action-item" onClick={() => run(copyImage)} disabled={busy}>Copy</button>
          <button type="button" className="dashboard-action-item" onClick={() => run(downloadPng)} disabled={busy}>Download PNG</button>
          <button type="button" className="dashboard-action-item" onClick={() => run(() => window.print())}>Print / PDF</button>
        </div>
      ) : null}
    </div>
  );
}