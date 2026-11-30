import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  ClipboardCheck,
  FileText,
  LogOut,
  Menu,
  X,
  Check,
} from "lucide-react";

import "./ManagerDashboard.css";

function ManagerDashboard() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    document.documentElement.classList.add("manager-page");
    document.body.classList.add("manager-page");

    return () => {
      document.documentElement.classList.remove("manager-page");
      document.body.classList.remove("manager-page");
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/manager/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Employees",
      path: "/manager/employees",
      icon: Users,
    },
    {
      name: "Projects",
      path: "/manager/projects",
      icon: FolderKanban,
    },
    {
      name: "Tasks",
      path: "/manager/tasks",
      icon: ClipboardCheck,
    },
    {
      name: "Reports",
      path: "/manager/reports",
      icon: FileText,
    },
  ];

  return (
    <div className="manager-dashboard">
      {/* MOBILE HAMBURGER */}

      <button
        type="button"
        className="manager-mobile-menu-btn"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* MOBILE BACKDROP */}

      {menuOpen && (
        <div className="manager-sidebar-backdrop" onClick={closeMenu} />
      )}

      {/* SIDEBAR */}

      <aside className={`manager-sidebar ${menuOpen ? "mobile-open" : ""}`}>
        {/* BRAND */}

        <div className="manager-logo">
          <div className="manager-logo-content">
            <div className="manager-logo-icon">
              <Check size={23} strokeWidth={3} />
            </div>

            <div className="manager-logo-text">
              <h2>Task Flow</h2>
              <span>Manager</span>
            </div>
          </div>
        </div>

        {/* NAVIGATION */}

        <nav className="manager-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/manager/dashboard"}
                onClick={closeMenu}
              >
                <Icon className="manager-nav-icon" size={19} strokeWidth={2} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="manager-sidebar-bottom">
          <button type="button" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="manager-main">
        {/* HEADER */}

        <header className="manager-header">
          <div className="manager-header-info">
            <h1>Manager Dashboard</h1>
            <p>Manage your department and track team progress.</p>
          </div>

          <div className="manager-header-actions">
            <div className="manager-role-badge">
              <div className="manager-avatar">
                {(user.username || "Manager").charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{user.username || "Manager"}</strong>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <section className="manager-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default ManagerDashboard;
