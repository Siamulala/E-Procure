import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getCompanyDetails, getCompanyLogoDataUri } from "./companyBrand";

/**
 * Add professional header to any PDF document (matching Purchase Order format)
 */
export function addProfessionalHeader(doc, company, reportTitle, details = []) {
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 10;

  // Company header info (LEFT side)
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(company.name || "Easy-Procure", 15, yPos);
  yPos += 7;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  if (company.address) {
    doc.text(company.address, 15, yPos);
    yPos += 5;
  }

  const contactLines = [];
  if (company.phone) contactLines.push(`Phone: ${company.phone}`);
  if (company.email) contactLines.push(`Email: ${company.email}`);
  if (contactLines.length > 0) {
    doc.text(contactLines.join(" | "), 15, yPos);
    yPos += 5;
  }

  // Add company logo on RIGHT side
  const logoDataUrl = getCompanyLogoDataUri();
  if (logoDataUrl && logoDataUrl !== "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=") {
    try {
      const logoWidth = 40;
      const logoHeight = 15;
      doc.addImage(logoDataUrl, "PNG", pageWidth - 15 - logoWidth, 10, logoWidth, logoHeight);
    } catch (error) {
      console.warn("Could not add logo to PDF:", error);
    }
  }

  // Report title (centered and green-styled)
  yPos = 32;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(76, 175, 80); // Green color
  doc.text(reportTitle, 15, yPos);
  doc.setTextColor(0, 0, 0); // Reset to black

  // Report details (right side, top right)
  if (details.length > 0) {
    const detailsX = 160;
    let detailsY = 10;
    doc.setFontSize(9);
    
    details.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text(label, detailsX, detailsY);
      doc.setFont("helvetica", "normal");
      doc.text(String(value), detailsX + 25, detailsY);
      detailsY += 6;
    });
  }

  // Add horizontal line separator
  doc.setLineWidth(0.5);
  doc.line(15, 42, pageWidth - 15, 42);

  return 50; // Return the Y position where content should start
}

export function generateStockInPdf(rows, summary = {}) {
  const company = getCompanyDetails();
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  // Add professional header
  const details = [
    ["Report Date", summary.date || new Date().toLocaleDateString()],
    ["Total Records", rows.length.toString()],
  ];
  const tableStartY = addProfessionalHeader(doc, company, "STOCK IN REPORT", details);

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
    startY: tableStartY,
    head: [["Date", "Item", "Qty", "UOM", "Supplier", "Unit Cost", "Total"]],
    body: tableBody,
    theme: "grid",
    margin: { left: 15, right: 15 },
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
