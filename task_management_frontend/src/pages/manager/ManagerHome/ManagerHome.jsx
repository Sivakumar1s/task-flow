import { useEffect, useState } from "react";

import { Users, FolderOpen, ClipboardList, CircleCheckBig } from "lucide-react";

import { getManagerDashboard } from "../../../services/managerService";
import Loader from "../../../components/common/Loader";

import "../../../styles/common.css";
import "./ManagerHome.css";

function ManagerHome() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getManagerDashboard();
        setDashboardData(data);
      } catch (err) {
        console.error("Dashboard API Error:", err);

        setError(
          err.response?.data?.message || "Unable to load dashboard statistics.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      title: "Total Employees",
      value: dashboardData?.totalEmployees ?? 0,
      description: "Employees in your department",
      icon: Users,
      color: "blue",
    },
    {
      title: "Active Projects",
      value: dashboardData?.activeProjects ?? 0,
      description: "Ongoing projects",
      icon: FolderOpen,
      color: "purple",
    },
    {
      title: "Total Tasks",
      value: dashboardData?.totalTasks ?? 0,
      description: "Tasks assigned to your team",
      icon: ClipboardList,
      color: "orange",
    },
    {
      title: "Completed Tasks",
      value: dashboardData?.completedTasks ?? 0,
      description: "Successfully completed tasks",
      icon: CircleCheckBig,
      color: "green",
    },
  ];

  return (
    <div className="manager-home">
      {loading ? (
        <Loader message="Loading dashboard statistics..." />
      ) : error ? (
        <div className="tf-message manager-dashboard-error" role="alert">
          {error}
        </div>
      ) : (
        <>
          {/* STATISTICS */}

          <div className="manager-stats">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="manager-stat-card" key={stat.title}>
                  <div className="manager-stat-top">
                    <div className={`manager-stat-icon ${stat.color}`}>
                      <Icon size={22} strokeWidth={2} />
                    </div>

                    <span className="manager-stat-label">{stat.title}</span>
                  </div>

                  <h2>{stat.value}</h2>

                  <p>{stat.description}</p>
                </div>
              );
            })}
          </div>

          {/* TEAM OVERVIEW */}

          <div className="manager-home-section">
            <div className="manager-section-heading">
              <h3>Team Overview</h3>
              <span>Department Performance</span>
            </div>

            <p>
              Your department's employee and task progress information will
              appear here.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default ManagerHome;
