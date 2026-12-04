import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { alwenLogin, isAlwenApiConfigured } from "../services/alwenApi";
import { getCompanyLogoDataUri, getCompanyDetails } from "../utils/companyBrand";

const styles = `
  *, *::before, *::after { box-sizing: border-box; }
  .login-shell {
    min-height: 40vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    background: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .card {
    width: min(100%, 600px);
    display: flex;
    flex-direction: row;
    align-items: stretch;
    border-radius: 8px;
    overflow: hidden;
    background: transparent;
    box-shadow: 14px 14px 30px #c3c8d2, -14px -14px 30px #ffffff;
  }
  .sidebar {
    flex: 0 0 100px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 100px;
    padding: 10px 10px;
    background: linear-gradient(160deg, #1e293b 0%, #0f172a 100%);
    color: #e5e7eb;
  }
  .shield svg { width: 72px; height: 72px; }
  .sidebar-label {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #cbd5e1;
    margin: 0;
  }
  .form-side {
    flex: 1;
    padding: 5px 5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .brand {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-bottom: 0px;
  }
  .brand-logo {
    max-width: 180px;
    height: auto;
    max-height: 64px;
    object-fit: contain;
    border: none;
    background: transparent;
  }
  .title { font-size: 19px; font-weight: 700; color: #2d3748; margin-bottom: 22px; text-align: center; }
  .login-form { width: 100%; }
  .form-group { width: 100%; margin-bottom: 18px; }
  .form-group label { display: block; font-size: 13px; color: #6b7280; margin-bottom: 8px; }
  .input-wrap { position: relative; }
  .input-wrap input {
    width: 100%;
    height: 48px;
    border: none;
    border-radius: 12px;
    background: #e6ebf2;
    padding: 0 44px 0 16px;
    font-size: 14px;
    color: #2d3748;
    outline: none;
    box-shadow: inset 4px 4px 8px #c3c8d2, inset -4px -4px 8px #ffffff;
    transition: box-shadow 0.15s ease;
  }
  .input-wrap input::placeholder { color: #9aa3b2; }
  .input-wrap input:focus {
    box-shadow: inset 2px 2px 5px #c3c8d2, inset -2px -2px 5px #ffffff, 0 0 0 2px rgba(59, 130, 246, .35);
  }
  .eye-btn {
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    border: none;
    background: transparent;
    color: #9aa3b2;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2px;
  }
  .eye-btn:hover { color: #6b7280; }
  .error-message,
  .success-message {
    width: 100%;
    margin-bottom: 16px;
    padding: 12px 14px;
    border-radius: 12px;
    font-size: 13px;
    background: #e6ebf2;
    box-shadow: inset 3px 3px 6px #c3c8d2, inset -3px -3px 6px #ffffff;
  }
  .error-message { color: #b91c1c; }
  .success-message { color: #166534; }
  .form-footer {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
  }
  .forgot {
    border: none;
    background: none;
    color: #6b7280;
    font-size: 13px;
    cursor: pointer;
    padding: 0;
  }
  .forgot:hover { color: #2563eb; text-decoration: underline; }
  .sign-in-btn {
    height: 48px;
    padding: 0 24px;
    border: none;
    border-radius: 12px;
    background: #e6ebf2;
    color: #2563eb;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 6px 6px 12px #c3c8d2, -6px -6px 12px #ffffff;
    transition: box-shadow 0.15s ease, color 0.15s ease, transform 0.1s ease;
  }
  .sign-in-btn:hover { color: #1d4ed8; }
  .sign-in-btn:active {
    box-shadow: inset 4px 4px 8px #c3c8d2, inset -4px -4px 8px #ffffff;
    transform: translateY(0);
  }
  .sign-in-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  @media (max-width: 640px) {
    .card { flex-direction: column; width: min(100%, 400px); }
    .sidebar { flex: 0 0 auto; flex-direction: row; padding: 18px; gap: 12px; }
    .shield svg { width: 52px; height: 52px; }
    .form-side { padding: 24px 22px 28px; }
  }
`;

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default function CompanyLogin({ onLogin }) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [users, setUsers] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetStep, setResetStep] = useState("request");
  const navigate = useNavigate();
  const companyLogo = getCompanyLogoDataUri();
  const company = getCompanyDetails();

  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
    const deletedUsers = JSON.parse(localStorage.getItem("deleted-local-users") || "[]");
    if (isAlwenApiConfigured()) {
      setUsers(Array.isArray(storedUsers) ? storedUsers : []);
      return;
    }
    const defaultUsers = [
      { name: "Admin", email: "admin@easyprocure.com", role: "System Admin", password: "admin" },
      { name: "Lucas Obadoh", email: "lucas.obadoh@easyprocure.com", role: "Admin", password: "lucas1234" }
    ];

    const mergedUsers = [...(storedUsers.length ? storedUsers : defaultUsers.filter((user) => !deletedUsers.includes(user.email.toLowerCase())))];
    if (!deletedUsers.includes("admin@easyprocure.com") && !mergedUsers.some((user) => user.email?.toLowerCase() === "admin@easyprocure.com")) {
      mergedUsers.push(defaultUsers[0]);
    }
    if (!deletedUsers.includes("lucas.obadoh@easyprocure.com") && !mergedUsers.some((user) => user.email?.toLowerCase() === "lucas.obadoh@easyprocure.com")) {
      mergedUsers.push(defaultUsers[1]);
    }

    localStorage.setItem("users", JSON.stringify(mergedUsers));
    setUsers(mergedUsers);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedLogin = login.trim();
    const trimmedPassword = password.trim();

    if (!trimmedLogin || !trimmedPassword) {
      setErrorMessage("Please enter both login and password.");
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");
    setIsLoading(true);

    if (isAlwenApiConfigured()) {
      try {
        const result = await alwenLogin(trimmedLogin, trimmedPassword);
        if (onLogin) {
          onLogin({
            ...result.user,
            name: result.user.full_name,
            apiToken: result.access_token,
            apiAuthenticated: true
          });
        }
        navigate("/purchase");
      } catch (error) {
        setErrorMessage(error.message);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    const normalizedLogin = trimmedLogin.toLowerCase();
    const user = users.find((entry) => {
      const emailMatch = entry.email?.toLowerCase() === normalizedLogin;
      const nameMatch = entry.name?.toLowerCase() === normalizedLogin;
      const usernameMatch = entry.username?.toLowerCase() === normalizedLogin;
      return emailMatch || nameMatch || usernameMatch;
    });

    if (!user) {
      setIsLoading(false);
      setErrorMessage("User not found. Please check the login details.");
      return;
    }

    if (user.password !== trimmedPassword) {
      setIsLoading(false);
      setErrorMessage("Invalid password. Please try again.");
      return;
    }

    if (onLogin) onLogin(user);
    navigate("/dashboard");
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    const trimmedEmail = resetEmail.trim().toLowerCase();

    if (!trimmedEmail) {
      setErrorMessage("Please enter your account email.");
      setSuccessMessage("");
      return;
    }

    const user = users.find((entry) => entry.email?.toLowerCase() === trimmedEmail);
    if (!user) {
      setErrorMessage("No account found for that email.");
      setSuccessMessage("");
      return;
    }

    if (!isAlwenApiConfigured()) {
      setResetEmail(trimmedEmail);
      setResetStep("verify");
      setSuccessMessage("Enter your new password to reset your account.");
      setErrorMessage("");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/password-reset/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send a verification code.");

      setResetEmail(trimmedEmail);
      setResetStep("verify");
      setSuccessMessage("A verification code has been sent to your email address.");
    } catch (error) {
      setErrorMessage(error instanceof TypeError
        ? "Unable to reach the password reset service. Please try again later."
        : error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompletePasswordReset = async (event) => {
    event.preventDefault();
    const trimmedCode = resetCode.trim();

    if (newPassword.length < 8) {
      setErrorMessage("Your new password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("The passwords do not match.");
      return;
    }

    if (isAlwenApiConfigured()) {
      if (!/^\d{6}$/.test(trimmedCode)) {
        setErrorMessage("Enter the six-digit verification code from your email.");
        return;
      }

      setIsLoading(true);
      setErrorMessage("");
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/password-reset/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: resetEmail,
            code: trimmedCode,
            newPassword
          })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to verify the code.");

        setSuccessMessage("Password reset complete. Sign in with your new password.");
        setErrorMessage("");
        setResetCode("");
        setNewPassword("");
        setConfirmPassword("");
        setResetStep("request");
        setIsForgotPassword(false);
      } catch (error) {
        setErrorMessage(error instanceof TypeError
          ? "Unable to reach the password reset service. Please try again later."
          : error.message);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    const updatedUsers = users.map((entry) =>
      entry.email?.toLowerCase() === resetEmail ? { ...entry, password: newPassword } : entry
    );
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setUsers(updatedUsers);

    setSuccessMessage("Password reset complete. Sign in with your new password.");
    setErrorMessage("");
    setResetCode("");
    setNewPassword("");
    setConfirmPassword("");
    setResetStep("request");
    setIsForgotPassword(false);
  };

  const handleBackToLogin = () => {
    setIsForgotPassword(false);
    setResetStep("request");
    setResetCode("");
    setNewPassword("");
    setConfirmPassword("");
    setErrorMessage("");
    setSuccessMessage("");
  };

  return (
    <div className="login-shell">
      <style>{styles}</style>
      <div className="card">
        <aside className="sidebar">
          <div className="shield" aria-hidden="true">
            <svg viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M44 8L14 20V42C14 59.2 27.1 75.3 44 80C60.9 75.3 74 59.2 74 42V20L44 8Z" fill="none" stroke="url(#sg)" strokeWidth="3.5" strokeLinejoin="round" />
              <circle cx="44" cy="40" r="9" fill="none" stroke="url(#sg)" strokeWidth="3" />
              <line x1="44" y1="49" x2="44" y2="58" stroke="url(#sg)" strokeWidth="3" strokeLinecap="round" />
              <defs>
                <linearGradient id="sg" x1="14" y1="8" x2="74" y2="80" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <p className="sidebar-label">Admin portal</p>
        </aside>

        <section className="form-side">
          <div className="brand">
            <img className="brand-logo" src={companyLogo} alt={`${company.name} logo`} decoding="sync" loading="eager" />
          </div>

          <h1 className="title">{isForgotPassword ? "Reset password" : "Administrator Login"}</h1>

          {errorMessage ? <div className="error-message">{errorMessage}</div> : null}
          {successMessage ? <div className="success-message">{successMessage}</div> : null}

          {isForgotPassword ? (
            <form className="login-form" onSubmit={resetStep === "request" ? handleForgotPassword : handleCompletePasswordReset}>
              {resetStep === "request" ? (
                <div className="form-group">
                  <label htmlFor="reset-email">Email address</label>
                  <div className="input-wrap">
                    <input
                      id="reset-email"
                      type="email"
                      value={resetEmail}
                      onChange={(event) => setResetEmail(event.target.value)}
                      placeholder="Enter your email"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>
              ) : (
                <>
                  {isAlwenApiConfigured() && (
                    <div className="form-group">
                      <label htmlFor="reset-code">Verification code</label>
                      <div className="input-wrap">
                        <input
                          id="reset-code"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          value={resetCode}
                          onChange={(event) => setResetCode(event.target.value)}
                          placeholder="Enter the 6-digit code"
                          maxLength={6}
                          required
                        />
                      </div>
                    </div>
                  )}
                  <div className="form-group">
                    <label htmlFor="new-password">New password</label>
                    <div className="input-wrap">
                      <input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        placeholder="At least 8 characters"
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirm-password">Confirm new password</label>
                    <div className="input-wrap">
                      <input
                        id="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        placeholder="Re-enter your new password"
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="form-footer">
                <button type="button" className="forgot" onClick={handleBackToLogin}>
                  Back to login
                </button>
                <button type="submit" className="sign-in-btn" disabled={isLoading}>
                  {isLoading ? "Please wait…" : resetStep === "request" ? "Send code" : "Reset password"}
                </button>
              </div>
            </form>
          ) : (
            <form className="login-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="login-input">Login</label>
                <div className="input-wrap">
                  <input
                    id="login-input"
                    type="text"
                    value={login}
                    onChange={(event) => setLogin(event.target.value)}
                    placeholder={isAlwenApiConfigured() ? "Enter your email" : "Enter your username"}
                    autoComplete="off"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="pw-input">Password</label>
                <div className="input-wrap">
                  <input
                    id="pw-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <div className="form-footer">
                <button type="button" className="forgot" onClick={() => { setIsForgotPassword(true); setResetStep("request"); setErrorMessage(""); setSuccessMessage(""); }}>
                  Forgot your password?
                </button>
                <button type="submit" className="sign-in-btn" disabled={isLoading}>
                  {isLoading ? "Signing in…" : "Sign in"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
