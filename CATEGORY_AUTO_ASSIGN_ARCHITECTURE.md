# Category Auto-Assign - Feature Architecture

## Component Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     Inventory Submenu                           │
│                    (ItemsView Component)                        │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│          "Auto-assign categories" Panel Section                 │
│            (CategoryAutoAssign React Component)                 │
└──────────────────────┬──────────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   ┌─────────┐  ┌─────────┐  ┌──────────────┐
   │ Analysis │  │ Display │  │ User Actions │
   └─────────┘  └─────────┘  └──────────────┘
        │              │              │
        ▼              ▼              ▼
   Report Gen  Summary Stats   Selection UI
   - Analyze   - Total items   - Checkboxes
   - Group     - Categorized   - Select All
   - Conflict  - Uncategorized - Apply Button
   Detection   - Conflicts


              ▼ User clicks "Apply"
        
┌─────────────────────────────────────────────────────────────────┐
│          autoAssignItemCategories() - Context Function          │
│                 (InventoryContext.js)                           │
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
        Updates items in state:
        - Set new category
        - Mark as categoryCustom: true
        - Trigger re-render
        
                      │
                      ▼
        ┌──────────────────────────┐
        │  Items Updated ✅        │
        │  Inventory Reorganized   │
        └──────────────────────────┘
```

## Data Flow

```
Items Array
    │
    ├─► getCategoryAssignmentReport()
    │       │
    │       ├─► normalizeDescription()
    │       ├─► groupByDescription()
    │       ├─► detectConflicts()
    │       └─► Return: {
    │             total,
    │             byCategory,
    │             uncategorized,
    │             duplicateDescriptions
    │           }
    │
    └─► Display in CategoryAutoAssign component
            │
            ├─► Uncategorized Section
            │   └─► List of items without category
            │
            ├─► Conflict Table
            │   ├─► Description column
            │   ├─► Categories in use
            │   ├─► Count
            │   └─► Checkbox selector
            │
            └─► User Selection & Apply
                    │
                    ▼
                Get selected items
                    │
                    ▼
                Map to { itemId, category }
                    │
                    ▼
                Call autoAssignItemCategories()
                    │
                    ▼
                Update InventoryContext state
                    │
                    ▼
                Success message shown
```

## State Management

```
InventoryContext
├─ items: Array<Item>
│  ├─ ITM-1: { name: "Fiber Cable", category: "Fiber Optics" }
│  ├─ ITM-2: { name: "Fiber Cable", category: "Networking" ❌ }
│  ├─ ITM-3: { name: "Battery", category: null }
│  └─ ...
│
└─ autoAssignItemCategories(updates)
   ├─ updates: Array<{ itemId, category }>
   └─ Updates items in-place
      └─ Triggers state re-render
```

## Component Hierarchy

```
<InventorySubmenu>
└─ <ItemsView>
   ├─ <CategoryManager>
   │  └─ Rename/Delete categories
   │
   ├─ <CategoryAutoAssign>  ⭐ NEW
   │  ├─ Report generation (useMemo)
   │  ├─ Selection state (useState)
   │  ├─ Error/Message display
   │  └─ Conflict table with checkboxes
   │
   └─ Other sections...
      └─ Items table, SKU delete, etc.
```

## Utility Functions Structure

```
categoryAutoAssign.js
├─ groupItemsByDescription(items)
│  └─ Groups items by normalized description
│
├─ normalizeDescription(description)
│  └─ Lowercase + remove special chars
│
├─ extractCategoryFromName(itemName)
│  └─ AI-like category suggestion
│
├─ extractKeywords(itemName)
│  └─ Parse keywords from name
│
├─ findBestMatchingCategory(itemName, items)
│  └─ Smart category matching
│
├─ generateSuggestions(items, map)
│  └─ Create suggestion list
│
├─ findItemsWithSameDescription(itemName, items)
│  └─ Find duplicates
│
└─ getCategoryAssignmentReport(items)
   └─ Main analysis function
```

## Integration Points

```
InventorySubmenu
      │
      ├─► useInventory()
      │   ├─ items
      │   ├─ inventoryCategories
      │   └─ autoAssignItemCategories ⭐ NEW
      │
      └─► <CategoryAutoAssign />
          │
          └─► onApplySuggestions callback
              │
              └─► autoAssignItemCategories(updates)
                  │
                  └─► setItems() state update
```

## Usage Pattern

```javascript
// In ItemsView component:
const { autoAssignItemCategories } = useInventory();

// In CategoryAutoAssign callback:
onApplySuggestions={(updates) => {
  try {
    const count = autoAssignItemCategories(updates);
    setMessage(`${count} items updated`);
  } catch (error) {
    setError(error.message);
  }
}}
```

## Performance Optimization

```
CategoryAutoAssign Component
│
├─ useMemo(() => {
│  └─ getCategoryAssignmentReport(items)
│     └─ Only recalculates when 'items' changes
│
└─ useState
   ├─ selectedSuggestions: Set
   ├─ showReport: boolean
   └─ Minimal re-renders
```

## Error Handling

```
autoAssignItemCategories(updates)
├─ Validate input is array
├─ For each update:
│  ├─ Find item by itemId
│  ├─ Validate category exists
│  └─ Update item state
└─ Throw error if validation fails
```

## Future Architecture Extensions

```
CategoryAutoAssign
├─ Current: Manual review + apply
│
└─ Potential: 
   ├─ Auto-apply based on confidence score
   ├─ Machine learning categorization
   ├─ Bulk import suggestions from CSV
   └─ Scheduled auto-categorization jobs
```

---

**Last Updated**: 2026-12-04  
**Status**: ✅ Production Ready  
**Files**: 2 new + 2 modified  
**Lines of Code**: ~500 lines total
