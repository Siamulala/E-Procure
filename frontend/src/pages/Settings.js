// src/pages/Settings.js
import React, { useState, useEffect, useMemo } from "react";
import { useInventory } from "../contexts/InventoryContext";
import { MENU_ACCESS_ITEMS } from "../utils/menuAccess";
import { THEMES } from "../utils/themes";
import { companyLogoDataUri, getCompanyLogoDataUri, setCompanyLogo, setSystemCompanyLogo } from "../utils/companyBrand";

export default function Settings({ user, setUser, theme = "white", onThemeChange, section = "account", font = "system", contrast = "standard", onPreferenceChange }) {
  const { roleMenuPermissions, setRoleMenuPermissions } = useInventory();
  const isCompanyAdmin = user?.role === "Company Admin";
  const isSystemAdmin = user?.role === "System Admin";
  const [profile, setProfile] = useState({
    name: user?.name || "",
    role: user?.role || "",
    profilePic: user?.profilePic || ""
  });
  const [companyDetails, setCompanyDetails] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("companyDetails") || "null");
    return stored || {
      name: "Easy-Procure",
      address: "",
      phone: "",
      email: ""
    };
  });
  const [systemCompanyDetails, setSystemCompanyDetails] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("systemCompanyDetails") || "null");
    return stored || {
      name: "Easy-Procure",
      address: "",
      phone: "",
      email: ""
    };
  });
  const [systemLogoPreview, setSystemLogoPreview] = useState(() => getCompanyLogoDataUri());
  const [companyLogoPreview, setCompanyLogoPreview] = useState(() => getCompanyLogoDataUri());
  const [companies, setCompanies] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("systemCompanies") || "null");
    return stored || [
      { id: "COMP-1", name: "Easy-Procure", address: "", phone: "", email: "" }
    ];
  });
  const [companyUsers, setCompanyUsers] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("companyUsers") || "null");
    return stored || {};
  });
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [newCompanyForm, setNewCompanyForm] = useState({ name: "", address: "", phone: "", email: "" });
  const [editingCompanyId, setEditingCompanyId] = useState(null);
  const [newCompanyUserForm, setNewCompanyUserForm] = useState({ name: "", email: "", role: "Staff", password: "" });
  const [editingCompanyUserId, setEditingCompanyUserId] = useState(null);
  const [systemUsers, setSystemUsers] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("systemUsers") || "null");
    return stored || [];
  });
  const [newSystemUserForm, setNewSystemUserForm] = useState({ name: "", email: "", role: "Staff", password: "" });

  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [newRole, setNewRole] = useState("");
  const [selectedRoleForEdit, setSelectedRoleForEdit] = useState(null);
  const [rolePermissions, setRolePermissions] = useState({});
  const [newUserForm, setNewUserForm] = useState({ name: "", email: "", role: "Staff", password: "" });
  const [editingUserEmail, setEditingUserEmail] = useState(null);
  const [editingUserForm, setEditingUserForm] = useState({ name: "", email: "", role: "Staff" });
  const [selectedUserEmail, setSelectedUserEmail] = useState(null);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [passwordMessage, setPasswordMessage] = useState("");

  const availablePermissions = useMemo(() => [
    "view_dashboard",
    "view_inventory",
    "edit_inventory",
    "delete_inventory",
    "view_orders",
    "edit_orders",
    "view_purchase",
    "approve_purchase",
    "view_reporting",
    "manage_users",
    "manage_roles"
  ], []);

  useEffect(() => {
    // Load roles and permissions from localStorage
    const storedRoles = JSON.parse(localStorage.getItem("roles") || "[]");
    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
    const storedPermissions = JSON.parse(localStorage.getItem("rolePermissions") || "{}");

    if (storedRoles.length === 0) {
      const defaultRoles = ["Admin", "Director", "Manager", "Staff"];
      const defaultPermissions = {
        Admin: availablePermissions,
        Director: ["view_dashboard", "view_inventory", "view_orders", "approve_purchase", "view_purchase", "view_reporting"],
        Manager: ["view_dashboard", "view_inventory", "edit_inventory", "view_orders", "view_purchase"],
        Staff: ["view_dashboard", "view_inventory"]
      };
      localStorage.setItem("roles", JSON.stringify(defaultRoles));
      localStorage.setItem("rolePermissions", JSON.stringify(defaultPermissions));
      setRoles(defaultRoles);
      setRolePermissions(defaultPermissions);
    } else {
      setRoles(storedRoles);
      setRolePermissions(storedPermissions);
    }
    setUsers(storedUsers);
  }, [availablePermissions]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const handleProfilePicUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 1024 * 1024) {
      alert("Choose a PNG, JPEG or WebP image smaller than 1 MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProfile((current) => ({ ...current, profilePic: reader.result }));
    reader.onerror = () => alert("Could not read the profile picture.");
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      alert("Please enter a name.");
      return;
    }
    if (user?.apiAuthenticated) {
      alert("API account profiles cannot be updated here.");
      return;
    }
    const updatedProfile = { ...profile, name: profile.name.trim() };
    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
    const index = storedUsers.findIndex((entry) => entry.email?.toLowerCase() === user?.email?.toLowerCase());
    if (index < 0) {
      alert("Account not found. Sign in again before saving your profile.");
      return;
    }
    storedUsers[index] = { ...storedUsers[index], ...updatedProfile };
    localStorage.setItem("users", JSON.stringify(storedUsers));
    setUsers(storedUsers);
    setUser({ ...user, ...updatedProfile });
    alert("Profile updated successfully!");
  };

  const handleChangePassword = (event) => {
    event.preventDefault();
    setPasswordMessage("");
    if (user?.apiAuthenticated) {
      setPasswordMessage("API passwords must be reset from the sign-in page.");
      return;
    }
    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
    const index = storedUsers.findIndex((entry) => entry.email?.toLowerCase() === user?.email?.toLowerCase());
    if (index < 0 || storedUsers[index].password !== passwords.current) {
      setPasswordMessage("The current password is incorrect.");
    } else if (passwords.next.length < 8 || passwords.next !== passwords.next.trim()) {
      setPasswordMessage("Use at least 8 characters without leading or trailing spaces.");
    } else if (passwords.next !== passwords.confirm) {
      setPasswordMessage("The new passwords do not match.");
    } else {
      storedUsers[index] = { ...storedUsers[index], password: passwords.next };
      localStorage.setItem("users", JSON.stringify(storedUsers));
      setUsers(storedUsers);
      setUser({ ...user, password: passwords.next });
      setPasswords({ current: "", next: "", confirm: "" });
      setPasswordMessage("Password updated successfully.");
    }
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 1024 * 1024) {
      alert("Choose a PNG, JPEG or WebP logo smaller than 1 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onPreferenceChange("logo", reader.result);
    reader.onerror = () => alert("Could not read the logo.");
    reader.readAsDataURL(file);
  };

  const handleCompanyLogoUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 1024 * 1024) {
      alert("Choose a PNG, JPEG or WebP logo smaller than 1 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCompanyLogoPreview(reader.result);
      setCompanyLogo(reader.result);
      alert("Company logo updated. It will appear in document headers.");
    };
    reader.onerror = () => alert("Could not read the logo.");
    reader.readAsDataURL(file);
  };

  const handleAddRole = () => {
    if (!newRole.trim()) {
      alert("Please enter a role name");
      return;
    }
    if (roles.includes(newRole)) {
      alert("Role already exists");
      return;
    }
    const updatedRoles = [...roles, newRole];
    setRoles(updatedRoles);
    const updatedPermissions = { ...rolePermissions, [newRole]: [] };
    const updatedMenuPermissions = {
      ...roleMenuPermissions,
      [newRole]: MENU_ACCESS_ITEMS.map((menu) => menu.path),
    };
    setRolePermissions(updatedPermissions);
    setRoleMenuPermissions(updatedMenuPermissions);
    localStorage.setItem("roles", JSON.stringify(updatedRoles));
    localStorage.setItem("rolePermissions", JSON.stringify(updatedPermissions));
    localStorage.setItem("roleMenuPermissions", JSON.stringify(updatedMenuPermissions));
    setNewRole("");
  };

  const handlePermissionToggle = (permission) => {
    if (!selectedRoleForEdit) return;
    const perms = rolePermissions[selectedRoleForEdit] || [];
    const updated = perms.includes(permission)
      ? perms.filter(p => p !== permission)
      : [...perms, permission];
    const updatedPermissions = { ...rolePermissions, [selectedRoleForEdit]: updated };
    setRolePermissions(updatedPermissions);
    localStorage.setItem("rolePermissions", JSON.stringify(updatedPermissions));
  };

  const handleMenuPermissionToggle = (menuPath) => {
    if (!selectedRoleForEdit || selectedRoleForEdit === "Admin") return;
    const roleMenus = roleMenuPermissions[selectedRoleForEdit]
      || MENU_ACCESS_ITEMS.map((menu) => menu.path);
    const updatedRoleMenus = roleMenus.includes(menuPath)
      ? roleMenus.filter((path) => path !== menuPath)
      : [...roleMenus, menuPath];
    const updatedMenuPermissions = {
      ...roleMenuPermissions,
      [selectedRoleForEdit]: updatedRoleMenus,
    };
    setRoleMenuPermissions(updatedMenuPermissions);
    localStorage.setItem("roleMenuPermissions", JSON.stringify(updatedMenuPermissions));
  };

  const handleDeleteRole = (roleName) => {
    if (["Admin", "Director"].includes(roleName)) {
      alert("Cannot delete system roles");
      return;
    }
    if (window.confirm(`Delete role "${roleName}"?`)) {
      const updatedRoles = roles.filter(r => r !== roleName);
      const updatedPermissions = { ...rolePermissions };
      const updatedMenuPermissions = { ...roleMenuPermissions };
      delete updatedPermissions[roleName];
      delete updatedMenuPermissions[roleName];
      setRoles(updatedRoles);
      setRolePermissions(updatedPermissions);
      setRoleMenuPermissions(updatedMenuPermissions);
      localStorage.setItem("roles", JSON.stringify(updatedRoles));
      localStorage.setItem("rolePermissions", JSON.stringify(updatedPermissions));
      localStorage.setItem("roleMenuPermissions", JSON.stringify(updatedMenuPermissions));
      setSelectedRoleForEdit(null);
    }
  };

  const handleAddNewUser = (e) => {
    e.preventDefault();
    if (!newUserForm.email || !newUserForm.name) {
      alert("Name and email required");
      return;
    }
    if (users.find((u) => u.email === newUserForm.email)) {
      alert("User already exists");
      return;
    }
    const newUser = { ...newUserForm, password: newUserForm.password || "tempPassword123" };
    const updatedUsers = [...users, newUser];
    const deletedUsers = JSON.parse(localStorage.getItem("deleted-local-users") || "[]");
    localStorage.setItem("deleted-local-users", JSON.stringify(deletedUsers.filter((email) => email !== newUser.email.toLowerCase())));
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setNewUserForm({ name: "", email: "", role: "Staff", password: "" });
    alert("User added successfully!");
  };

  const handleEditUser = (userEmail) => {
    const userToEdit = users.find(u => u.email === userEmail);
    if (userToEdit) {
      setSelectedUserEmail(userEmail);
      setEditingUserEmail(userEmail);
      setEditingUserForm({ name: userToEdit.name, email: userToEdit.email, role: userToEdit.role });
    }
  };

  const selectUser = (userEmail) => {
    setSelectedUserEmail((current) => (current === userEmail ? null : userEmail));
  };

  const handleSaveEditUser = () => {
    if (!editingUserForm.name || !editingUserForm.email) {
      alert("Name and email required");
      return;
    }
    // Check if new email already exists (but allow same email)
    if (editingUserForm.email !== editingUserEmail && users.find(u => u.email === editingUserForm.email)) {
      alert("Email already in use");
      return;
    }
    const updatedUsers = users.map(u =>
      u.email === editingUserEmail
        ? { ...u, name: editingUserForm.name, email: editingUserForm.email, role: editingUserForm.role }
        : u
    );
    const deletedUsers = JSON.parse(localStorage.getItem("deleted-local-users") || "[]");
    localStorage.setItem("deleted-local-users", JSON.stringify(deletedUsers.filter((email) => email !== editingUserForm.email.toLowerCase())));
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setEditingUserEmail(null);
    setEditingUserForm({ name: "", email: "", role: "Staff" });
    alert("User updated successfully!");
  };

  const handleDeleteUser = (userEmail) => {
    if (user?.apiAuthenticated) {
      alert("API accounts cannot be deleted from browser-local user settings.");
      return;
    }
    if (!user?.email) {
      alert("Sign in again before deleting a user.");
      return;
    }
    if (userEmail.toLowerCase() === user?.email?.toLowerCase()) {
      alert("Cannot delete your own account");
      return;
    }
    if (window.confirm("Are you sure you want to delete this user?")) {
      const updatedUsers = users.filter(u => u.email !== userEmail);
      const deletedUsers = JSON.parse(localStorage.getItem("deleted-local-users") || "[]");
      localStorage.setItem("deleted-local-users", JSON.stringify([...new Set([...deletedUsers, userEmail.toLowerCase()])]));
      setUsers(updatedUsers);
      localStorage.setItem("users", JSON.stringify(updatedUsers));
      if (editingUserEmail === userEmail) {
        setEditingUserEmail(null);
      }
      if (selectedUserEmail === userEmail) {
        setSelectedUserEmail(null);
      }
    }
  };

  const handleResetUserPassword = (userEmail) => {
    const tempPassword = "TempPass" + Math.random().toString(36).slice(-6);
    const updatedUsers = users.map(u =>
      u.email === userEmail ? { ...u, password: tempPassword } : u
    );
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    alert(`Password reset to: ${tempPassword}`);
  };

  const handleUpdateRole = (userEmail, newRole) => {
    const updatedUsers = users.map(u =>
      u.email === userEmail ? { ...u, role: newRole } : u
    );
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };

  const handleAddCompany = (e) => {
    e.preventDefault();
    if (!newCompanyForm.name.trim()) {
      alert("Company name is required.");
      return;
    }
    if (companies.some(c => c.name.toLowerCase() === newCompanyForm.name.toLowerCase())) {
      alert("Company already exists.");
      return;
    }
    const newCompany = {
      id: "COMP-" + Date.now(),
      name: newCompanyForm.name.trim(),
      address: newCompanyForm.address.trim(),
      phone: newCompanyForm.phone.trim(),
      email: newCompanyForm.email.trim(),
    };
    const updated = [...companies, newCompany];
    setCompanies(updated);
    localStorage.setItem("systemCompanies", JSON.stringify(updated));
    setNewCompanyForm({ name: "", address: "", phone: "", email: "" });
    alert("Company added successfully!");
  };

  const handleEditCompany = (id) => {
    const company = companies.find(c => c.id === id);
    if (company) {
      setEditingCompanyId(id);
      setNewCompanyForm({ name: company.name, address: company.address, phone: company.phone, email: company.email });
    }
  };

  const handleSaveCompanyEdit = () => {
    if (!newCompanyForm.name.trim()) {
      alert("Company name is required.");
      return;
    }
    const updated = companies.map(c =>
      c.id === editingCompanyId
        ? { ...c, name: newCompanyForm.name.trim(), address: newCompanyForm.address.trim(), phone: newCompanyForm.phone.trim(), email: newCompanyForm.email.trim() }
        : c
    );
    setCompanies(updated);
    localStorage.setItem("systemCompanies", JSON.stringify(updated));
    setEditingCompanyId(null);
    setNewCompanyForm({ name: "", address: "", phone: "", email: "" });
    alert("Company updated successfully!");
  };

  const handleDeleteCompany = (id) => {
    if (!window.confirm("Delete this company? All its users and data will be removed.")) return;
    const updated = companies.filter(c => c.id !== id);
    setCompanies(updated);
    const nextCompanyUsers = { ...companyUsers };
    delete nextCompanyUsers[id];
    setCompanyUsers(nextCompanyUsers);
    localStorage.setItem("systemCompanies", JSON.stringify(updated));
    localStorage.setItem("companyUsers", JSON.stringify(nextCompanyUsers));
    if (selectedCompanyId === id) setSelectedCompanyId(null);
    alert("Company deleted.");
  };

  const handleSelectCompany = (id) => {
    setSelectedCompanyId(id);
    setEditingCompanyId(null);
  };

  const handleAddCompanyUser = (e) => {
    e.preventDefault();
    if (!selectedCompanyId) return;
    if (!newCompanyUserForm.email || !newCompanyUserForm.name) {
      alert("Name and email required.");
      return;
    }
    const users = companyUsers[selectedCompanyId] || [];
    if (users.some(u => u.email.toLowerCase() === newCompanyUserForm.email.toLowerCase())) {
      alert("User already exists in this company.");
      return;
    }
    const newUser = {
      id: "USER-" + Date.now(),
      name: newCompanyUserForm.name.trim(),
      email: newCompanyUserForm.email.trim(),
      role: newCompanyUserForm.role,
      password: newCompanyUserForm.password || "tempPassword123",
      companyId: selectedCompanyId,
    };
    const updated = [...users, newUser];
    const nextCompanyUsers = { ...companyUsers, [selectedCompanyId]: updated };
    setCompanyUsers(nextCompanyUsers);
    localStorage.setItem("companyUsers", JSON.stringify(nextCompanyUsers));
    setNewCompanyUserForm({ name: "", email: "", role: "Staff", password: "" });
    alert("Company user added successfully!");
  };

  const handleEditCompanyUser = (userId) => {
    if (!selectedCompanyId) return;
    const users = companyUsers[selectedCompanyId] || [];
    const user = users.find(u => u.id === userId);
    if (user) {
      setEditingCompanyUserId(userId);
      setNewCompanyUserForm({ name: user.name, email: user.email, role: user.role, password: "" });
    }
  };

  const handleSaveCompanyUserEdit = () => {
    if (!selectedCompanyId || !editingCompanyUserId) return;
    if (!newCompanyUserForm.email || !newCompanyUserForm.name) {
      alert("Name and email required.");
      return;
    }
    const users = companyUsers[selectedCompanyId] || [];
    const updated = users.map(u =>
      u.id === editingCompanyUserId
        ? { ...u, name: newCompanyUserForm.name.trim(), email: newCompanyUserForm.email.trim(), role: newCompanyUserForm.role }
        : u
    );
    const nextCompanyUsers = { ...companyUsers, [selectedCompanyId]: updated };
    setCompanyUsers(nextCompanyUsers);
    localStorage.setItem("companyUsers", JSON.stringify(nextCompanyUsers));
    setEditingCompanyUserId(null);
    setNewCompanyUserForm({ name: "", email: "", role: "Staff", password: "" });
    alert("Company user updated successfully!");
  };

  const handleDeleteCompanyUser = (userId) => {
    if (!selectedCompanyId) return;
    if (!window.confirm("Delete this user from this company?")) return;
    const users = companyUsers[selectedCompanyId] || [];
    const updated = users.filter(u => u.id !== userId);
    const nextCompanyUsers = { ...companyUsers, [selectedCompanyId]: updated };
    setCompanyUsers(nextCompanyUsers);
    localStorage.setItem("companyUsers", JSON.stringify(nextCompanyUsers));
    if (editingCompanyUserId === userId) setEditingCompanyUserId(null);
    alert("Company user deleted.");
  };

  const handleAddSystemUser = (e) => {
    e.preventDefault();
    if (!newSystemUserForm.email || !newSystemUserForm.name) {
      alert("Name and email required.");
      return;
    }
    if (systemUsers.some(u => u.email.toLowerCase() === newSystemUserForm.email.toLowerCase())) {
      alert("User already exists.");
      return;
    }
    const newUser = { ...newSystemUserForm, password: newSystemUserForm.password || "tempPassword123" };
    const updated = [...systemUsers, newUser];
    setSystemUsers(updated);
    localStorage.setItem("systemUsers", JSON.stringify(updated));
    setNewSystemUserForm({ name: "", email: "", role: "Staff", password: "" });
    alert("System user added successfully!");
  };

  const handleUpdateSystemUserRole = (email, newRole) => {
    const updated = systemUsers.map(u =>
      u.email === email ? { ...u, role: newRole } : u
    );
    setSystemUsers(updated);
    localStorage.setItem("systemUsers", JSON.stringify(updated));
  };

  const handleResetSystemUserPassword = (email) => {
    const tempPassword = "TempPass" + Math.random().toString(36).slice(-6);
    const updated = systemUsers.map(u =>
      u.email === email ? { ...u, password: tempPassword } : u
    );
    setSystemUsers(updated);
    localStorage.setItem("systemUsers", JSON.stringify(updated));
    alert(`Password reset to: ${tempPassword}`);
  };

  const handleDeleteSystemUser = (email) => {
    if (!window.confirm("Delete this system user?")) return;
    const updated = systemUsers.filter(u => u.email !== email);
    setSystemUsers(updated);
    localStorage.setItem("systemUsers", JSON.stringify(updated));
    alert("System user deleted.");
  };

  return (
    <div style={{ background: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}>
      <h1>Settings</h1>
      <h2>{user?.name || "Guest"}</h2>

      {section === "appearance" && <section className="settings-appearance">
        <h2>Appearance</h2>
        <label htmlFor="settings-theme">Color theme</label>
        <select id="settings-theme" className="input-field" value={theme} onChange={(event) => onThemeChange(event.target.value)} disabled={!onThemeChange || (!user?.email && user?.id == null)}>
          {THEMES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
        <label htmlFor="settings-font">Font</label>
        <select id="settings-font" className="input-field" value={font} onChange={(event) => onPreferenceChange("font", event.target.value)} disabled={!onPreferenceChange}>
          <option value="system">System</option><option value="arial">Arial</option><option value="georgia">Georgia</option>
        </select>
        <label htmlFor="settings-logo">Company logo for navigation and documents</label>
        <div style={{ marginBottom: "16px", padding: "16px", backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
          <p className="panel-copy" style={{ marginBottom: "12px" }}>Current logo:</p>
          <img src={getCompanyLogoDataUri(user)} alt="Current company logo" style={{ width: "240px", height: "auto", maxHeight: "140px", objectFit: "contain", border: "none", background: "transparent" }} />
        </div>
        <input id="settings-logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogoUpload} disabled={!onPreferenceChange} />
        <button type="button" className="secondary-btn" onClick={() => onPreferenceChange("logo", "")} disabled={!onPreferenceChange}>Restore default logo</button>
        <p className="panel-copy">Your choice is saved for your account on this browser. Supported formats: PNG, JPEG, WebP (max 1 MB).</p>
      </section>}

      {section === "privacy" && <section className="settings-appearance">
        <h2>Privacy</h2>
        {user?.apiAuthenticated ? <p>API passwords must be reset from the sign-in page.</p> : <form onSubmit={handleChangePassword}>
          <label>Current password<input className="input-field" type="password" autoComplete="current-password" value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} required /></label>
          <label>New password<input className="input-field" type="password" autoComplete="new-password" value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} required /></label>
          <label>Confirm new password<input className="input-field" type="password" autoComplete="new-password" value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} required /></label>
          <button type="submit" className="primary-btn">Change password</button>
        </form>}
        {passwordMessage && <p role="status">{passwordMessage}</p>}
      </section>}

      {section === "accessibility" && <section className="settings-appearance">
        <h2>Accessibility</h2>
        <label htmlFor="settings-contrast">Contrast</label>
        <select id="settings-contrast" className="input-field" value={contrast} onChange={(event) => onPreferenceChange("contrast", event.target.value)} disabled={!onPreferenceChange}>
          <option value="low">Low</option><option value="standard">Standard</option><option value="high">High</option>
        </select>
        <p className="panel-copy">Saved for your account on this browser.</p>
      </section>}

      {section === "language" && <section className="settings-appearance">
        <h2>Language</h2>
        <p>English is currently available. Kiswahili translation is not yet available across the application.</p>
      </section>}

      {section === "company-profile" && isCompanyAdmin && <section className="settings-appearance">
        <h2>Company Profile</h2>
        <p className="panel-copy">These details appear in the header of printed, shared, and downloaded documents. Only a Company Admin can change them, and they are shared by all users on this browser.</p>
        <form onSubmit={(e) => { e.preventDefault(); localStorage.setItem("companyDetails", JSON.stringify(companyDetails)); alert("Company profile saved successfully!"); }}>
          <label>Company Name<input className="input-field" type="text" value={companyDetails.name} onChange={(e) => setCompanyDetails({ ...companyDetails, name: e.target.value })} required /></label>
          <label>Address<input className="input-field" type="text" value={companyDetails.address} onChange={(e) => setCompanyDetails({ ...companyDetails, address: e.target.value })} /></label>
          <label>Phone<input className="input-field" type="tel" value={companyDetails.phone} onChange={(e) => setCompanyDetails({ ...companyDetails, phone: e.target.value })} /></label>
          <label>Email<input className="input-field" type="email" value={companyDetails.email} onChange={(e) => setCompanyDetails({ ...companyDetails, email: e.target.value })} /></label>
          <button type="submit" className="primary-btn">Save Company Profile</button>
        </form>
        <div style={{ marginTop: "24px" }}>
          <label>Company logo</label>
          <div style={{ marginBottom: "16px", padding: "16px", backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
            <p className="panel-copy" style={{ marginBottom: "12px" }}>Current company logo:</p>
            <img src={companyLogoPreview} alt="Current company logo" style={{ width: "240px", height: "auto", maxHeight: "140px", objectFit: "contain", border: "none", background: "transparent" }} />
          </div>
          <input id="company-profile-logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleCompanyLogoUpload} />
          <button type="button" className="secondary-btn" onClick={() => { setCompanyLogoPreview(companyLogoDataUri); setCompanyLogo(""); }}>Restore default logo</button>
          <p className="panel-copy">Shared by all users on this browser. Supported formats: PNG, JPEG, WebP (max 1 MB).</p>
        </div>
      </section>}

      {/* System Admin: Company Branding Section */}
      {section === "system-company" && isSystemAdmin && <section className="settings-appearance">
        <h2>System Company Branding</h2>
        <p className="panel-copy">These details appear across all company accounts in the system. Only a System Admin can change them.</p>
        <form onSubmit={(e) => { e.preventDefault(); localStorage.setItem("systemCompanyDetails", JSON.stringify(systemCompanyDetails)); alert("System company details saved successfully!"); }}>
          <label>System Company Name<input className="input-field" type="text" value={systemCompanyDetails.name} onChange={(e) => setSystemCompanyDetails({ ...systemCompanyDetails, name: e.target.value })} required /></label>
          <label>Address<input className="input-field" type="text" value={systemCompanyDetails.address} onChange={(e) => setSystemCompanyDetails({ ...systemCompanyDetails, address: e.target.value })} /></label>
          <label>Phone<input className="input-field" type="tel" value={systemCompanyDetails.phone} onChange={(e) => setSystemCompanyDetails({ ...systemCompanyDetails, phone: e.target.value })} /></label>
          <label>Email<input className="input-field" type="email" value={systemCompanyDetails.email} onChange={(e) => setSystemCompanyDetails({ ...systemCompanyDetails, email: e.target.value })} /></label>
          <button type="submit" className="primary-btn">Save System Company Details</button>
        </form>
        <div style={{ marginTop: "24px" }}>
          <label>System Logo</label>
          <div style={{ marginBottom: "16px", padding: "16px", backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" }}>
            <p className="panel-copy" style={{ marginBottom: "12px" }}>Current system logo:</p>
            <img src={systemLogoPreview} alt="Current system logo" style={{ width: "240px", height: "auto", maxHeight: "140px", objectFit: "contain", border: "none", background: "transparent" }} />
          </div>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 1024 * 1024) {
              alert("Choose a PNG, JPEG or WebP image smaller than 1 MB.");
              e.target.value = "";
              return;
            }
            const reader = new FileReader();
            reader.onload = () => {
              setSystemLogoPreview(reader.result);
              setSystemCompanyLogo(reader.result);
            };
            reader.readAsDataURL(file);
          }} />
          <button type="button" className="secondary-btn" onClick={() => { setSystemLogoPreview(companyLogoDataUri); setSystemCompanyLogo(""); }}>Restore default logo</button>
        </div>
      </section>}

      {/* System Admin: System Users Section */}
      {section === "system-users" && isSystemAdmin && <section className="settings-appearance">
        <h2>System Users & Roles</h2>
        <p className="panel-copy">Manage all browser-local users and their roles across the system.</p>
        <div style={{ marginBottom: "20px" }}>
          <h3>Add New User</h3>
          <form onSubmit={handleAddNewUser} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            <input
              type="text"
              placeholder="Full Name"
              value={newUserForm.name}
              onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
              style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
            />
            <input
              type="email"
              placeholder="Email Address"
              value={newUserForm.email}
              onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
              style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
            />
            <select
              value={newUserForm.role}
              onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
              style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
            >
              {roles.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <input
              type="text"
              placeholder="Password (optional)"
              value={newUserForm.password}
              onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
              style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
            />
            <button type="submit" style={{ gridColumn: "span 1", padding: "12px", backgroundColor: "#fff", color: "#0A0A0A", border: "none", borderRadius: "5px", fontWeight: 700, cursor: "pointer" }}>
              Add User
            </button>
          </form>
        </div>
        <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px" }}>
          <thead style={{ backgroundColor: "#f0f0f0" }}>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.email} style={{ borderBottom: "1px solid #eee" }}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <select value={u.role} onChange={(e) => handleUpdateRole(u.email, e.target.value)} style={{ padding: "6px", borderRadius: "5px" }}>
                    {roles.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td style={{ display: "flex", gap: "8" }}>
                  <button onClick={() => handleResetUserPassword(u.email)} style={{ padding: "6px 12px", backgroundColor: "#2196F3", color: "#fff", border: "none", borderRadius: "5px" }}>Reset Password</button>
                  {u.email.toLowerCase() !== (user?.email || "").toLowerCase() ? (
                    <button onClick={() => handleDeleteUser(u.email)} style={{ padding: "6px 12px", backgroundColor: "#f44336", color: "#fff", border: "none", borderRadius: "5px" }}>Delete</button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>}

      {/* System Admin: Company Management Section */}
      {section === "companies" && isSystemAdmin && <section className="settings-appearance" style={{ maxWidth: "100%" }}>
        {!selectedCompanyId ? (
          <div>
            <h2>Company Profiles</h2>
            <p className="panel-copy">Select a company to manage its details and users, or add a new company.</p>
            <div style={{ marginBottom: "20px" }}>
              <h3>{editingCompanyId ? "Edit Company" : "Add New Company"}</h3>
              <form onSubmit={(e) => { e.preventDefault(); if (editingCompanyId) handleSaveCompanyEdit(); else handleAddCompany(e); }} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
                <input type="text" placeholder="Company Name" value={newCompanyForm.name} onChange={(e) => setNewCompanyForm({ ...newCompanyForm, name: e.target.value })} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} required />
                <input type="text" placeholder="Address" value={newCompanyForm.address} onChange={(e) => setNewCompanyForm({ ...newCompanyForm, address: e.target.value })} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} />
                <input type="tel" placeholder="Phone" value={newCompanyForm.phone} onChange={(e) => setNewCompanyForm({ ...newCompanyForm, phone: e.target.value })} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} />
                <input type="email" placeholder="Email" value={newCompanyForm.email} onChange={(e) => setNewCompanyForm({ ...newCompanyForm, email: e.target.value })} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} />
                <button type="submit" style={{ gridColumn: "span 1", padding: "12px", backgroundColor: "#fff", color: "#0A0A0A", border: "none", borderRadius: "5px", fontWeight: 700, cursor: "pointer" }}>{editingCompanyId ? "Save Changes" : "Add Company"}</button>
                {editingCompanyId && <button type="button" style={{ gridColumn: "span 1", padding: "12px", backgroundColor: "#fff", color: "#0A0A0A", border: "none", borderRadius: "5px", cursor: "pointer" }} onClick={() => { setEditingCompanyId(null); setNewCompanyForm({ name: "", address: "", phone: "", email: "" }); }}>Cancel</button>}
              </form>
            </div>
            <table className="data-table" style={{ width: "100%", marginBottom: "20px" }}>
              <thead>
                <tr><th>Company Name</th><th>Address</th><th>Phone</th><th>Email</th><th>Users</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {companies.map((c) => {
                  const userCount = (companyUsers[c.id] || []).length;
                  return (
                    <tr key={c.id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ fontWeight: 600, cursor: "pointer" }} onClick={() => handleSelectCompany(c.id)}>{c.name}</td>
                      <td>{c.address || "—"}</td>
                      <td>{c.phone || "—"}</td>
                      <td>{c.email || "—"}</td>
                      <td>{userCount}</td>
                      <td>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          <button onClick={() => { handleSelectCompany(c.id); handleEditCompany(c.id); }} style={{ padding: "6px 12px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px" }}>Edit Details</button>
                          {companies.length > 1 ? <button onClick={() => handleDeleteCompany(c.id)} style={{ padding: "6px 12px", backgroundColor: "#f44336", color: "#fff", border: "none", borderRadius: "5px" }}>Delete</button> : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <div>
                <button type="button" onClick={() => setSelectedCompanyId(null)} style={{ padding: "8px 16px", backgroundColor: "#fff", color: "#0A0A0A", border: "1px solid #ddd", borderRadius: "5px", cursor: "pointer" }}>&larr; Back to Companies</button>
                <h2 style={{ marginLeft: "16px" }}>{companies.find(c => c.id === selectedCompanyId)?.name}</h2>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px", marginBottom: "20px" }}>
              <div style={{ padding: 0 }}>
                <h3 style={{ marginTop: 0 }}>Company Details</h3>
                <p><strong>Name:</strong> {companies.find(c => c.id === selectedCompanyId)?.name}</p>
                <p><strong>Address:</strong> {companies.find(c => c.id === selectedCompanyId)?.address || "—"}</p>
                <p><strong>Phone:</strong> {companies.find(c => c.id === selectedCompanyId)?.phone || "—"}</p>
                <p><strong>Email:</strong> {companies.find(c => c.id === selectedCompanyId)?.email || "—"}</p>
                {editingCompanyId === selectedCompanyId ? (
                  <div style={{ marginTop: "16px" }}>
                    <h4>Edit Details</h4>
                    <form onSubmit={(e) => { e.preventDefault(); handleSaveCompanyEdit(); }} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <input type="text" placeholder="Company Name" value={newCompanyForm.name} onChange={(e) => setNewCompanyForm({ ...newCompanyForm, name: e.target.value })} style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }} required />
                      <input type="text" placeholder="Address" value={newCompanyForm.address} onChange={(e) => setNewCompanyForm({ ...newCompanyForm, address: e.target.value })} style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }} />
                      <input type="tel" placeholder="Phone" value={newCompanyForm.phone} onChange={(e) => setNewCompanyForm({ ...newCompanyForm, phone: e.target.value })} style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }} />
                      <input type="email" placeholder="Email" value={newCompanyForm.email} onChange={(e) => setNewCompanyForm({ ...newCompanyForm, email: e.target.value })} style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }} />
                      <button type="submit" style={{ padding: "10px", backgroundColor: "#fff", color: "#0A0A0A", border: "none", borderRadius: "5px", fontWeight: 700, cursor: "pointer" }}>Save</button>
                      <button type="button" onClick={() => { setEditingCompanyId(null); setNewCompanyForm({ name: "", address: "", phone: "", email: "" }); }} style={{ padding: "10px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px", cursor: "pointer" }}>Cancel</button>
                    </form>
                  </div>
                ) : (
                  <button type="button" onClick={() => { const c = companies.find(c => c.id === selectedCompanyId); setEditingCompanyId(selectedCompanyId); setNewCompanyForm({ name: c.name, address: c.address, phone: c.phone, email: c.email }); }} style={{ padding: "8px 16px", backgroundColor: "#fff", color: "#0A0A0A", border: "1px solid #ddd", borderRadius: "5px", cursor: "pointer" }}>Edit Details</button>
                )}
              </div>
              <div style={{ padding: 0 }}>
                <h3 style={{ marginTop: 0 }}>Company Users</h3>
                <p style={{ fontSize: "14px", color: "#666" }}>{(companyUsers[selectedCompanyId] || []).length} user(s)</p>
                <div style={{ marginTop: "16px" }}>
                  <h4>Add User</h4>
                  <form onSubmit={handleAddCompanyUser} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <input type="text" placeholder="Full Name" value={newCompanyUserForm.name} onChange={(e) => setNewCompanyUserForm({ ...newCompanyUserForm, name: e.target.value })} style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }} required />
                    <input type="email" placeholder="Email Address" value={newCompanyUserForm.email} onChange={(e) => setNewCompanyUserForm({ ...newCompanyUserForm, email: e.target.value })} style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }} required />
                    <select value={newCompanyUserForm.role} onChange={(e) => setNewCompanyUserForm({ ...newCompanyUserForm, role: e.target.value })} style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }}>{roles.map(r => <option key={r} value={r}>{r}</option>)}</select>
                    <input type="text" placeholder="Password (optional)" value={newCompanyUserForm.password} onChange={(e) => setNewCompanyUserForm({ ...newCompanyUserForm, password: e.target.value })} style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "5px" }} />
                    <button type="submit" style={{ padding: "10px", backgroundColor: "#fff", color: "#0A0A0A", border: "none", borderRadius: "5px", fontWeight: 700, cursor: "pointer" }}>Add User</button>
                  </form>
                </div>
              </div>
            </div>
            <table className="data-table" style={{ width: "100%" }}>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {(companyUsers[selectedCompanyId] || []).map((u) => (
                  <tr key={u.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{editingCompanyUserId === u.id ? <select value={newCompanyUserForm.role} onChange={(e) => setNewCompanyUserForm({ ...newCompanyUserForm, role: e.target.value })} style={{ padding: "6px", borderRadius: "5px" }}>{roles.map(r => <option key={r} value={r}>{r}</option>)}</select> : u.role}</td>
                    <td>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {editingCompanyUserId === u.id ? (
                          <>
                            <button onClick={handleSaveCompanyUserEdit} style={{ padding: "6px 12px", backgroundColor: "#fff", color: "#0A0A0A", border: "none", borderRadius: "5px" }}>Save</button>
                            <button onClick={() => { setEditingCompanyUserId(null); setNewCompanyUserForm({ name: "", email: "", role: "Staff", password: "" }); }} style={{ padding: "6px 12px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px" }}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleEditCompanyUser(u.id)} style={{ padding: "6px 12px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px" }}>Edit</button>
                            <button onClick={() => handleDeleteCompanyUser(u.id)} style={{ padding: "6px 12px", backgroundColor: "#f44336", color: "#fff", border: "none", borderRadius: "5px" }}>Delete</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {(companyUsers[selectedCompanyId] || []).length === 0 && (
                  <tr><td colSpan="4">No users found for this company.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>}

      {/* System Admin: System Users Section (Company-scoped) */}
      {section === "users" && isSystemAdmin && <section className="settings-appearance">
        <h2>System Users</h2>
        <p className="panel-copy">Manage all users across all company accounts. Assign roles and control access to system features.</p>
        <div style={{ marginBottom: "20px" }}>
          <h3>Add New System User</h3>
          <form onSubmit={handleAddSystemUser} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
            <input type="text" placeholder="Full Name" value={newSystemUserForm.name} onChange={(e) => setNewSystemUserForm({ ...newSystemUserForm, name: e.target.value })} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} required />
            <input type="email" placeholder="Email Address" value={newSystemUserForm.email} onChange={(e) => setNewSystemUserForm({ ...newSystemUserForm, email: e.target.value })} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} required />
            <select value={newSystemUserForm.role} onChange={(e) => setNewSystemUserForm({ ...newSystemUserForm, role: e.target.value })} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}>{roles.map(r => <option key={r} value={r}>{r}</option>)}</select>
            <input type="text" placeholder="Password (optional)" value={newSystemUserForm.password} onChange={(e) => setNewSystemUserForm({ ...newSystemUserForm, password: e.target.value })} style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }} />
            <button type="submit" style={{ gridColumn: "span 1", padding: "12px", backgroundColor: "#fff", color: "#0A0A0A", border: "none", borderRadius: "5px", fontWeight: 700, cursor: "pointer" }}>Add User</button>
          </form>
        </div>
        <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px" }}>
          <thead style={{ backgroundColor: "#f0f0f0" }}>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {systemUsers.map((u) => (
              <tr key={u.email} style={{ borderBottom: "1px solid #eee" }}>
                <td>{u.name}</td><td>{u.email}</td><td><select value={u.role} onChange={(e) => handleUpdateSystemUserRole(u.email, e.target.value)} style={{ padding: "6px", borderRadius: "5px" }}>{roles.map(r => <option key={r} value={r}>{r}</option>)}</select></td>
                <td style={{ display: "flex", gap: "8" }}>
                  <button onClick={() => handleResetSystemUserPassword(u.email)} style={{ padding: "6px 12px", backgroundColor: "#2196F3", color: "#fff", border: "none", borderRadius: "5px" }}>Reset Password</button>
                  {u.email.toLowerCase() !== (user?.email || "").toLowerCase() ? <button onClick={() => handleDeleteSystemUser(u.email)} style={{ padding: "6px 12px", backgroundColor: "#f44336", color: "#fff", border: "none", borderRadius: "5px" }}>Delete</button> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>}

      {/* Profile Section */}
      {section === "account" && (
        <>
          <h2>Profile Information</h2>
          {user?.apiAuthenticated && <p>API account profiles cannot be updated here.</p>}
          <label>
            Name:
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              style={{ marginLeft: "10px" }}
            />
          </label>
          <br />
          <label>
            Role:
            <input
              type="text"
              name="role"
              value={profile.role}
              onChange={handleProfileChange}
              style={{ marginLeft: "10px" }}
              disabled
            />
          </label>
          <br />
          <label>
            Profile Picture:
            <input
              type="file"
              accept="image/*"
              onChange={handleProfilePicUpload}
              style={{ marginLeft: "10px" }}
            />
          </label>
          <br />
          {profile.profilePic && (
            <img
              src={profile.profilePic}
              alt="Profile Preview"
              style={{ width: "80px", height: "80px", borderRadius: "50%", marginTop: "10px" }}
            />
          )}
          <br />
          <form onSubmit={handleSave} style={{ marginTop: "10px" }}>
            <button type="submit" disabled={user?.apiAuthenticated} style={{ padding: "10px 20px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px" }}>
              Save Profile
            </button>
          </form>
        </>
      )}

      {/* Admin Only: Role Management Section */}
      {section === "account" && (isSystemAdmin || user?.role === "Admin") && (
        <>
          <h2>User & Role Management</h2>

          {/* Create New Role */}
          <div style={{ marginBottom: "30px", padding: "20px", background: "#f9f9f9", borderRadius: "8px" }}>
            <h3>Create New Role</h3>
            <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
              <input
                type="text"
                placeholder="Role name (e.g., Supervisor)"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                style={{ padding: "8px", flex: 1, borderRadius: "5px", border: "1px solid #ddd" }}
              />
              <button onClick={handleAddRole} style={{ padding: "8px 20px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px" }}>
                Add Role
              </button>
            </div>
          </div>

          {/* Add New User */}
          <div style={{ marginBottom: "30px", padding: "20px", background: "#f9f9f9", borderRadius: "8px" }}>
            <h3>Add New User</h3>
            <form onSubmit={handleAddNewUser} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
              <input
                type="text"
                placeholder="Full Name"
                value={newUserForm.name}
                onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
              />
              <input
                type="email"
                placeholder="Email Address"
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
              />
              <select
                value={newUserForm.role}
                onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
              >
                {roles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <input
                type="text"
                placeholder="Password"
                value={newUserForm.password}
                onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
              />
              <button type="submit" style={{ gridColumn: "span 1", padding: "12px", backgroundColor: "#fff", color: "#0A0A0A", border: "none", borderRadius: "5px", fontWeight: 700, cursor: "pointer" }}>
                Add User
              </button>
            </form>
          </div>

          {/* Manage Roles & Permissions */}
          <div style={{ marginBottom: "30px", padding: "20px", background: "#f9f9f9", borderRadius: "8px" }}>
            <h3>Manage Roles & Permissions</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "20px" }}>
              <div>
                <h4>Roles</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {roles.map((role) => (
                    <div key={role} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <button
                        onClick={() => setSelectedRoleForEdit(selectedRoleForEdit === role ? null : role)}
                        style={{
                          flex: 1,
                          padding: "10px",
                          backgroundColor: selectedRoleForEdit === role ? "#4169E1" : "#f0f0f0",
                          color: selectedRoleForEdit === role ? "#000" : "#0A0A0A",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer"
                        }}
                      >
                        {role}
                      </button>
                      {!["Admin", "Director"].includes(role) && (
                        <button
                          onClick={() => handleDeleteRole(role)}
                          style={{ padding: "8px 12px", backgroundColor: "#b71111", color: "#f0f0f0", border: "none", borderRadius: "5px" }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4>Permissions for {selectedRoleForEdit || "Select a role"}</h4>
                {selectedRoleForEdit && (
                  <>
                    <h5>Feature permissions</h5>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      {availablePermissions.map((perm) => (
                        <label key={perm} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <input
                            type="checkbox"
                            checked={(rolePermissions[selectedRoleForEdit] || []).includes(perm)}
                            onChange={() => handlePermissionToggle(perm)}
                          />
                          {perm.replace(/_/g, " ")}
                        </label>
                      ))}
                    </div>
                    <h4 style={{ marginTop: 24 }}>Menu access</h4>
                    <p className="panel-copy">Unchecked menus are hidden from this role and direct navigation is blocked. Admin access stays unrestricted.</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", marginTop: 12 }}>
                      {MENU_ACCESS_ITEMS.map((menu) => (
                        <label key={menu.path} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <input
                            type="checkbox"
                            checked={selectedRoleForEdit === "Admin"
                              || (roleMenuPermissions[selectedRoleForEdit]
                                || MENU_ACCESS_ITEMS.map((entry) => entry.path)).includes(menu.path)}
                            disabled={selectedRoleForEdit === "Admin"}
                            onChange={() => handleMenuPermissionToggle(menu.path)}
                          />
                          {menu.label}
                        </label>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Manage Users */}
          <div style={{ marginBottom: "30px", padding: "20px", background: "#f9f9f9", borderRadius: "8px" }}>
            <h3>Manage Users</h3>
            {user?.apiAuthenticated ? <p>These are browser-local users. API accounts cannot be deleted here.</p> : null}
            {!user?.apiAuthenticated && !user?.email ? <p>Sign in again to enable user deletion.</p> : null}
            <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px" }}>
              <thead style={{ backgroundColor: "#f0f0f0" }}>
                <tr>
                  <th style={{ width: "90px" }}>Select</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.email}
                    onClick={() => selectUser(u.email)}
                    style={{
                      backgroundColor: selectedUserEmail === u.email ? "#e3f2fd" : "#fff",
                      cursor: "pointer"
                    }}
                  >
                    <td style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectUser(u.email);
                        }}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: selectedUserEmail === u.email ? "#999" : "#e0e0e0",
                          color: selectedUserEmail === u.email ? "#fff" : "#000",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer",
                          fontSize: "12px"
                        }}
                      >
                        {selectedUserEmail === u.email ? "Selected" : "Select"}
                      </button>
                    </td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role || "Not assigned"}</td>
                    <td>
                      <button
                        type="button"
                        aria-label={`Delete ${u.name}`}
                        disabled={user?.apiAuthenticated || !user?.email || u.email.toLowerCase() === user.email.toLowerCase()}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteUser(u.email);
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {selectedUserEmail && (
              <div style={{ marginTop: "20px", padding: "20px", background: "#fff", borderRadius: "8px", border: "1px solid #ddd" }}>
                <h4>Selected User Actions</h4>
                <p style={{ margin: "8px 0 16px" }}>
                  Selected user: <strong>{users.find((u) => u.email === selectedUserEmail)?.name}</strong> ({users.find((u) => u.email === selectedUserEmail)?.role})
                </p>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    onClick={() => handleEditUser(selectedUserEmail)}
                    style={{ padding: "10px 18px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px", cursor: "pointer" }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleResetUserPassword(selectedUserEmail)}
                    style={{ padding: "10px 18px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px", cursor: "pointer" }}
                  >
                    Reset Password
                  </button>
                  {!user?.apiAuthenticated && user?.email && selectedUserEmail.toLowerCase() !== user.email.toLowerCase() ? (
                    <button
                      onClick={() => handleDeleteUser(selectedUserEmail)}
                      style={{ padding: "10px 18px", backgroundColor: "#f0f0f0", color: "#0A0A0A", border: "none", borderRadius: "5px", cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  ) : (
                    <button
                      disabled
                      style={{ padding: "10px 18px", backgroundColor: "#ccc", color: "#666", border: "none", borderRadius: "5px" }}
                    >
                      {user?.apiAuthenticated ? "API deletion unavailable" : !user?.email ? "Sign in again to delete users" : "Cannot delete self"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {editingUserEmail && (
              <div style={{ padding: "20px", background: "#fff", borderRadius: "8px", border: "2px solid #2196F3", marginBottom: "20px" }}>
                <h4>Edit User: {editingUserEmail}</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={editingUserForm.name}
                    onChange={(e) => setEditingUserForm({ ...editingUserForm, name: e.target.value })}
                    style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={editingUserForm.email}
                    onChange={(e) => setEditingUserForm({ ...editingUserForm, email: e.target.value })}
                    style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
                  />
                  <select
                    value={editingUserForm.role}
                    onChange={(e) => setEditingUserForm({ ...editingUserForm, role: e.target.value })}
                    style={{ padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}
                  >
                    {roles.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                  <button
                    onClick={handleSaveEditUser}
                    style={{
                      padding: "10px 20px",
                      backgroundColor: "#f0f0f0",
                      color: "#0A0A0A",
                      border: "none",
                      borderRadius: "5px",
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setEditingUserEmail(null);
                      setEditingUserForm({ name: "", email: "", role: "Staff" });
                    }}
                    style={{
                      padding: "10px 20px",
                      backgroundColor: "#fff",
                      color: "#0A0A0A",
                      border: "none",
                      borderRadius: "5px",
                      cursor: "pointer"
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
