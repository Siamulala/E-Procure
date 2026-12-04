import React, { useState, useEffect } from "react";
import { getCompanyDetails } from "../utils/companyBrand";
import { setSystemCompanyLogo } from "../utils/companyBrand";

export default function SystemAdmin({ section = "companies", user }) {
  const [companies, setCompanies] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("systemCompanies") || "[]");
    return stored.length > 0 ? stored : [
      {
        id: "1",
        name: "Easy-Procure",
        address: "221 B Procurement Avenue, Commerce City",
        phone: "(555) 123-4567",
        email: "info@easyprocure.com",
        logo: null,
        createdAt: new Date().toISOString()
      }
    ];
  });
  const [selectedCompany, setSelectedCompany] = useState(companies[0]?.id || "1");
  const [editingCompany, setEditingCompany] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
    email: "",
    logo: null
  });
  const [logoPreview, setLogoPreview] = useState(null);

  useEffect(() => {
    if (companies.length > 0) {
      const company = companies.find(c => c.id === selectedCompany);
      if (company && editingCompany === null) {
        setFormData({
          name: company.name,
          address: company.address,
          phone: company.phone,
          email: company.email,
          logo: company.logo
        });
        setLogoPreview(company.logo);
      }
    }
  }, [selectedCompany, companies, editingCompany]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      alert("Logo file size must be less than 1 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const logoDataUri = event.target?.result;
      if (logoDataUri && typeof logoDataUri === 'string') {
        setFormData(prev => ({ ...prev, logo: logoDataUri }));
        setLogoPreview(logoDataUri);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCompany = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert("Company name is required");
      return;
    }

    const updatedCompanies = companies.map(c =>
      c.id === selectedCompany
        ? {
            ...c,
            name: formData.name,
            address: formData.address,
            phone: formData.phone,
            email: formData.email,
            logo: formData.logo
          }
        : c
    );

    setCompanies(updatedCompanies);
    localStorage.setItem("systemCompanies", JSON.stringify(updatedCompanies));
    
    // Set as active company logo if this is the selected company
    if (formData.logo) {
      setSystemCompanyLogo(formData.logo);
    }

    // Also update the system company details
    localStorage.setItem("systemCompanyDetails", JSON.stringify({
      name: formData.name,
      address: formData.address,
      phone: formData.phone,
      email: formData.email
    }));

    alert("Company details saved successfully!");
    setEditingCompany(null);
  };

  const handleAddCompany = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert("Company name is required");
      return;
    }

    const newCompany = {
      id: String(Math.max(...companies.map(c => parseInt(c.id) || 0), 0) + 1),
      name: formData.name,
      address: formData.address,
      phone: formData.phone,
      email: formData.email,
      logo: formData.logo,
      createdAt: new Date().toISOString()
    };

    const updatedCompanies = [...companies, newCompany];
    setCompanies(updatedCompanies);
    localStorage.setItem("systemCompanies", JSON.stringify(updatedCompanies));
    
    setSelectedCompany(newCompany.id);
    setFormData({ name: "", address: "", phone: "", email: "", logo: null });
    setLogoPreview(null);
    setEditingCompany(null);
    alert("Company created successfully!");
  };

  const handleDeleteCompany = (companyId) => {
    if (companies.length <= 1) {
      alert("You must have at least one company");
      return;
    }

    if (window.confirm("Are you sure you want to delete this company? This cannot be undone.")) {
      const updatedCompanies = companies.filter(c => c.id !== companyId);
      setCompanies(updatedCompanies);
      localStorage.setItem("systemCompanies", JSON.stringify(updatedCompanies));
      
      if (selectedCompany === companyId) {
        setSelectedCompany(updatedCompanies[0]?.id || "1");
      }
      alert("Company deleted successfully!");
    }
  };

  const handleSetActiveCompany = (companyId) => {
    const company = companies.find(c => c.id === companyId);
    if (company && company.logo) {
      setSystemCompanyLogo(company.logo);
      localStorage.setItem("systemCompanyDetails", JSON.stringify({
        name: company.name,
        address: company.address,
        phone: company.phone,
        email: company.email
      }));
      alert(`${company.name} is now the active company`);
    }
  };

  return (
    <div style={{ background: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}>
      <h1>System Admin</h1>

      {section === "companies" && (
        <div>
          <h2>Manage Companies</h2>
          <p className="panel-copy">Create and manage company profiles. Each company can have its own logo and details that appear across the system.</p>

          <div style={{ marginBottom: "30px", padding: "20px", background: "#f9f9f9", borderRadius: "8px" }}>
            <h3>Select Company</h3>
            <select 
              value={selectedCompany} 
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                setEditingCompany(null);
              }}
              className="input-field"
              style={{ marginBottom: "15px" }}
            >
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <div style={{ display: "flex", gap: "10px" }}>
              <button 
                type="button"
                onClick={() => setEditingCompany(selectedCompany)}
                className="primary-btn"
              >
                Edit Selected Company
              </button>
              <button 
                type="button"
                onClick={() => {
                  setEditingCompany("new");
                  setFormData({ name: "", address: "", phone: "", email: "", logo: null });
                  setLogoPreview(null);
                }}
                className="primary-btn"
              >
                Add New Company
              </button>
              <button 
                type="button"
                onClick={() => handleSetActiveCompany(selectedCompany)}
                className="secondary-btn"
              >
                Set as Active
              </button>
            </div>
          </div>

          {editingCompany && (
            <div style={{ marginBottom: "30px", padding: "20px", background: "#f0f8ff", borderRadius: "8px", border: "1px solid #93c5fd" }}>
              <h3>{editingCompany === "new" ? "Create New Company" : "Edit Company"}</h3>
              <form onSubmit={editingCompany === "new" ? handleAddCompany : handleSaveCompany}>
                <label>
                  Company Name *
                  <input 
                    className="input-field" 
                    type="text" 
                    name="name"
                    value={formData.name} 
                    onChange={handleInputChange}
                    required 
                  />
                </label>
                <label>
                  Address
                  <input 
                    className="input-field" 
                    type="text" 
                    name="address"
                    value={formData.address} 
                    onChange={handleInputChange}
                  />
                </label>
                <label>
                  Phone
                  <input 
                    className="input-field" 
                    type="tel" 
                    name="phone"
                    value={formData.phone} 
                    onChange={handleInputChange}
                  />
                </label>
                <label>
                  Email
                  <input 
                    className="input-field" 
                    type="email" 
                    name="email"
                    value={formData.email} 
                    onChange={handleInputChange}
                  />
                </label>
                <label>
                  Company Logo
                  <input 
                    type="file" 
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoUpload}
                  />
                </label>
                {logoPreview && (
                  <div style={{ marginTop: "15px", padding: "15px", backgroundColor: "#f9fafb", borderRadius: "8px" }}>
                    <p className="panel-copy">Logo preview:</p>
                    <img 
                      src={logoPreview} 
                      alt="Logo preview" 
                      style={{ maxWidth: "200px", maxHeight: "100px", objectFit: "contain" }}
                    />
                  </div>
                )}
                <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
                  <button type="submit" className="primary-btn">
                    {editingCompany === "new" ? "Create Company" : "Save Changes"}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setEditingCompany(null)}
                    className="secondary-btn"
                  >
                    Cancel
                  </button>
                  {editingCompany !== "new" && (
                    <button 
                      type="button"
                      onClick={() => handleDeleteCompany(selectedCompany)}
                      className="secondary-btn"
                      style={{ background: "#fee2e2", color: "#b91c1c" }}
                    >
                      Delete Company
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          <div style={{ marginTop: "30px" }}>
            <h3>Company List</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Logo</th>
                </tr>
              </thead>
              <tbody>
                {companies.map(c => (
                  <tr key={c.id} style={{ background: c.id === selectedCompany ? "#f0f8ff" : "transparent" }}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td>{c.logo ? "✓ Uploaded" : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === "users" && (
        <div>
          <h2>Manage Users (Coming Soon)</h2>
          <p className="panel-copy">User management will be available in a future update.</p>
        </div>
      )}
    </div>
  );
}
