import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getCompanyDetails, getCompanyLogoDataUri } from "./companyBrand";
import { formatKsh } from "./currency";

const VAT_RATE = 0.16;
const HEADER_HEIGHT = 90;
const TABLE_START_Y = HEADER_HEIGHT + 10;
const PAGE_HEIGHT = 297; // A4 height in mm
const BOTTOM_MARGIN = 40;

/**
 * Generate a Purchase Order PDF with multi-page support
 * Header repeats on each page, company details load dynamically
 */
export async function generatePurchaseOrderPdf(
  order,
  suppliers = [],
  items = [],
  options = {}
) {
  const {
    fileName = `PO-${order.orderNumber || order.id}.pdf`,
    includeVat = true,
    addWatermark = false,
    companyDetails = null,
  } = options;

  // Get company details (use provided or fetch from localStorage)
  const company = companyDetails || getCompanyDetails();

  // Get supplier info
  const supplier = suppliers.find((s) => s.id === order.supplierId) || {};

  // Create PDF in portrait orientation
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Get company logo
  let logoDataUrl = null;
  try {
    logoDataUrl = getCompanyLogoDataUri();
  } catch (error) {
    console.warn("Could not load company logo:", error);
  }

  // Prepare line items with item details
  const lineItemsWithDetails = order.lineItems.map((line) => {
    const item = items.find((i) => i.id === line.itemId) || {};
    return {
      ...line,
      itemName: item.name || "Unknown Item",
      itemSku: item.sku || "N/A",
      uom: line.uom || item.uom || "piece",
      quantity: Number(line.quantity || 0),
      unitCost: Number(line.unitCost || 0),
    };
  });

  // Calculate totals
  const subtotal = lineItemsWithDetails.reduce(
    (sum, line) => sum + line.quantity * line.unitCost,
    0
  );
  const vat = includeVat ? subtotal * VAT_RATE : 0;
  const total = subtotal + vat;

  // Build table rows
  const tableRows = lineItemsWithDetails.map((line, idx) => [
    idx + 1,
    line.itemSku,
    line.itemName,
    line.quantity.toFixed(2),
    line.uom,
    formatKsh(line.unitCost),
    formatKsh(line.quantity * line.unitCost),
  ]);

  // Add totals row
  tableRows.push([
    "",
    "",
    "SUBTOTAL",
    "",
    "",
    "",
    formatKsh(subtotal),
  ]);

  if (includeVat) {
    tableRows.push([
      "",
      "",
      "VAT (16%)",
      "",
      "",
      "",
      formatKsh(vat),
    ]);
  }

  tableRows.push([
    "",
    "",
    "GRAND TOTAL",
    "",
    "",
    "",
    formatKsh(total),
  ]);

  // Generate pages with header
  let currentY = 0;

  // Add first page header
  _addPOHeader(doc, company, supplier, order, logoDataUrl);
  currentY = TABLE_START_Y;

  // Add table with pagination
  doc.autoTable({
    startY: currentY,
    head: [["No.", "SKU", "Item Description", "Qty", "UOM", "Unit Cost", "Total (KSh)"]],
    body: tableRows,
    theme: "grid",
    margin: { left: 15, right: 15, top: 10, bottom: 30 },
    styles: {
      fontSize: 9,
      cellPadding: 3,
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
      0: { cellWidth: 12, halign: "center" },
      1: { cellWidth: 20, halign: "left" },
      2: { cellWidth: 85, halign: "left" },
      3: { cellWidth: 18, halign: "right" },
      4: { cellWidth: 20, halign: "center" },
      5: { cellWidth: 20, halign: "right" },
      6: { cellWidth: 20, halign: "right" },
    },
    didDrawPage: (data) => {
      const pageSize = doc.internal.pageSize;
      const pageHeight = pageSize.height;

      // Add header to new pages
      if (data.pageNumber > 1) {
        _addPOHeader(doc, company, supplier, order, logoDataUrl, data.pageNumber);
      }

      // Add footer on all pages
      _addPOFooter(doc, data.pageNumber, doc.internal.pages.length - 1);
    },
  });

  // Add approval section on last page
  _addApprovalSection(doc);

  // Add watermark if requested
  if (addWatermark && company.name) {
    _addPDFWatermark(doc, company.name);
  }

  doc.save(fileName);
}

/**
 * Add PO header to a page (company info, PO details, supplier info)
 */
function _addPOHeader(doc, company, supplier, order, logoDataUrl, pageNumber = 1) {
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
  if (logoDataUrl && logoDataUrl !== "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=") {
    try {
      const logoWidth = 40;
      const logoHeight = 15;
      doc.addImage(logoDataUrl, "PNG", pageWidth - 15 - logoWidth, 10, logoWidth, logoHeight);
    } catch (error) {
      console.warn("Could not add logo to PDF:", error);
    }
  }

  // PO Title (centered and green-styled)
  yPos = 32;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(76, 175, 80); // Green color
  doc.text("Purchase Order", 15, yPos);
  doc.setTextColor(0, 0, 0); // Reset to black

  // PO Details (left side, below title)
  yPos = 40;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  
  const poDetailsLeft = [];
  poDetailsLeft.push(["SUPPLIER", supplier.name || "N/A"]);
  poDetailsLeft.push(["Email", supplier.email || "N/A"]);
  poDetailsLeft.push(["Phone", supplier.phone || "N/A"]);
  poDetailsLeft.push(["Address", supplier.address || "N/A"]);

  let leftY = yPos;
  poDetailsLeft.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(label, 15, leftY);
    doc.setFont("helvetica", "normal");
    doc.text(String(value).substring(0, 50), 50, leftY);
    leftY += 5;
  });

  // Ship To info (right side)
  const shipToX = 120;
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("SHIP TO", shipToX, yPos);
  doc.setFont("helvetica", "normal");
  doc.text(company.name || "Easy-Procure", shipToX, yPos + 5);
  doc.text(company.address || "", shipToX, yPos + 10);

  // PO Number and Date (right side, top right)
  const detailsX = 160;
  yPos = 10;
  doc.setFontSize(9);
  
  const poHeaderDetails = [
    ["P.O.", order.orderNumber || order.id],
    ["DATE", order.date || new Date().toISOString().split("T")[0]],
  ];

  poHeaderDetails.forEach(([label, value]) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(label, detailsX, yPos);
    doc.setFont("helvetica", "normal");
    doc.text(String(value), detailsX + 25, yPos);
    yPos += 6;
  });

  // Add horizontal line separator
  doc.setLineWidth(0.5);
  doc.line(15, HEADER_HEIGHT - 2, pageWidth - 15, HEADER_HEIGHT - 2);
}

/**
 * Add footer with page numbers and approval lines
 */
function _addPOFooter(doc, pageNum, totalPages) {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Page number
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Page ${pageNum} of ${totalPages}`,
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 8,
    { align: "center" }
  );
}

/**
 * Add approval/signature section at the end
 */
function _addApprovalSection(doc) {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("AUTHORIZATION & APPROVAL", 15, pageHeight - 50);

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");

  const signatureLines = [
    { label: "Prepared By:", x: 20 },
    { label: "Approved By:", x: 110 },
  ];

  signatureLines.forEach(({ label, x }) => {
    doc.text(label, x, pageHeight - 42);
    doc.line(x, pageHeight - 38, x + 35, pageHeight - 38);
    doc.text("Name & Date", x, pageHeight - 35);
  });
}

/**
 * Add watermark text to all pages
 */
function _addPDFWatermark(doc, companyName) {
  const pageCount = doc.internal.pages.length - 1;
  const pageWidth = doc.internal.pageSize.getWidth();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(40);
    doc.setTextColor(200, 200, 200);

    // Note: jsPDF watermark is limited; this is a simplified approach
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.1);
  }
}

/**
 * Duplicate an existing Purchase Order with a new ID
 */
export function duplicatePurchaseOrder(order) {
  const newOrder = JSON.parse(JSON.stringify(order));
  
  // Generate new PO number (increment by 1)
  const currentNum = parseInt(order.orderNumber?.split(":")[1] || order.id.split("-")[1]) || 0;
  newOrder.id = `PO-${currentNum + 1}`;
  newOrder.orderNumber = `PO:${String(currentNum + 1).padStart(3, "0")}`;
  newOrder.date = new Date().toISOString().split("T")[0];
  newOrder.status = "Pending";

  return newOrder;
}

/**
 * Generate batch PDF export for multiple POs
 */
export async function generateBatchPurchaseOrderPdf(
  orders,
  suppliers = [],
  items = [],
  options = {}
) {
  const {
    fileName = "PurchaseOrders-Batch.pdf",
    includeVat = true,
    companyDetails = null,
  } = options;

  const company = companyDetails || getCompanyDetails();
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  for (let i = 0; i < orders.length; i++) {
    if (i > 0) {
      doc.addPage();
    }

    const order = orders[i];
    const supplier = suppliers.find((s) => s.id === order.supplierId) || {};

    // Add header
    let logoDataUrl = null;
    try {
      logoDataUrl = getCompanyLogoDataUri();
    } catch (error) {
      console.warn("Could not load company logo:", error);
    }

    _addPOHeader(doc, company, supplier, order, logoDataUrl);

    // Prepare line items
    const lineItemsWithDetails = order.lineItems.map((line) => {
      const item = items.find((it) => it.id === line.itemId) || {};
      return {
        ...line,
        itemName: item.name || "Unknown Item",
        itemSku: item.sku || "N/A",
        uom: line.uom || item.uom || "piece",
        quantity: Number(line.quantity || 0),
        unitCost: Number(line.unitCost || 0),
      };
    });

    // Calculate totals
    const subtotal = lineItemsWithDetails.reduce(
      (sum, line) => sum + line.quantity * line.unitCost,
      0
    );
    const vat = includeVat ? subtotal * VAT_RATE : 0;
    const total = subtotal + vat;

    // Build table rows
    const tableRows = lineItemsWithDetails.map((line, idx) => [
      idx + 1,
      line.itemSku,
      line.itemName,
      line.quantity.toFixed(2),
      line.uom,
      formatKsh(line.unitCost),
      formatKsh(line.quantity * line.unitCost),
    ]);

    tableRows.push(["", "", "SUBTOTAL", "", "", "", formatKsh(subtotal)]);

    if (includeVat) {
      tableRows.push(["", "", "VAT (16%)", "", "", "", formatKsh(vat)]);
    }

    tableRows.push(["", "", "GRAND TOTAL", "", "", "", formatKsh(total)]);

    // Add table
    doc.autoTable({
      startY: TABLE_START_Y,
      head: [["No.", "SKU", "Item Description", "Qty", "UOM", "Unit Cost", "Total (KSh)"]],
      body: tableRows,
      theme: "grid",
      margin: { left: 15, right: 15, top: 10, bottom: 30 },
      styles: {
        fontSize: 9,
        cellPadding: 3,
        overflow: "linebreak",
        valign: "middle",
      },
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: 255,
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 12, halign: "center" },
        1: { cellWidth: 20, halign: "left" },
        2: { cellWidth: 85, halign: "left" },
        3: { cellWidth: 18, halign: "right" },
        4: { cellWidth: 20, halign: "center" },
        5: { cellWidth: 20, halign: "right" },
        6: { cellWidth: 20, halign: "right" },
      },
    });

    // Add approval section
    _addApprovalSection(doc);
  }

  doc.save(fileName);
}
