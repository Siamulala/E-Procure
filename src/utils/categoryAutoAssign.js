/**
 * Auto-assign categories to items based on description similarity
 * Groups items with similar descriptions into the same category
 */

export function groupItemsByDescription(items) {
  const descriptionToCategory = new Map();
  const categoryGroups = new Map();

  items.forEach((item) => {
    const normalizedName = normalizeDescription(item.name);
    
    // Check if we've already grouped a similar item
    let assignedCategory = descriptionToCategory.get(normalizedName);
    
    if (!assignedCategory) {
      // Try to find existing category from items
      assignedCategory = findBestMatchingCategory(item.name, items, descriptionToCategory);
      
      if (!assignedCategory) {
        // Create new category from item name
        assignedCategory = extractCategoryFromName(item.name);
      }
      
      descriptionToCategory.set(normalizedName, assignedCategory);
    }

    if (!categoryGroups.has(assignedCategory)) {
      categoryGroups.set(assignedCategory, []);
    }
    categoryGroups.get(assignedCategory).push(item);
  });

  return {
    groupedItems: categoryGroups,
    suggestions: generateSuggestions(items, descriptionToCategory),
  };
}

/**
 * Normalize item description for comparison
 */
export function normalizeDescription(description) {
  return String(description || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[^a-z0-9\s]/g, "");
}

/**
 * Extract category keywords from item name
 */
export function extractCategoryFromName(itemName) {
  const keywords = extractKeywords(itemName);
  
  // Common category keywords
  const categoryPatterns = [
    { keywords: ["fiber", "optic", "cable", "foc", "splitter"], category: "Fiber Optics" },
    { keywords: ["battery", "bat", "backup", "power"], category: "Power & Backup" },
    { keywords: ["switch", "router", "gateway", "swtch", "networking", "ethernet"], category: "Networking Hardware" },
    { keywords: ["ont", "cpe", "modem", "router"], category: "Customer Premises (CPE)" },
    { keywords: ["wifi", "wireless", "access", "point"], category: "Wireless Equipment" },
    { keywords: ["patch", "cord", "cable", "connector"], category: "Connectivity" },
    { keywords: ["server", "storage", "backup"], category: "Infrastructure" },
    { keywords: ["tools", "kit", "equipment"], category: "Tools & Equipment" },
  ];

  for (const pattern of categoryPatterns) {
    if (keywords.some((keyword) => pattern.keywords.includes(keyword))) {
      return pattern.category;
    }
  }

  // If no pattern matched, use the first significant word as category
  if (keywords.length > 0) {
    return titleCase(keywords[0]);
  }

  return "General Materials";
}

/**
 * Extract keywords from item name
 */
function extractKeywords(itemName) {
  return String(itemName || "")
    .toLowerCase()
    .split(/[\s\-(),/]+/)
    .filter((word) => word.length > 2 && !/^\d+/.test(word))
    .slice(0, 5);
}

/**
 * Find best matching category from existing items
 */
function findBestMatchingCategory(itemName, items, descriptionMap) {
  const keywords = extractKeywords(itemName);
  let bestMatch = null;
  let bestScore = 0;

  items.forEach((item) => {
    if (!item.category || item.category === "General Materials") return;
    
    const categoryKeywords = extractKeywords(item.category);
    const itemKeywords = extractKeywords(item.name);
    
    // Count matching keywords
    const matchCount = itemKeywords.filter((keyword) =>
      categoryKeywords.some((catKeyword) => catKeyword.includes(keyword) || keyword.includes(catKeyword))
    ).length;

    if (matchCount > bestScore) {
      bestScore = matchCount;
      bestMatch = item.category;
    }
  });

  return bestMatch;
}

/**
 * Generate category assignment suggestions
 */
export function generateSuggestions(items, descriptionToCategory) {
  const suggestions = [];
  
  items.forEach((item) => {
    const normalized = normalizeDescription(item.name);
    const suggestedCategory = descriptionToCategory.get(normalized);
    
    if (suggestedCategory && item.category !== suggestedCategory) {
      suggestions.push({
        itemId: item.id,
        itemName: item.name,
        currentCategory: item.category || "General Materials",
        suggestedCategory,
      });
    }
  });

  return suggestions;
}

/**
 * Find all items with the same description
 */
export function findItemsWithSameDescription(itemName, items) {
  const normalized = normalizeDescription(itemName);
  return items.filter((item) => normalizeDescription(item.name) === normalized);
}

/**
 * Get category assignment report
 */
export function getCategoryAssignmentReport(items) {
  const report = {
    total: items.length,
    byCategory: new Map(),
    uncategorized: [],
    duplicateDescriptions: [],
  };

  items.forEach((item) => {
    const category = item.category || "General Materials";
    if (!report.byCategory.has(category)) {
      report.byCategory.set(category, []);
    }
    report.byCategory.get(category).push(item);

    if (!item.category) {
      report.uncategorized.push(item);
    }
  });

  // Find items with duplicate descriptions
  const descriptionMap = new Map();
  items.forEach((item) => {
    const normalized = normalizeDescription(item.name);
    if (!descriptionMap.has(normalized)) {
      descriptionMap.set(normalized, []);
    }
    descriptionMap.get(normalized).push(item);
  });

  descriptionMap.forEach((itemGroup, description) => {
    if (itemGroup.length > 1) {
      report.duplicateDescriptions.push({
        description: itemGroup[0].name,
        count: itemGroup.length,
        items: itemGroup,
        categories: [...new Set(itemGroup.map((item) => item.category || "General Materials"))],
      });
    }
  });

  return report;
}

/**
 * Title case a string
 */
function titleCase(str) {
  return String(str || "")
    .charAt(0)
    .toUpperCase() + String(str || "").slice(1);
}
