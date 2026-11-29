import React, { useEffect, useRef, useState } from "react";

export default function ActionMenu({ label = "⋯", title = "More options", items = [] }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="dashboard-actions" ref={containerRef}>
      <button
        type="button"
        className="dashboard-actions-toggle"
        onClick={() => setOpen((value) => !value)}
        title={title}
        aria-haspopup="true"
        aria-expanded={open}
      >
        {label}
      </button>
      {open ? (
        <div className="dashboard-actions-menu">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              className="dashboard-action-item"
              onClick={() => {
                setOpen(false);
                if (item.onClick) item.onClick();
              }}
              disabled={item.disabled}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}