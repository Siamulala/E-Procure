/**
 * Bulk delete items from inventory by their SKUs
 * @param {Array} items - Current inventory items array
 * @param {Array<string>} skusToDelete - Array of SKU strings to delete
 * @returns {Object} Result object with deleted items and status
 */
export function deleteItemsBySku(items, skusToDelete) {
  const skusToDeleteLower = skusToDelete.map(sku => sku.toLowerCase());
  
  const itemsToDelete = items.filter(item => 
    skusToDeleteLower.includes(item.sku.toLowerCase())
  );
  
  if (itemsToDelete.length === 0) {
    return {
      success: false,
      deleted: [],
      message: `No items found with SKUs: ${skusToDelete.join(", ")}`,
    };
  }
  
  const remainingItems = items.filter(item => 
    !skusToDeleteLower.includes(item.sku.toLowerCase())
  );
  
  return {
    success: true,
    deleted: itemsToDelete,
    remaining: remainingItems,
    message: `Deleted ${itemsToDelete.length} item(s): ${itemsToDelete.map(i => `${i.sku} (${i.name})`).join(", ")}`,
  };
}

/**
 * Delete items using the inventory context's deleteItem function
 * @param {Function} deleteItem - The deleteItem function from useInventory context
 * @param {Array} items - Current inventory items
 * @param {Array<string>} skusToDelete - Array of SKU strings to delete
 * @returns {Object} Result with deleted count and details
 */
export function deleteItemsBySkuWithContext(deleteItem, items, skusToDelete) {
  const skusToDeleteLower = skusToDelete.map(sku => sku.toLowerCase());
  const itemsToDelete = items.filter(item => 
    skusToDeleteLower.includes(item.sku.toLowerCase())
  );
  
  if (itemsToDelete.length === 0) {
    throw new Error(`No items found with SKUs: ${skusToDelete.join(", ")}`);
  }
  
  const deleted = [];
  const errors = [];
  
  for (const item of itemsToDelete) {
    try {
      deleteItem(item.id);
      deleted.push({ sku: item.sku, name: item.name, id: item.id });
    } catch (error) {
      errors.push({ sku: item.sku, error: error.message });
    }
  }
  
  return {
    deletedCount: deleted.length,
    deleted,
    errorCount: errors.length,
    errors,
    summary: `Deleted ${deleted.length} of ${itemsToDelete.length} item(s)`,
  };
}
