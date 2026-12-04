# Delete Inventory Items - Immediate Solution

## Problem
The 5 items are still showing in your Inventory table:
- FOC-24C: 24-Core Fiber Optic Cable (1km)
- BAT-12V: 12V 100Ah Deep Cycle Battery
- SWT-48G: 48-Port Gigabit Rack Switch
- ONT-DUAL: Dual-Band Wi-Fi 6 GPON ONT Router
- SPL-1X16: 1x16 PLC Fiber Optic Splitter

These items are stored in your browser's localStorage and need to be removed directly.

## Solution: Browser Console Script

### Step-by-Step Instructions

#### 1. Open Browser Developer Tools
- **Windows/Linux**: Press `F12` or `Ctrl+Shift+I`
- **Mac**: Press `Cmd+Option+I`

#### 2. Navigate to Console Tab
- Look at the top of the developer tools panel
- Click the "Console" tab

#### 3. Copy the Deletion Script
See the file: `DELETE_ITEMS_CONSOLE.js` in the project root

The script does the following:
```javascript
1. Reads current items from localStorage
2. Identifies items matching the 5 SKUs to delete
3. Removes those items
4. Saves the updated list back to localStorage
5. Refreshes the page to show changes
```

#### 4. Paste into Console
- Right-click in the console input area (bottom of the console panel)
- Select "Paste" (or Ctrl+V)
- Press **Enter**

#### 5. Wait for Completion
The script will:
- Show what items will be deleted
- Show what items will remain
- Delete the items
- Automatically refresh your page
- The items will be gone!

### What to Expect

**Console Output:**
```
📋 Current inventory items: 5
Items:
FOC-24C - 24-Core Fiber Optic Cable (1km)
BAT-12V - 12V 100Ah Deep Cycle Battery
SWT-48G - 48-Port Gigabit Rack Switch
ONT-DUAL - Dual-Band Wi-Fi 6 GPON ONT Router
SPL-1X16 - 1x16 PLC Fiber Optic Splitter

🗑️  Items to delete: 5
   ❌ FOC-24C: 24-Core Fiber Optic Cable (1km)
   ❌ BAT-12V: 12V 100Ah Deep Cycle Battery
   ❌ SWT-48G: 48-Port Gigabit Rack Switch
   ❌ ONT-DUAL: Dual-Band Wi-Fi 6 GPON ONT Router
   ❌ SPL-1X16: 1x16 PLC Fiber Optic Splitter

📦 Items remaining: 0

✅ SUCCESS! Deleted 5 item(s)
🔄 Refreshing page...
```

After 1 second, your page will refresh and the items will be completely gone!

### Alternative: Manual Console Commands

If you prefer to run commands step by step:

```javascript
// Step 1: Get current items
const items = JSON.parse(localStorage.getItem('inventory-managed-items') || '[]');
console.log('Total items:', items.length);

// Step 2: Show items
items.forEach(item => console.log(item.sku, '-', item.name));

// Step 3: Filter and remove
const skusToDelete = ['FOC-24C', 'BAT-12V', 'SWT-48G', 'ONT-DUAL', 'SPL-1X16'];
const filtered = items.filter(item => !skusToDelete.map(s => s.toLowerCase()).includes(item.sku.toLowerCase()));

// Step 4: Save
localStorage.setItem('inventory-managed-items', JSON.stringify(filtered));
console.log('Deleted ' + (items.length - filtered.length) + ' items. Remaining:', filtered.length);

// Step 5: Refresh
window.location.reload();
```

### Troubleshooting

**Q: The script doesn't work**
A: Make sure you're on the right page (Reporting & Analytics > Inventory tab) where the items are stored.

**Q: Nothing happened after pasting**
A: Check that there are no errors in red in the console. Try pressing Enter to execute it.

**Q: Items are still there after refresh**
A: Clear your browser cache (Ctrl+Shift+Delete) and try again.

**Q: I need to undo this**
A: Unfortunately localStorage deletions cannot be undone. You would need to re-add the items or restore from a backup.

### Why This Works

The app stores inventory items in browser localStorage under the key `inventory-managed-items`. When you delete items via the UI's new "Quick delete items by SKU" feature, it uses this same storage location. The console script does exactly the same thing - it removes those 5 items from localStorage and refreshes the page.

## After Deletion

Once you run the script:
✅ Items are removed from localStorage
✅ Page refreshes automatically
✅ Inventory table shows 0 items (or any remaining items if you kept some)
✅ The quick delete feature in InventorySubmenu is ready for future use

You're all set! 🎉
