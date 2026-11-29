import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import "./App.css";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import InventoryDashboard from "./pages/InventoryDashboard";
import InventorySubmenu from "./pages/InventorySubmenu";
import InventoryStock from "./pages/InventoryStock";
import PurchaseRequests from "./pages/PurchaseRequests";
import Quotations from "./pages/Quotations";
import SupplierInvoices from "./pages/SupplierInvoices";
import Purchase from "./pages/Purchase";
import Reporting from "./pages/Reporting";
import Support from "./pages/Support";
import Settings from "./pages/Settings";
import Orders from "./pages/Orders";
import CompanyLogin from "./pages/CompanyLogin";
import Users from "./pages/Users";
import TestFlows from "./pages/TestFlows";
import AlwenOperations from "./pages/alwen/AlwenOperations";
import AlwenFeatures from "./pages/alwen/AlwenFeatures";
import AlwenAnalytics from "./pages/alwen/AlwenAnalytics";
import { InventoryProvider, useInventory } from "./contexts/InventoryContext";
import { canRoleViewMenu } from "./utils/menuAccess";
import { alwenApiRequest, isAlwenApiConfigured } from "./services/alwenApi";
import { THEMES } from "./utils/themes";
import { SETTINGS_SECTIONS, COMPANY_ADMIN_SETTINGS_SECTIONS, SYSTEM_ADMIN_SETTINGS_SECTIONS } from "./utils/settingsSections";
import { userPreferenceKey } from "./utils/userPreferences";

function SettingsPage(props) {
  const { section } = useParams();
  const allSections = [...SETTINGS_SECTIONS, ...COMPANY_ADMIN_SETTINGS_SECTIONS, ...SYSTEM_ADMIN_SETTINGS_SECTIONS];
  if (!allSections.some((entry) => entry.value === section)) return <Navigate to="/settings/account" replace />;
  return <Settings {...props} section={section} />;
}

function RequireAuth({ user, authReady }) {
  const { pathname } = useLocation();
  const { roleMenuPermissions } = useInventory();
  if (!authReady) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!canRoleViewMenu(user.role, pathname, roleMenuPermissions)) {
    return (
      <div className="page-card" role="alert">
        <h1 className="page-title">Access restricted</h1>
        <p className="page-subtitle">Your role does not have permission to view this menu. Contact an administrator if access is needed.</p>
      </div>
    );
  }
  return <Outlet />;
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed?.apiAuthenticated && !sessionStorage.getItem("alwenApiToken")) return null;
      return parsed;
    } catch (error) {
      return null;
    }
  });
  const [authReady, setAuthReady] = useState(true);

  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [themeSelection, setThemeSelection] = useState(null);
  const [, setPreferenceVersion] = useState(0);
  const themeKey = userPreferenceKey(user, "theme");
  const storedTheme = themeKey ? localStorage.getItem(themeKey) : null;
  const selectedTheme = themeSelection?.key === themeKey ? themeSelection.value : storedTheme;
  const theme = THEMES.some(({ value }) => value === selectedTheme) ? selectedTheme : "white";
  const readPreference = (key, valid, fallback) => {
    const storageKey = userPreferenceKey(user, key);
    const value = storageKey ? localStorage.getItem(storageKey) : null;
    return valid.includes(value) ? value : fallback;
  };
  const font = readPreference("font", ["system", "arial", "georgia"], "system");
  const contrast = readPreference("contrast", ["low", "standard", "high"], "standard");
  const changePreference = (key, value) => {
    const storageKey = userPreferenceKey(user, key);
    if (!storageKey) {
      window.alert("Sign in again before changing your preferences.");
      return;
    }
    try {
      if (value) localStorage.setItem(storageKey, value);
      else localStorage.removeItem(storageKey);
      setPreferenceVersion((version) => version + 1);
    } catch (error) {
      console.error("Could not save your preference.", error);
      window.alert("Could not save your preference in this browser.");
    }
  };

  const changeTheme = (value) => {
    if (!themeKey || !THEMES.some((themeOption) => themeOption.value === value)) {
      console.error("Could not save an invalid theme or a theme without an account.");
      return;
    }
    try {
      localStorage.setItem(themeKey, value);
      setThemeSelection({ key: themeKey, value });
    } catch (error) {
      console.error("Could not save the theme preference.", error);
      window.alert("Could not save your theme preference in this browser.");
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
    const deletedUsers = JSON.parse(localStorage.getItem("deleted-local-users") || "[]");
    if (!isAlwenApiConfigured() && storedUsers.length === 0) {
      const defaultUsers = [
        { name: "Admin", email: "admin@easyprocure.com", role: "System Admin", password: "admin" },
        { name: "Lucas Obadoh", email: "lucas.Obadoh@easyproure.com", role: "Admin", password: "lucas1234" }
      ];
      localStorage.setItem("users", JSON.stringify(defaultUsers.filter((entry) => !deletedUsers.includes(entry.email.toLowerCase()))));
    } else if (!isAlwenApiConfigured()) {
      const hasLucas = storedUsers.some((u) => u.email === "lucas.Obadoh@easyproure.com");
      if (!hasLucas && !deletedUsers.includes("lucas.obadoh@easyproure.com")) {
        storedUsers.push({ name: "Lucas Obadoh", email: "lucas.Obadoh@easyproure.com", role: "Admin", password: "lucas1234" });
        localStorage.setItem("users", JSON.stringify(storedUsers));
      }
    }
    if (savedUser) {
      const restoredUser = JSON.parse(savedUser);
      if (restoredUser?.apiAuthenticated && !sessionStorage.getItem("alwenApiToken")) {
        localStorage.removeItem("user");
      } else {
        setUser(restoredUser);
      }
    }
    setAuthReady(true);
    setOrders(JSON.parse(localStorage.getItem("orders") || "[]"));
    setInventory(JSON.parse(localStorage.getItem("inventory") || "[]"));
    setPurchases(JSON.parse(localStorage.getItem("purchases") || "[]"));
    setNotifications(JSON.parse(localStorage.getItem("notifications") || "[]"));
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  useEffect(() => {
    const expireApiSession = () => {
      sessionStorage.removeItem("alwenApiToken");
      localStorage.removeItem("user");
      setUser(null);
    };
    window.addEventListener("alwen:session-expired", expireApiSession);
    return () => window.removeEventListener("alwen:session-expired", expireApiSession);
  }, []);

  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("inventory", JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem("purchases", JSON.stringify(purchases));
  }, [purchases]);

  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify(notifications));
  }, [notifications]);

  const handleLogin = (u) => {
    if (u.apiToken) {
      const { apiToken, ...profile } = u;
      sessionStorage.setItem("alwenApiToken", apiToken);
      setUser(profile);
      localStorage.setItem("user", JSON.stringify(profile));
      return;
    }
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));
  };

  const handleLogout = async () => {
    if (sessionStorage.getItem("alwenApiToken")) {
      try {
        await alwenApiRequest("/auth/logout", { method: "POST" });
      } catch (error) {
        console.error("Could not revoke the Alwen API session during logout.", error);
      }
    }
    sessionStorage.removeItem("alwenApiToken");
    setUser(null);
    localStorage.removeItem("user");
  };

  const pushNotification = (msg) => {
    const next = [{ id: Date.now(), message: msg, date: new Date().toISOString() }, ...notifications];
    setNotifications(next);
  };

  return (
    <InventoryProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div className={`app-shell theme-${theme} font-${font} contrast-${contrast}`}>
          {user && <Sidebar user={user} />}
          <div className={`main-shell ${user ? "main-shell--with-sidebar" : ""}`}>
            {user && <Navbar user={user} onLogout={handleLogout} notifications={notifications} />}
            <main className={`main-content ${user ? "main-content--with-nav" : "main-content--auth"}`}>
              <Routes>
                <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <CompanyLogin onLogin={handleLogin} />} />
                <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <CompanyLogin onLogin={handleLogin} />} />
                <Route path="/company-login" element={user ? <Navigate to="/dashboard" replace /> : <CompanyLogin onLogin={handleLogin} />} />

                <Route element={<RequireAuth user={user} authReady={authReady} />}>
                  <Route path="/dashboard" element={<Navigate to="/inventory/dashboard" replace />} />
                  <Route path="/alwen/reports" element={user?.apiAuthenticated ? <AlwenAnalytics user={user} theme={theme} /> : <Navigate to="/dashboard" replace />} />
                  <Route path="/alwen/:section" element={user?.apiAuthenticated ? <AlwenFeatures user={user} /> : <Navigate to="/dashboard" replace />} />
                  <Route path="/orders" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="orders" /> : <Orders orders={orders} setOrders={setOrders} user={user} />} />
                  <Route path="/inventory" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="stock" /> : <InventoryStock user={user} />} />
                  <Route path="/inventory/dashboard" element={user?.apiAuthenticated ? <AlwenAnalytics user={user} theme={theme} compact /> : <InventoryDashboard theme={theme} />} />
                  <Route path="/inventory/suppliers" element={user?.apiAuthenticated ? <AlwenFeatures user={user} /> : <InventorySubmenu section="suppliers" />} />
                  <Route path="/inventory/supplier-invoices" element={user?.apiAuthenticated ? <AlwenFeatures user={user} initialSection="invoices" /> : <SupplierInvoices />} />
                  <Route path="/inventory/items" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="master" /> : <InventorySubmenu section="items" />} />
                  <Route path="/inventory/purchase-requests" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="requests" /> : <PurchaseRequests />} />
                  <Route path="/inventory/quotations" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="requests" /> : <Quotations />} />
                  <Route path="/inventory/purchase-orders" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="orders" /> : <InventorySubmenu section="purchase-orders" />} />
                  <Route path="/inventory/stock-in" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="orders" /> : <InventorySubmenu section="stock-in" user={user} />} />
                  <Route path="/inventory/stock-out" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="stock" /> : <InventorySubmenu section="stock-out" user={user} />} />
                  <Route path="/purchase" element={user?.apiAuthenticated ? <AlwenOperations user={user} theme={theme} initialTab="requests" /> : <Purchase orders={orders} setOrders={setOrders} setInventory={setInventory} purchases={purchases} setPurchases={setPurchases} user={user} pushNotification={pushNotification} />} />
                  <Route path="/test" element={<TestFlows user={user} setUser={setUser} orders={orders} setOrders={setOrders} purchases={purchases} setPurchases={setPurchases} inventory={inventory} setInventory={setInventory} pushNotification={pushNotification} />} />
                  <Route path="/reporting" element={user?.apiAuthenticated ? <Navigate to="/alwen/reports" replace /> : <Reporting />} />
                  <Route path="/support" element={<Support />} />
                  <Route path="/settings" element={<Navigate to="/settings/account" replace />} />
                  <Route path="/settings/:section" element={<SettingsPage user={user} setUser={setUser} theme={theme} onThemeChange={changeTheme} font={font} contrast={contrast} onPreferenceChange={changePreference} />} />
                  <Route path="/system-admin" element={user?.role === "System Admin" ? <Navigate to="/system-admin/companies" replace /> : <Navigate to="/dashboard" replace />} />
                  <Route path="/system-admin/:section" element={user?.role === "System Admin" ? <SettingsPage user={user} setUser={setUser} theme={theme} onThemeChange={changeTheme} font={font} contrast={contrast} onPreferenceChange={changePreference} /> : <Navigate to="/dashboard" replace />} />
                  <Route path="/users" element={<Users />} />
                </Route>

                <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </Router>
    </InventoryProvider>
  );
}

export default App;
