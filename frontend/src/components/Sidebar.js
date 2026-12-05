import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useInventory } from "../contexts/InventoryContext";
import { canRoleViewMenu } from "../utils/menuAccess";
import { SETTINGS_SECTIONS, COMPANY_ADMIN_SETTINGS_SECTIONS, SYSTEM_ADMIN_SETTINGS_SECTIONS } from "../utils/settingsSections";
import "../styles/Sidebar.css";

const links = [
  { to: "/reporting", label: "Reporting", icon: "◌" },
  { to: "/support", label: "Support", icon: "✉" },
];

const groups = [
  { name: "Purchase", icon: "▣", links: [
    { to: "/inventory/purchase-orders", label: "Purchase Orders" },
    { to: "/inventory/purchase-requests", label: "Purchase Requests" },
    { to: "/inventory/quotations", label: "Purchase Quotation" },
  ] },
  { name: "Supplier", icon: "◇", links: [
    { to: "/inventory/suppliers", label: "Supplier Details" },
    { to: "/inventory/supplier-invoices", label: "Supplier Invoice" },
  ] },
  { name: "Stock", icon: "▤", links: [
    { to: "/inventory/stock-in", label: "Stock In" },
    { to: "/inventory/stock-out", label: "Stock Out" },
  ] },
];

export default function Sidebar({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    currentRole,
    notifications,
    markNotificationRead,
    roleMenuPermissions,
  } = useInventory();
  const canViewDashboard = canRoleViewMenu(user?.role, "/inventory/dashboard", roleMenuPermissions);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState(() => Object.fromEntries(groups.map((group) => [group.name, false])));
  const [showNotifications, setShowNotifications] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(() => location.pathname.startsWith("/settings"));
  const [systemAdminOpen, setSystemAdminOpen] = useState(() => location.pathname.startsWith("/system-admin"));
  useEffect(() => {
    if (location.pathname.startsWith("/settings")) setSettingsOpen(true);
    if (location.pathname.startsWith("/system-admin")) setSystemAdminOpen(true);
  }, [location.pathname]);
  const visibleNotifications = notifications.filter((notification) => notification.targetRoles.includes(currentRole));
  const unreadCount = visibleNotifications.filter((notification) => !notification.read).length;
  const canViewInventory = canRoleViewMenu(user?.role, "/inventory", roleMenuPermissions);
  const hasInventoryChildren = canViewInventory || groups.some((group) => (
    group.links.some((link) => canRoleViewMenu(user?.role, link.to, roleMenuPermissions))
  ));
  const visibleCoreLinks = [...links, ...(user?.apiAuthenticated ? [
    { to: "/alwen/contracts", label: "Contracts", icon: "▤" },
    { to: "/alwen/reports", label: "Procurement reports", icon: "◌" },
    { to: "/alwen/notifications", label: "Notifications", icon: "◉" },
    ...(user.role === "Admin" ? [{ to: "/alwen/qbo", label: "QuickBooks", icon: "↔" }] : [])
  ] : [])].filter((link) => canRoleViewMenu(user?.role, link.to, roleMenuPermissions));

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <div className="brand-badge" style={{ width: "100%", display: "flex", alignItems: "center" }}>
            <span style={{ fontSize: "16px", fontWeight: 700, lineHeight: "1.2", color: "var(--sidebar-text-strong, #fff)" }}>Inventory Management</span>
          </div>
        </div>
      </div>

      {!user?.apiAuthenticated && showNotifications ? (
        <section id="sidebar-notifications" className="sidebar-notifications">
          <strong>Alerts for {currentRole} ({unreadCount} unread)</strong>
          {visibleNotifications.length ? visibleNotifications.map((notification) => (
            <button
              type="button"
              key={notification.id}
              className={`sidebar-notification-item ${notification.read ? "" : "unread"}`}
              onClick={() => {
                markNotificationRead(notification.id);
                setShowNotifications(false);
                navigate(notification.link);
              }}
            >
              <span>{notification.title}</span>
              <small>{notification.message}</small>
              <small>{notification.timestamp}</small>
            </button>
          )) : <p>No alerts for this role.</p>}
        </section>
      ) : null}

      <div className="sidebar-section">
        <p className="sidebar-section-label">Menu</p>
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {canViewDashboard ? (
              <li>
                <NavLink
                  to="/inventory/dashboard"
                  end
                  className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                >
                  <span className="nav-icon" aria-hidden="true">▦</span>
                  <span>Dashboard</span>
                </NavLink>
              </li>
            ) : null}
            {hasInventoryChildren ? <li className="nav-group">
              <button
                type="button"
                className={`nav-group-title ${location.pathname.startsWith("/inventory") && location.pathname !== "/inventory/dashboard" ? "active" : ""}`}
                aria-expanded={inventoryOpen}
                aria-controls="inventory-submenu"
                onClick={() => {
                  setSettingsOpen(false);
                  setSystemAdminOpen(false);
                  if (inventoryOpen) {
                    setOpenGroups(Object.fromEntries(groups.map((group) => [group.name, false])));
                  }
                  setInventoryOpen((current) => !current);
                }}
              >
                <span className="nav-icon" aria-hidden="true">▣</span>
                <span>Inventory</span>
                <span className="nav-group-arrow" aria-hidden="true">{inventoryOpen ? "▲" : "▼"}</span>
              </button>
              <ul id="inventory-submenu" className="nav-sublist" hidden={!inventoryOpen}>
                {canViewInventory ? (
                  <li><NavLink to="/inventory" end className={({ isActive }) => `nav-link nav-link--nested ${isActive ? "active" : ""}`}>
                    Inventory Stock
                  </NavLink></li>
                ) : null}
                {groups.map((group) => {
              const visibleLinks = group.links.filter((link) => canRoleViewMenu(user?.role, link.to, roleMenuPermissions));
              if (!visibleLinks.length) return null;
              const menuId = `${group.name.toLowerCase()}-submenu`;
              return (
                <li className="nav-group" key={group.name}>
                  <button
                    type="button"
                    className={`nav-group-title ${visibleLinks.some((link) => location.pathname === link.to) ? "active" : ""}`}
                    aria-expanded={openGroups[group.name]}
                    aria-controls={menuId}
                    onClick={() => setOpenGroups((current) => {
                      const next = Object.fromEntries(Object.keys(current).map((name) => [name, false]));
                      next[group.name] = !current[group.name];
                      return next;
                    })}
                  >
                    <span className="nav-icon" aria-hidden="true">{group.icon}</span>
                    <span>{group.name}</span>
                    <span className="nav-group-arrow" aria-hidden="true">{openGroups[group.name] ? "▲" : "▼"}</span>
                  </button>
                  <ul id={menuId} className="nav-sublist" hidden={!openGroups[group.name]}>
                    {visibleLinks.map((link) => (
                      <li key={link.to}>
                        <NavLink to={link.to} end className={({ isActive }) => `nav-link nav-link--nested ${isActive ? "active" : ""}`}>
                          {link.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </li>
              );
                })}
              </ul>
            </li> : null}
            {visibleCoreLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <li key={link.to}>
                  <NavLink to={link.to} end className={`nav-link ${isActive ? "active" : ""}`}>
                    <span className="nav-icon">{link.icon}</span>
                    <span>{link.label}</span>
                  </NavLink>
                </li>
              );
            })}
            {canRoleViewMenu(user?.role, "/settings", roleMenuPermissions) ? <li className="nav-group">
              <button type="button" className={`nav-group-title ${location.pathname.startsWith("/settings") ? "active" : ""}`}
                aria-expanded={settingsOpen} aria-controls="settings-submenu" onClick={() => {
                  setInventoryOpen(false);
                  setSystemAdminOpen(false);
                  setSettingsOpen((open) => !open);
                }}>
                <span className="nav-icon" aria-hidden="true">⚙</span><span>Settings</span>
                <span className="nav-group-arrow" aria-hidden="true">{settingsOpen ? "▲" : "▼"}</span>
              </button>
              <ul id="settings-submenu" className="nav-sublist" hidden={!settingsOpen}>
                {SETTINGS_SECTIONS.map((section) => <li key={section.value}>
                  <NavLink to={`/settings/${section.value}`} className={({ isActive }) => `nav-link nav-link--nested ${isActive ? "active" : ""}`}>{section.label}</NavLink>
                </li>)}
                {user?.role === "Company Admin" && <li className="nav-sublist-divider"><strong className="nav-sublist-label">Company Admin</strong></li>}
                {user?.role === "Company Admin" && COMPANY_ADMIN_SETTINGS_SECTIONS.map((section) => <li key={section.value}>
                  <NavLink to={`/settings/${section.value}`} className={({ isActive }) => `nav-link nav-link--nested ${isActive ? "active" : ""}`}>{section.label}</NavLink>
                </li>)}
              </ul>
            </li> : null}
            {user?.role === "System Admin" ? <li className="nav-group">
              <button type="button" className={`nav-group-title ${location.pathname.startsWith("/system-admin") ? "active" : ""}`}
                aria-expanded={systemAdminOpen} aria-controls="system-admin-submenu" onClick={() => {
                  setInventoryOpen(false);
                  setSettingsOpen(false);
                  setSystemAdminOpen((open) => !open);
                }}>
                <span className="nav-icon" aria-hidden="true">👑</span><span>System Admin</span>
                <span className="nav-group-arrow" aria-hidden="true">{systemAdminOpen ? "▲" : "▼"}</span>
              </button>
              <ul id="system-admin-submenu" className="nav-sublist" hidden={!systemAdminOpen}>
                {SYSTEM_ADMIN_SETTINGS_SECTIONS.map((section) => <li key={section.value}>
                  <NavLink to={`/system-admin/${section.value}`} className={({ isActive }) => `nav-link nav-link--nested ${isActive ? "active" : ""}`}>{section.label}</NavLink>
                </li>)}
              </ul>
            </li> : null}
          </ul>
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-footer-card">
          <strong>Procurement flow</strong>
          <span>Track demand, suppliers, and stock in one place.</span>
        </div>
      </div>
    </aside>
  );
}

