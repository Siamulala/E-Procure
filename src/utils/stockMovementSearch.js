export function createStockMovementSearch(supplierInvoices, purchaseOrders, suppliers) {
  const invoicesByOrder = new Map();
  supplierInvoices.forEach((invoice) => {
    if (!invoice.purchaseOrderId) return;
    const numbers = invoicesByOrder.get(invoice.purchaseOrderId) || [];
    numbers.push(invoice.number);
    invoicesByOrder.set(invoice.purchaseOrderId, numbers);
  });
  const ordersById = new Map(purchaseOrders.map((order) => [order.id, order]));
  const suppliersById = new Map(suppliers.map((supplier) => [supplier.id, supplier.name]));

  return (movement, search) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    let order = ordersById.get(movement.purchaseOrderId);
    if (!order && !movement.purchaseOrderId && movement.notes === "Purchase order receipt") {
      const matches = purchaseOrders.filter((entry) => (entry.orderNumber || entry.id) === movement.reference);
      if (matches.length === 1) [order] = matches;
    }
    return [
      movement.item, movement.sku, movement.supplier, suppliersById.get(movement.supplierId),
      order && suppliersById.get(order.supplierId),
      movement.category, movement.reference, movement.notes,
      ...(invoicesByOrder.get(order?.id) || []),
    ].some((value) => String(value || "").toLowerCase().includes(term));
  };
}
