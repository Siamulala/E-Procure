# InventoryContext.js Error - Correction Required

## Error Identified

**Location:** Line 609-614  
**Function:** `deleteItem()`  
**Issue:** The function permanently removes items instead of archiving them (soft delete)

### Current Code (INCORRECT):
```javascript
const deleteItem = (itemId) => {
  const existing = items.find((item) => item.id === itemId);
  if (!existing) throw new Error("Inventory item was not found.");
  setItems((previous) => previous.filter((item) => item.id !== itemId));
  return existing;
};
```

### Problem:
- Uses `Array.filter()` which permanently removes the item from state
- Breaks data integrity - items linked to stock movements, purchase orders, and invoices become orphaned
- Inconsistent with `deleteSuppliers()` and other delete functions that use soft-delete (archive flag)
- `restoreItem()` function exists but can never restore permanently deleted items

### Impact:
- **Data Loss Risk:** Deleted items cannot be recovered
- **Referential Integrity:** Stock movements, POs, and quotes reference deleted items
- **API Inconsistency:** Other entities use `archived: true` for soft deletes

---

## Correct Code (FIXED):

```javascript
const deleteItem = (itemId) => {
  const existing = items.find((item) => item.id === itemId);
  if (!existing) throw new Error("Inventory item was not found.");
  if (existing.archived) throw new Error("This inventory item is already archived.");
  
  // Check for active references
  if (purchaseOrders.some((order) => order.status !== "Received" && 
      order.lineItems.some((line) => line.itemId === itemId))) {
    throw new Error("Cannot archive items with pending purchase orders. Cancel or receive the orders first.");
  }
  
  const archivedItem = { ...existing, archived: true };
  setItems((previous) => previous.map((item) => item.id === itemId ? archivedItem : item));
  return archivedItem;
};
```

---

## Changes Made:

1. **Soft Delete Implementation:** Changed from `filter()` (hard delete) to `archived: true` (soft delete)
2. **Consistency Check:** Added validation for already-archived items (matches `restoreItem()` pattern)
3. **Referential Integrity:** Added check for active purchase orders before archiving
4. **Reversible Operation:** Items can now be restored using existing `restoreItem()` function
5. **Data Safety:** Preserves all historical relationships with stock movements, purchases, etc.

---

## Pattern Verification

This correction aligns with existing patterns in the codebase:

### Similar Functions Using Soft Delete:
```javascript
// deleteSuppliers - uses archived flag
const deleteSuppliers = (supplierIds) => {
  // ...
  setSuppliers((previous) => previous.map((supplier) => 
    supplier.archived ? supplier : { ...supplier, archived: true }
  ));
};

// restoreSupplier - can restore archived suppliers
const restoreSupplier = (supplierId) => {
  const restoredSupplier = { ...existing, archived: false };
  // ...
};

// deleteStockMovements - validates before deletion
const deleteStockMovements = (movementIds) => {
  // Complex validation to check dependencies
  // Then: setStockMovements((previous) => 
  //   previous.filter((movement) => !selectedIds.has(movement.id))
  // );
};
```

---

## Validation Checks Needed

After applying the fix, verify:

1. ✅ Archived items don't appear in active dropdown lists
2. ✅ Stock movements still reference archived items in history
3. ✅ Purchase orders can reference archived items received in the past
4. ✅ `restoreItem()` can successfully restore archived items
5. ✅ New purchase orders cannot add archived items
6. ✅ UI correctly shows archived status badge

---

## Additional Items to Review

The following related functions may also need adjustment:

1. **`updateItem()`** - Should prevent updates to archived items
2. **UI Filters** - Should handle archived items visibility
3. **Import/Export** - Should maintain `archived` field when importing

---

## Recommendation

Apply this fix to ensure:
- ✅ Data integrity and reversibility
- ✅ Consistency with existing patterns
- ✅ Proper referential integrity
- ✅ Audit trail preservation
