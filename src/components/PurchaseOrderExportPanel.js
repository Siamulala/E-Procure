import React, { useState } from "react";
import { generatePurchaseOrderPdf, generateBatchPurchaseOrderPdf } from "../utils/purchaseOrderPdfExport";
import { useInventory } from "../contexts/InventoryContext";
import "../styles/PurchaseOrderExport.css";

export default function PurchaseOrderExportPanel() {
  const { purchaseOrders, suppliers, items, duplicatePurchaseOrder: duplicatePO } = useInventory();
  const [selectedOrders, setSelectedOrders] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSelectOrder = (orderId, checked) => {
    const newSelected = new Set(selectedOrders);
    if (checked) {
      newSelected.add(orderId);
    } else {
      newSelected.delete(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedOrders(new Set(purchaseOrders.map((o) => o.id)));
    } else {
      setSelectedOrders(new Set());
    }
  };

  const handleExportSinglePdf = async (orderId) => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const order = purchaseOrders.find((o) => o.id === orderId);
      if (!order) throw new Error("Purchase order not found");

      await generatePurchaseOrderPdf(order, suppliers, items, {
        fileName: `${order.orderNumber || order.id}.pdf`,
        includeVat: true,
        addWatermark: true,
      });

      setMessage(`✓ PDF exported: ${order.orderNumber || order.id}`);
    } catch (err) {
      setError(`Export failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExportBatchPdf = async () => {
    if (selectedOrders.size === 0) {
      setError("Please select at least one purchase order");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const ordersToExport = purchaseOrders.filter((o) => selectedOrders.has(o.id));

      await generateBatchPurchaseOrderPdf(ordersToExport, suppliers, items, {
        fileName: `PurchaseOrders-Batch-${new Date().toISOString().split("T")[0]}.pdf`,
        includeVat: true,
      });

      setMessage(`✓ Batch PDF exported: ${ordersToExport.length} purchase order(s)`);
      setSelectedOrders(new Set());
    } catch (err) {
      setError(`Batch export failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateOrder = async (orderId) => {
    setError("");
    setMessage("");
    try {
      const newOrder = duplicatePO(orderId);
      setMessage(`✓ Purchase order duplicated: ${newOrder.orderNumber}`);
    } catch (err) {
      setError(`Duplication failed: ${err.message}`);
    }
  };

  if (!purchaseOrders.length) {
    return (
      <div className="po-export-panel empty-state">
        <p>No purchase orders to export. Create one first.</p>
      </div>
    );
  }

  return (
    <div className="po-export-panel">
      <div className="po-export-toolbar">
        <h3>Purchase Order PDF Export</h3>
        <div className="po-export-actions">
          <button
            type="button"
            onClick={handleExportBatchPdf}
            disabled={selectedOrders.size === 0 || loading}
            className="primary-btn"
          >
            {loading ? "Exporting..." : `Export Selected (${selectedOrders.size})`}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <table className="po-export-table">
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectedOrders.size === purchaseOrders.length && purchaseOrders.length > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
                aria-label="Select all purchase orders"
              />
            </th>
            <th>PO Number</th>
            <th>Supplier</th>
            <th>Date</th>
            <th>Items</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {purchaseOrders.map((order) => {
            const supplier = suppliers.find((s) => s.id === order.supplierId);
            const lineCount = order.lineItems?.length || 0;

            return (
              <tr key={order.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedOrders.has(order.id)}
                    onChange={(e) => handleSelectOrder(order.id, e.target.checked)}
                    aria-label={`Select ${order.orderNumber}`}
                  />
                </td>
                <td className="po-number">{order.orderNumber || order.id}</td>
                <td>{supplier?.name || "Unknown"}</td>
                <td>{order.date || "—"}</td>
                <td>{lineCount} item(s)</td>
                <td className={`status status-${order.status?.toLowerCase()}`}>
                  {order.status || "Pending"}
                </td>
                <td className="po-actions">
                  <button
                    type="button"
                    onClick={() => handleExportSinglePdf(order.id)}
                    disabled={loading}
                    className="action-btn export-btn"
                    title="Export single PO to PDF"
                  >
                    📥 PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicateOrder(order.id)}
                    disabled={loading}
                    className="action-btn duplicate-btn"
                    title="Duplicate this purchase order"
                  >
                    📋 Duplicate
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="po-export-info">
        <p>
          <strong>Features:</strong>
          <br />
          • Export single or batch PDFs with consistent headers
          <br />
          • Company information auto-loaded from settings
          <br />
          • Multi-page support with repeated headers
          <br />
          • Duplicate POs with auto-incremented numbers
          <br />
          • Quantities displayed as "Qty" for compact layout
        </p>
      </div>
    </div>
  );
}
