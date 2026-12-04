import React from "react";
import html2canvas from "html2canvas";
import { addWatermarkToCanvas } from "../utils/companyBrand";
import "../styles/ChartActions.css";

export default function ChartActions({ chartId, chartTitle, user }) {
  const canPerformActions = user?.role === "Admin" || user?.role === "Procurement Officer";

  if (!canPerformActions) return null;

  const handlePrint = () => {
    const element = document.getElementById(chartId);
    if (!element) return;
    
    const printWindow = window.open("", "", "height=600,width=800");
    const title = document.querySelector("h2")?.textContent || chartTitle;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>${chartTitle}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h2 { color: #333; margin-bottom: 20px; }
            .chart-container { width: 100%; }
          </style>
        </head>
        <body>
          <h2>${title}</h2>
          <div class="chart-container">
            ${element.innerHTML}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 250);
  };

  const handleDownload = async () => {
    const element = document.getElementById(chartId);
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { backgroundColor: "#fff", scale: 1.5, logging: false });
      await addWatermarkToCanvas(canvas);
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${chartTitle.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.click();
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to download chart");
    }
  };

  const handleShare = () => {
    const text = `Check out this chart: ${chartTitle}`;
    
    if (navigator.share) {
      navigator.share({
        title: chartTitle,
        text: text,
      }).catch(err => console.log("Share cancelled or failed:", err));
    } else {
      const url = window.location.href;
      const shareText = `${text}\n${url}`;
      navigator.clipboard.writeText(shareText);
      alert("Chart link copied to clipboard!");
    }
  };

  const handleSave = () => {
    const savedCharts = JSON.parse(localStorage.getItem("savedCharts") || "[]");
    const chartData = {
      id: Date.now(),
      title: chartTitle,
      chartId: chartId,
      savedAt: new Date().toISOString(),
    };
    
    savedCharts.push(chartData);
    localStorage.setItem("savedCharts", JSON.stringify(savedCharts));
    alert(`Chart "${chartTitle}" saved successfully!`);
  };

  const handleDelete = () => {
    const element = document.getElementById(chartId);
    if (!element) return;

    if (window.confirm(`Are you sure you want to delete the "${chartTitle}" chart?`)) {
      element.closest(".page-card")?.remove();
      
      const deletedCharts = JSON.parse(localStorage.getItem("deletedCharts") || "[]");
      deletedCharts.push({
        title: chartTitle,
        chartId: chartId,
        deletedAt: new Date().toISOString(),
      });
      localStorage.setItem("deletedCharts", JSON.stringify(deletedCharts));
      alert("Chart deleted successfully!");
    }
  };

  return (
    <div className="chart-actions">
      <button
        type="button"
        className="chart-action-btn chart-action-btn--print"
        title="Print chart"
        onClick={handlePrint}
        aria-label="Print chart"
      >
        <span className="chart-action-icon">🖨</span>
        <span className="chart-action-label">Print</span>
      </button>
      <button
        type="button"
        className="chart-action-btn chart-action-btn--download"
        title="Download chart as image"
        onClick={handleDownload}
        aria-label="Download chart"
      >
        <span className="chart-action-icon">⬇</span>
        <span className="chart-action-label">Download</span>
      </button>
      <button
        type="button"
        className="chart-action-btn chart-action-btn--share"
        title="Share chart"
        onClick={handleShare}
        aria-label="Share chart"
      >
        <span className="chart-action-icon">📤</span>
        <span className="chart-action-label">Share</span>
      </button>
      <button
        type="button"
        className="chart-action-btn chart-action-btn--save"
        title="Save chart"
        onClick={handleSave}
        aria-label="Save chart"
      >
        <span className="chart-action-icon">💾</span>
        <span className="chart-action-label">Save</span>
      </button>
      <button
        type="button"
        className="chart-action-btn chart-action-btn--delete"
        title="Delete chart"
        onClick={handleDelete}
        aria-label="Delete chart"
      >
        <span className="chart-action-icon">🗑</span>
        <span className="chart-action-label">Delete</span>
      </button>
    </div>
  );
}
