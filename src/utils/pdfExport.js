import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getCompanyDetails } from "./companyBrand";

export function generateStockInPdf(rows, summary = {}) {
  const company = getCompanyDetails();
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  doc.setFontSize(14);
  doc.text(company.name || "Easy Procure Ltd.", 40, 36);
  doc.setFontSize(9);
  if (company.address) doc.text(company.address, 40, 50);
  const contact = [
    company.phone && `Phone: ${company.phone}`,
    company.email && `Email: ${company.email}`,
  ].filter(Boolean).join(" | ");
  if (contact) doc.text(contact, 40, company.address ? 62 : 50);

  doc.setFontSize(12);
  doc.text("Stock In 2026", 40, 84);
  doc.setFontSize(9);
  doc.text(`Date: ${summary.date || new Date().toLocaleDateString()}   |   Records: ${rows.length}`, 40, 98);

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
    startY: 112,
    head: [["Date", "Item", "Quantity", "UOM", "Supplier", "Unit cost", "Total"]],
    body: tableBody,
    theme: "grid",
    tableWidth: "auto",
    margin: { left: 40, right: 40 },
    styles: {
      fontSize: 8.5,
      cellPadding: 4,
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: 255,
      fontStyle: "bold",
      overflow: "ellipsize",
    },
    columnStyles: {
      0: { cellWidth: 65 },
      1: { cellWidth: 160 },
      2: { cellWidth: 55, halign: "right" },
      3: { cellWidth: 45, halign: "center" },
      4: { cellWidth: 110 },
      5: { cellWidth: 70, halign: "right" },
      6: { cellWidth: 80, halign: "right" },
    },
  });

  doc.save("stock-in-2026.pdf");
}