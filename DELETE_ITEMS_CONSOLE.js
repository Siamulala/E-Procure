// BROWSER CONSOLE SCRIPT TO DELETE INVENTORY ITEMS
// Copy and paste this entire script into your browser's Developer Tools Console
// Steps:
// 1. Open your browser (F12 or Ctrl+Shift+I)
// 2. Go to Console tab
// 3. Copy and paste this script
// 4. Press Enter

(function() {
  const skusToDelete = ['FOC-24C', 'BAT-12V', 'SWT-48G', 'ONT-DUAL', 'SPL-1X16'];
  
  try {
    // Get current items from localStorage
    const itemsJson = localStorage.getItem('inventory-managed-items');
    const items = itemsJson ? JSON.parse(itemsJson) : [];
    
    console.log('📋 Current inventory items:', items.length);
    console.log('Items:', items.map(i => `${i.sku} - ${i.name}`).join('\n'));
    
    // Filter out the items to delete
    const skusLower = skusToDelete.map(s => s.toLowerCase());
    const filtered = items.filter(item => !skusLower.includes(item.sku.toLowerCase()));
    
    // Find deleted items for confirmation
    const deleted = items.filter(item => skusLower.includes(item.sku.toLowerCase()));
    
    console.log('\n🗑️  Items to delete:', deleted.length);
    deleted.forEach(item => {
      console.log(`   ❌ ${item.sku}: ${item.name}`);
    });
    
    console.log('\n📦 Items remaining:', filtered.length);
    filtered.forEach(item => {
      console.log(`   ✅ ${item.sku}: ${item.name}`);
    });
    
    if (deleted.length === 0) {
      console.log('\n⚠️  No items found to delete!');
      return;
    }
    
    // Update localStorage
    localStorage.setItem('inventory-managed-items', JSON.stringify(filtered));
    console.log('\n✅ SUCCESS! Deleted ' + deleted.length + ' item(s)');
    console.log('🔄 Refreshing page...');
    
    // Reload the page to show changes
    setTimeout(() => {
      window.location.reload();
    }, 1000);
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
})();
