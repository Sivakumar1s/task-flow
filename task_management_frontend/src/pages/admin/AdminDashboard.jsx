import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  FolderKanban,
  ClipboardCheck,
  FileText,
  LogOut,
  Menu,
  X,
  Check,
} from "lucide-react";

import "./AdminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("user");
    navigate("/");
  };

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const displayName = user.username || "System Admin";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Departments",
      path: "/admin/departments",
      icon: Building2,
    },
    {
      name: "Users",
      path: "/admin/users",
      icon: Users,
    },
    {
      name: "Projects",
      path: "/admin/projects",
      icon: FolderKanban,
    },
    {
      name: "Tasks",
      path: "/admin/tasks",
      icon: ClipboardCheck,
    },
    {
      name: "Reports",
      path: "/admin/reports",
      icon: FileText,
    },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="admin-layout">
      {/* MOBILE BACKDROP */}
      {menuOpen && (
        <button
          type="button"
          className="mobile-sidebar-backdrop"
          onClick={closeMenu}
          aria-label="Close sidebar"
        />
      )}

      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${menuOpen ? "mobile-open" : ""}`}>
        {/* BRAND */}
        <div className="sidebar-brand">
          <div className="brand-logo">
            <Check size={23} strokeWidth={3} />
          </div>

          <div className="brand-details">
            <h2>Task Flow</h2>
            <span>Admin Panel</span>
          </div>
        </div>

        {/* NAVIGATION */}
        <div className="sidebar-section">
          <span className="sidebar-heading">MAIN MENU</span>

          <nav className="sidebar-nav">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/admin/dashboard"}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    isActive ? "sidebar-link active" : "sidebar-link"
                  }
                >
                  <Icon className="sidebar-icon" size={19} strokeWidth={2} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* ADMIN PROFILE AND LOGOUT */}
        <div className="sidebar-bottom">
          <div className="sidebar-admin-info">
            <div className="sidebar-avatar">{avatarLetter}</div>

            <div className="sidebar-user-details">
              <strong>{displayName}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        {/* TOP HEADER */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle sidebar"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <div className="topbar-title">
              <h1>Admin Dashboard</h1>
              <p>Welcome back! Manage your workspace here.</p>
            </div>
          </div>

          <div className="topbar-profile">
            <div className="topbar-avatar">{avatarLetter}</div>

            <div className="topbar-user">
              <strong>{displayName}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
