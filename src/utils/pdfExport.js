import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getCompanyDetails, getCompanyLogoDataUri } from "./companyBrand";

export function generateStockInPdf(rows, summary = {}) {
  const company = getCompanyDetails();
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  // Add professional header
  _addStockInHeader(doc, company, rows.length, summary);

  const tableBody = rows.map((r) => [
    r.date,
    r.item,
    r.quantity,
    r.uom,
    r.supplier || "",
    r.unitCost,
    r.total,
  ]);

  autoTable(doc, {
    startY: 65,
    head: [["Date", "Item", "Qty", "UOM", "Supplier", "Unit Cost", "Total"]],
    body: tableBody,
    theme: "grid",
    margin: { left: 10, right: 10 },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      overflow: "linebreak",
      valign: "middle",
      halign: "left",
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: 255,
      fontStyle: "bold",
      halign: "center",
    },
    bodyStyles: {
      halign: "left",
    },
    columnStyles: {
      0: { cellWidth: 28, halign: "center" },
      1: { cellWidth: 95, halign: "left" },
      2: { cellWidth: 20, halign: "right" },
      3: { cellWidth: 20, halign: "center" },
      4: { cellWidth: 60, halign: "left" },
      5: { cellWidth: 28, halign: "right" },
      6: { cellWidth: 35, halign: "right" },
    },
    didDrawPage: (data) => {
      // Add footer
      const pageHeight = doc.internal.pageSize.getHeight();
      const pageWidth = doc.internal.pageSize.getWidth();
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(
        `Page ${data.pageNumber} of ${doc.internal.pages.length - 1}`,
        pageWidth / 2,
        pageHeight - 5,
        { align: "center" }
      );
    },
  });

  doc.save("stock-in-2026.pdf");
}

/**
 * Add professional header to Stock In PDF
 */
function _addStockInHeader(doc, company, recordCount, summary) {
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 8;

  // Add company logo if available
  const logoDataUrl = getCompanyLogoDataUri();
  if (logoDataUrl && logoDataUrl !== "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=") {
    try {
      doc.addImage(logoDataUrl, "PNG", 10, yPos, 25, 10);
    } catch (error) {
      console.warn("Could not add logo to PDF:", error);
    }
  }

  // Company header info (left side)
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(company.name || "Easy-Procure", 10, yPos + 15);
  yPos += 20;

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  if (company.address) {
    doc.text(company.address, 10, yPos);
    yPos += 4;
  }

  const contactLines = [];
  if (company.phone) contactLines.push(`Phone: ${company.phone}`);
  if (company.email) contactLines.push(`Email: ${company.email}`);
  if (contactLines.length > 0) {
    doc.text(contactLines.join(" | "), 10, yPos);
  }

  // Report title and details (right side)
  const rightX = 140;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("STOCK IN 2026", rightX, 12);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`Date: ${summary.date || new Date().toLocaleDateString()}`, rightX, 18);
  doc.text(`Total Records: ${recordCount}`, rightX, 22);
  doc.text(`Generated: ${new Date().toLocaleString()}`, rightX, 26);

  // Add horizontal line separator
  doc.setLineWidth(0.5);
  doc.line(10, 32, pageWidth - 10, 32);
}