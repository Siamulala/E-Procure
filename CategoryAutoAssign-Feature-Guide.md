# Category Auto-Assign Feature

## Overview
The **Category Auto-Assign** feature helps you organize your inventory by automatically identifying and grouping items with the same or similar descriptions into consistent categories. This ensures that all items with identical names or similar descriptions fall into the same category.

## Location
The feature is accessible in the **Inventory > Items** section under the new **"Auto-assign categories"** panel.

## How It Works

### 1. **Analysis**
The system scans all active inventory items and identifies:
- **Uncategorized items**: Items that don't have a category assigned (use default "General Materials")
- **Conflicting categories**: Items with the same description but assigned to different categories
- **Duplicate descriptions**: Multiple items with identical or very similar names

### 2. **Report Display**
When you open the "Auto-assign categories" panel, it shows:
- **Number of issues found**: Count of items with conflicting categories
- **Uncategorized items list**: All items without a category assignment
- **Conflict table**: Shows each item description, the categories it's currently in, and the count

### 3. **Selection & Application**
You can:
- **Select individual items**: Check the checkbox next to each conflicting description
- **Select all**: Use the "Select all" checkbox to quickly select all conflicts
- **Apply changes**: Click "Unify Categories" to apply category assignments

When you apply the changes, the system:
1. Identifies the most common category used for items with the same description
2. Assigns all items with that description to the unified category
3. Saves the changes to your inventory

### 4. **Summary**
The panel displays a summary showing:
- Total items in inventory
- Number of categorized items
- Number of uncategorized items
- Number of items with conflicting categories

## Examples

### Example 1: Fiber Optic Cables
If you have:
- Item A: "24-Core Fiber Optic Cable" → Category: "Fiber Optics"
- Item B: "24-Core Fiber Optic Cable" → Category: "Networking" (mistake)

The auto-assign feature will:
1. Detect these have the same name but different categories
2. Identify "Fiber Optics" as the most common category
3. Suggest unifying both items to "Fiber Optics"

### Example 2: Uncategorized Items
If you have items added without categories:
- Item C: "12V Battery"
- Item D: "Router" 

The list will show these in the uncategorized section, allowing you to:
- Manually assign them through the add/edit form, or
- Use category suggestions from similar items

## Benefits

✅ **Consistency**: Ensures all items with the same description use the same category
✅ **Organization**: Automatically groups related items together
✅ **Quick Review**: One-click view of all categorization issues
✅ **Easy Correction**: Batch apply category fixes with a single click
✅ **Data Quality**: Improves inventory organization and reporting accuracy

## Technical Details

### Supported Functions

#### `getCategoryAssignmentReport(items)`
Analyzes items and returns a detailed report:
- Items grouped by category
- Uncategorized items list
- Duplicate descriptions with conflicting categories
- Summary statistics

#### `autoAssignItemCategories(updates)`
Applies category assignments:
- Takes an array of `{ itemId, category }` objects
- Updates items with new category assignments
- Marks items as "categoryCustom" to prevent automatic re-categorization

### Component: CategoryAutoAssign
React component that provides the UI for:
- Viewing categorization issues
- Selecting items to fix
- Applying bulk category updates
- Displaying summary statistics

## Tips & Best Practices

1. **Review before applying**: Always check the suggested categories before applying bulk changes
2. **Regular maintenance**: Run the auto-assign feature periodically to catch new categorization issues
3. **Category naming**: Use consistent, meaningful category names for better organization
4. **Follow the most common**: The system assigns the most frequently used category for each description - this usually aligns with your existing structure

## Troubleshooting

**Q: Why are some items showing as uncategorized?**
A: Items added without selecting a category default to "General Materials". Use the edit form to assign them to specific categories.

**Q: Can I undo changes after applying?**
A: Yes, simply select the items again and assign them to the correct category, or manually edit them through the item management form.

**Q: What if I disagree with the suggested category?**
A: Don't select those items. Instead, manually edit the item's category through the add/edit form.

## See Also
- Inventory Management Guide
- Category Manager (rename, delete, merge categories)
- Item Management (add, edit, delete items)
