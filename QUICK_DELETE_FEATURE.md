# Quick Delete Items Feature

## Overview
A new bulk delete feature has been added to the Inventory Submenu to quickly delete multiple items by their SKU codes.

## Files Modified

### 1. `src/pages/InventorySubmenu.js`
- Added import for `deleteItemsBySkuWithContext` from the new bulkItemDelete utility
- Added `deleteItemsBySkuList()` function to handle bulk deletion via SKU codes
- Added new "Quick delete items by SKU" section with an input field and button

### 2. `src/utils/bulkItemDelete.js` (NEW)
- Created new utility module with two functions:
  - `deleteItemsBySku()`: Finds items by SKU and returns remaining items
  - `deleteItemsBySkuWithContext()`: Performs deletion using the inventory context's deleteItem function

## How to Use

### Via UI (Recommended)
1. Navigate to the **Inventory Submenu** page
2. Scroll to the **"Quick delete items by SKU"** section
3. Enter SKU codes separated by commas in the input field:
   ```
   FOC-24C, BAT-12V, SWT-48G, ONT-DUAL, SPL-1X16
   ```
4. Either:
   - **Press Enter** to delete
   - **Click "Delete items" button** to delete
5. Confirm the deletion in the popup dialog
6. Items will be deleted and a success message will appear

### Deletion Behavior
- Items are archived (soft-deleted) to preserve purchase history and goods receipt links
- The deletion respects all business logic and validations from the inventory context
- If an item cannot be deleted (due to dependencies or restrictions), an error message will indicate this
- Multiple items can be deleted in a single operation

## Success Indicators
- A green success message shows the number of deleted items and their SKUs
- Selected items are cleared
- Form is reset
- The active inventory items table updates automatically to reflect the deletions

## Error Handling
- If no items are found with the provided SKUs, an error message is displayed
- If some items fail to delete, an error count is shown along with details
- Items not found (typo or already deleted) are skipped with an error notification

## Notes
- This feature uses the same deletion mechanism as the select-and-delete checkbox feature
- Deleting items via this method archives them, making them unavailable for new operations while keeping historical data intact
- The confirmation dialog displays the number of items to be deleted as a safety measure
