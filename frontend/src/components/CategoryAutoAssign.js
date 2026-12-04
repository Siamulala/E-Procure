import React, { useMemo, useState } from "react";
import { getCategoryAssignmentReport } from "../utils/categoryAutoAssign";

export default function CategoryAutoAssign({ items, onApplySuggestions }) {
  const [showReport, setShowReport] = useState(false);
  const [selectedSuggestions, setSelectedSuggestions] = useState(new Set());

  const report = useMemo(() => getCategoryAssignmentReport(items), [items]);

  const duplicatesByCategory = useMemo(() => {
    const grouped = new Map();
    report.duplicateDescriptions.forEach((dup) => {
      if (dup.categories.length > 1) {
        // Different items with same/similar names but different categories
        dup.items.forEach((item) => {
          const key = `${dup.description}`;
          if (!grouped.has(key)) {
            grouped.set(key, []);
          }
          grouped.get(key).push(item);
        });
      }
    });
    return grouped;
  }, [report]);

  const handleSelectAll = () => {
    if (selectedSuggestions.size === duplicatesByCategory.size) {
      setSelectedSuggestions(new Set());
    } else {
      setSelectedSuggestions(new Set(duplicatesByCategory.keys()));
    }
  };

  const handleToggleSuggestion = (description) => {
    const newSelected = new Set(selectedSuggestions);
    if (newSelected.has(description)) {
      newSelected.delete(description);
    } else {
      newSelected.add(description);
    }
    setSelectedSuggestions(newSelected);
  };

  const handleApply = () => {
    const updates = [];
    selectedSuggestions.forEach((description) => {
      const items = duplicatesByCategory.get(description);
      if (items && items.length > 0) {
        // Assign the most common category from the group
        const categories = items.map((item) => item.category || "General Materials");
        const categoryCount = new Map();
        categories.forEach((cat) => {
          categoryCount.set(cat, (categoryCount.get(cat) || 0) + 1);
        });
        const targetCategory = [...categoryCount.entries()].sort((a, b) => b[1] - a[1])[0][0];

        items.forEach((item) => {
          if (item.category !== targetCategory) {
            updates.push({ itemId: item.id, category: targetCategory });
          }
        });
      }
    });

    if (updates.length > 0) {
      onApplySuggestions(updates);
      setSelectedSuggestions(new Set());
      setShowReport(false);
    }
  };

  if (!report.duplicateDescriptions.length) {
    return (
      <details className="category-auto-assign">
        <summary>🔄 Auto-Assign Categories</summary>
        <p className="panel-copy">All items have consistent categorization.</p>
      </details>
    );
  }

  return (
    <details className="category-auto-assign" open={showReport}>
      <summary onClick={() => setShowReport(!showReport)}>
        🔄 Auto-Assign Categories ({report.duplicateDescriptions.filter((dup) => dup.categories.length > 1).length} issues)
      </summary>

      {showReport && (
        <div className="category-auto-assign__content">
          <p className="panel-copy">
            Items with the same description should use the same category. Select items below to unify their categories.
          </p>

          {report.uncategorized.length > 0 && (
            <div className="category-auto-assign__section">
              <h4>Uncategorized Items ({report.uncategorized.length})</h4>
              <ul style={{ paddingLeft: 20, fontSize: "0.9em" }}>
                {report.uncategorized.map((item) => (
                  <li key={item.id}>{item.name} (SKU: {item.sku})</li>
                ))}
              </ul>
              <p className="panel-copy" style={{ marginTop: 10, fontSize: "0.85em", color: "#666" }}>
                💡 Tip: Assign these items to appropriate categories to improve organization.
              </p>
            </div>
          )}

          {report.duplicateDescriptions.filter((dup) => dup.categories.length > 1).length > 0 && (
            <div className="category-auto-assign__section">
              <h4>Items with Conflicting Categories</h4>
              <table className="data-table" style={{ width: "100%", fontSize: "0.9em" }}>
                <thead>
                  <tr>
                    <th style={{ width: 30 }}>
                      <input
                        type="checkbox"
                        checked={selectedSuggestions.size === duplicatesByCategory.size && duplicatesByCategory.size > 0}
                        onChange={handleSelectAll}
                      />
                    </th>
                    <th>Item Description</th>
                    <th>Categories in Use</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {report.duplicateDescriptions
                    .filter((dup) => dup.categories.length > 1)
                    .map((dup, idx) => (
                      <tr key={idx}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedSuggestions.has(dup.description)}
                            onChange={() => handleToggleSuggestion(dup.description)}
                          />
                        </td>
                        <td>{dup.description}</td>
                        <td>{dup.categories.join(", ")}</td>
                        <td>{dup.count}</td>
                      </tr>
                    ))}
                </tbody>
              </table>

              {selectedSuggestions.size > 0 && (
                <div style={{ marginTop: 15, display: "flex", gap: 10 }}>
                  <button className="primary-btn" onClick={handleApply}>
                    Unify Categories for {selectedSuggestions.size} Item(s)
                  </button>
                  <button
                    className="secondary-btn"
                    onClick={() => setSelectedSuggestions(new Set())}
                  >
                    Clear Selection
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="category-auto-assign__section" style={{ marginTop: 20, padding: "10px", backgroundColor: "#f5f5f5", borderRadius: 4 }}>
            <h4>Summary</h4>
            <ul style={{ paddingLeft: 20, margin: 0 }}>
              <li>Total items: <strong>{report.total}</strong></li>
              <li>Categorized: <strong>{report.total - report.uncategorized.length}</strong></li>
              <li>Uncategorized: <strong>{report.uncategorized.length}</strong></li>
              <li>Items with conflicting categories: <strong>{report.duplicateDescriptions.filter((d) => d.categories.length > 1).length}</strong></li>
            </ul>
          </div>
        </div>
      )}

      <style>{`
        .category-auto-assign {
          margin: 20px 0;
          padding: 15px;
          border: 1px solid #ddd;
          border-radius: 6px;
          background-color: #fafafa;
        }
        .category-auto-assign summary {
          cursor: pointer;
          font-weight: 600;
          padding: 5px;
          user-select: none;
        }
        .category-auto-assign summary:hover {
          color: #0066cc;
        }
        .category-auto-assign__content {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid #ddd;
        }
        .category-auto-assign__section {
          margin: 20px 0;
        }
        .category-auto-assign__section h4 {
          margin: 0 0 10px 0;
          color: #333;
        }
      `}</style>
    </details>
  );
}
