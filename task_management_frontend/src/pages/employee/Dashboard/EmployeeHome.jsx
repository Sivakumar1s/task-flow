import { useEffect, useState } from "react";

import {
  ClipboardList,
  Clock3,
  TrendingUp,
  CircleCheckBig,
} from "lucide-react";

import { getMyTasks } from "../../../services/employeeService";
import { toast } from "react-toastify";
import Loader from "../../../components/common/Loader";

import "../../../styles/common.css";
import "./EmployeeHome.css";

function EmployeeHome() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Employee Dashboard API Error:", error);

      const message =
        error.response?.data?.message || "Unable to load your tasks.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter((task) => task.status === "TODO").length;

  const inProgressTasks = tasks.filter((task) =>
    ["IN_PROGRESS", "REVIEW", "BLOCKED"].includes(task.status),
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED",
  ).length;

  const statistics = [
    {
      title: "Total Tasks",
      value: totalTasks,
      description: "Assigned to you",
      icon: ClipboardList,
      color: "total-card",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      description: "Waiting to start",
      icon: Clock3,
      color: "pending-card",
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      description: "Active tasks",
      icon: TrendingUp,
      color: "progress-card",
    },
    {
      title: "Completed",
      value: completedTasks,
      description: "Successfully finished",
      icon: CircleCheckBig,
      color: "completed-card",
    },
  ];

  if (loading) {
    return <Loader message="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="employee-dashboard-error" role="alert">
        <p>{error}</p>

        <button type="button" onClick={fetchMyTasks}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="employee-home">
      {/* WELCOME SECTION */}

      <div className="employee-welcome">
        <h2>Welcome Back!</h2>
        <p>Here is an overview of your assigned tasks and progress.</p>
      </div>

      {/* STATISTICS */}

      <div className="employee-stats-grid">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className={`employee-stat-card ${stat.color}`}
              key={stat.title}
            >
              <div className="employee-stat-icon">
                <Icon size={23} strokeWidth={2} />
              </div>

              <div className="employee-stat-details">
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
                <span>{stat.description}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default EmployeeHome;
