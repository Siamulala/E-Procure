import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCompanyLogoDataUri } from "../utils/companyBrand";
import "../styles/Navbar.css";

export default function Navbar({ user, onLogout, notifications = [], onSearch }) {
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);
  const [search, setSearch] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const companyLogo = getCompanyLogoDataUri(user);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setShowMenu(false);
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setShowMenu(false);
    setShowNotifications(false);
  }, [location.pathname]);

  const filteredNotifications = useMemo(() => {
    if (!search.trim()) return notifications;
    const term = search.toLowerCase();
    return notifications.filter((item) => (item.message || "").toLowerCase().includes(term));
  }, [notifications, search]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    onSearch?.(search.trim());
    if (!search.trim()) return;
    alert(`Showing ${filteredNotifications.length} matching notification(s) for "${search}".`);
  };

  const handleSignOut = () => {
    onLogout?.();
    navigate("/login");
  };

  return (
    <nav className="navbar" ref={navRef}>
      <div className="navbar-container">
        <div className="navbar-brand">
          <img className="navbar-logo" src={companyLogo} alt="Company logo" decoding="sync" loading="eager" />
        </div>

        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Search notifications..."
            className="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <span className="search-icon">🔍</span>
        </form>

        <div className="navbar-menu">
          <button className="icon-btn" type="button" onClick={() => { setShowNotifications((value) => !value); setShowMenu(false); }}>
            🔔
          </button>
          <div className="navbar-user" onClick={() => { setShowMenu((value) => !value); setShowNotifications(false); }}>
            <span className="user-avatar">{user?.profilePic ? <img src={user.profilePic} alt="" /> : "👤"}</span>
            <span className="user-name">{user?.name || "Guest"}</span>
          </div>
          <button className="navbar-toggle" type="button" aria-label="Open profile menu" onClick={() => setShowMenu((value) => !value)}>
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {showNotifications ? (
        <div className="navbar-dropdown">
          <div className="dropdown-title">Notifications</div>
          {filteredNotifications.length ? filteredNotifications.map((item) => (
            <div key={item.id} className="dropdown-item">
              <div>{item.message}</div>
              <small>{new Date(item.date).toLocaleString()}</small>
            </div>
          )) : <div className="dropdown-item">No matching notifications.</div>}
        </div>
      ) : null}

      {showMenu ? (
        <div className="navbar-dropdown profile-menu">
          <div className="dropdown-title">Profile</div>
          <button type="button" className="dropdown-link" onClick={() => { setShowMenu(false); navigate("/settings/account"); }}>Edit name</button>
          <button type="button" className="dropdown-link" onClick={() => { setShowMenu(false); navigate("/settings/privacy"); }}>Change password</button>

          <button type="button" className="dropdown-link danger" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      ) : null}
    </nav>
  );
}