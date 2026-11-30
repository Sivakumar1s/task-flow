import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  LayoutDashboard,
  ClipboardCheck,
  FileText,
  TrendingUp,
  LogOut,
  Menu,
  X,
  Check,
} from "lucide-react";

import "./EmployeeDashboard.css";

function EmployeeDashboard() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("user");

    toast.success("Logged out successfully");
    navigate("/login", { replace: true });
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/employee/dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "Tasks",
      path: "/employee/tasks",
      icon: ClipboardCheck,
    },
    {
      name: "Reports",
      path: "/employee/reports",
      icon: FileText,
    },
    {
      name: "Progress",
      path: "/employee/progress",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="employee-dashboard">
      {/* MOBILE MENU BUTTON */}

      <button
        type="button"
        className="employee-mobile-menu-btn"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
        title="Toggle navigation menu"
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* MOBILE SIDEBAR BACKDROP */}

      {menuOpen && (
        <div className="employee-sidebar-backdrop" onClick={closeMenu} />
      )}

      {/* SIDEBAR */}

      <aside className={`employee-sidebar ${menuOpen ? "mobile-open" : ""}`}>
        {/* BRAND */}

        <div className="employee-logo">
          <div className="employee-logo-content">
            <div className="employee-logo-icon">
              <Check size={23} strokeWidth={3} />
            </div>

            <div className="employee-logo-text">
              <h2>Task Flow</h2>
              <span>Employee</span>
            </div>
          </div>
        </div>

        {/* NAVIGATION */}

        <nav className="employee-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={closeMenu}
              >
                <Icon className="employee-nav-icon" size={19} strokeWidth={2} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* LOGOUT */}

        <div className="employee-sidebar-bottom">
          <button type="button" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="employee-main">
        <header className="employee-header">
          <div className="employee-header-info">
            <h1>Employee Dashboard</h1>
            <p>Manage your tasks and track your daily progress.</p>
          </div>

          <div className="employee-header-actions">
            <div className="employee-role-badge">
              <div className="employee-avatar">
                {(user.username || "Employee").charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{user.username || "Employee"}</strong>
              </div>
            </div>
          </div>
        </header>

        <section className="employee-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default EmployeeDashboard;
