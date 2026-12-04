import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCompanyDetails } from "../utils/companyBrand";
import "../styles/Login.css";

export default function Login({ onLogin }) {
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem("users") || "[]"));
  const [selected, setSelected] = useState(() => {
    const s = JSON.parse(localStorage.getItem("users") || "[]");
    return s.length ? s[0].email : "";
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const company = getCompanyDetails();

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("users") || "[]");
    setUsers(stored);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const user = users.find((u) => u.email === selected);
    if (!user) {
      setError("User not found");
      return;
    }
    if (user.password && user.password !== password) {
      setError("Invalid password");
      return;
    }
    onLogin(user);
    navigate("/dashboard");
  };

  return (
    <div className="login-container">
      {/* Left Panel - Branding */}
      <div className="login-panel login-panel--left">
        <div className="login-branding">
          <h1 className="login-portal-title">Admin portal</h1>
          <div className="login-icon-wrapper">
            <svg className="login-shield-icon" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="shieldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{ stopColor: "#4fc3f7", stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: "#26c6da", stopOpacity: 1 }} />
                </linearGradient>
              </defs>
              <path
                d="M 32 8 L 12 20 L 12 36 C 12 48 32 56 32 56 C 32 56 52 48 52 36 L 52 20 L 32 8 Z"
                fill="url(#shieldGradient)"
                stroke="url(#shieldGradient)"
                strokeWidth="1.5"
              />
              <circle cx="32" cy="32" r="6" fill="#1a1a1a" />
              <path d="M 32 24 L 32 32 M 28 32 L 36 32" stroke="#1a1a1a" strokeWidth="2" fill="none" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="login-panel login-panel--right">
        <div className="login-form-wrapper">
          {/* Company Logo and Branding */}
          <div className="login-header">
            {company.logoUrl && (
              <img src={company.logoUrl} alt={company.name} className="login-company-logo" />
            )}
            {!company.logoUrl && <span className="login-company-name">{company.name || "FibrConnect"}</span>}
          </div>

          <div className="login-heading">
            <h2 className="login-title">Administrator login</h2>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {/* User Selection */}
            <div className="login-form-group">
              <label htmlFor="user-select" className="login-label">Login</label>
              <select
                id="user-select"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="login-input login-select"
              >
                {users.map((u) => (
                  <option key={u.email} value={u.email}>
                    {u.name} — {u.role}
                  </option>
                ))}
              </select>
            </div>

            {/* Password Input */}
            <div className="login-form-group">
              <label htmlFor="password-input" className="login-label">Password</label>
              <div className="login-password-wrapper">
                <input
                  id="password-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="login-input login-input--password"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  className="login-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && <div className="login-error">{error}</div>}

            {/* Forgot Password Link */}
            <div className="login-footer-link">
              <a href="#forgot" className="login-link">Forgot your password?</a>
            </div>

            {/* Submit Button */}
            <button type="submit" className="login-submit">Sign in</button>
          </form>

          {/* Help Text */}
          {users.length === 0 && (
            <p className="login-help-text">
              If no users exist, go to <a href="/settings" className="login-link">Settings</a> and create an Admin user in Users.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
