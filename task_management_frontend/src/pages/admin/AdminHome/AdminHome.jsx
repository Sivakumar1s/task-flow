import React, { useEffect, useState } from "react";
import {
  Users,
  Building2,
  FolderKanban,
  ClipboardCheck,
  ChevronUp,
  ChevronDown,
  Clock3,
} from "lucide-react";

import "./AdminHome.css";

import { getAllUsers } from "../../../services/userService";
import { getAllDepartments } from "../../../services/departmentService";
import { getAllProjects } from "../../../services/projectService";
import { getAllTasks } from "../../../services/taskService";

import Loader from "../../../components/common/Loader";

const AdminHome = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showActivities, setShowActivities] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [userData, departmentData, projectData, taskData] =
        await Promise.all([
          getAllUsers(),
          getAllDepartments(),
          getAllProjects(),
          getAllTasks(),
        ]);

      setUsers(Array.isArray(userData) ? userData : []);
      setDepartments(Array.isArray(departmentData) ? departmentData : []);
      setProjects(Array.isArray(projectData) ? projectData : []);
      setTasks(Array.isArray(taskData) ? taskData : []);
    } catch (err) {
      console.error("Dashboard data error:", err);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getCount = (items, status) =>
    items.filter((item) => item.status === status).length;

  const statistics = [
    {
      title: "Total Users",
      value: users.length,
      icon: Users,
      color: "purple",
    },
    {
      title: "Departments",
      value: departments.length,
      icon: Building2,
      color: "blue",
    },
    {
      title: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "orange",
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: ClipboardCheck,
      color: "green",
    },
  ];

  const projectOverview = [
    { title: "Planned", status: "PLANNED", color: "planned" },
    { title: "In Progress", status: "IN_PROGRESS", color: "in-progress" },
    { title: "Completed", status: "COMPLETED", color: "completed" },
  ];

  const taskOverview = [
    { title: "To Do", status: "TODO", color: "todo" },
    { title: "In Progress", status: "IN_PROGRESS", color: "in-progress" },
    { title: "Review", status: "REVIEW", color: "review" },
    { title: "Completed", status: "COMPLETED", color: "completed" },
    { title: "Blocked", status: "BLOCKED", color: "blocked" },
  ];

  if (loading) {
    return <Loader message="Loading admin dashboard..." />;
  }

  if (error) {
    return (
      <div className="admin-home">
        <div className="tf-message">
          <p>{error}</p>
          <button
            type="button"
            className="tf-primary-btn"
            onClick={fetchDashboardData}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-home">
      {/* STATISTICS CARDS */}

      <div className="stats-grid">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={23} strokeWidth={2} />
              </div>

              <div className="stat-details">
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* PROJECT AND TASK OVERVIEW */}

      <div className="overview-grid">
        {/* PROJECT OVERVIEW */}

        <div className="overview-card">
          <div className="section-heading">
            <div>
              <h3>Project Overview</h3>
              <p>Track your project status</p>
            </div>

            <span className="section-icon">
              <FolderKanban size={21} />
            </span>
          </div>

          <div className="overview-list">
            {projectOverview.map((item) => {
              const count = getCount(projects, item.status);

              return (
                <div className="overview-item" key={item.status}>
                  <div className="overview-item-info">
                    <span className={`status-dot ${item.color}`}></span>
                    <span>{item.title}</span>
                  </div>

                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>

          <div className="overview-total">
            <span>Total Projects</span>
            <strong>{projects.length}</strong>
          </div>
        </div>

        {/* TASK OVERVIEW */}

        <div className="overview-card">
          <div className="section-heading">
            <div>
              <h3>Task Overview</h3>
              <p>Monitor your team's tasks</p>
            </div>

            <span className="section-icon">
              <ClipboardCheck size={21} />
            </span>
          </div>

          <div className="overview-list">
            {taskOverview.map((item) => {
              const count = getCount(tasks, item.status);

              return (
                <div className="overview-item" key={item.status}>
                  <div className="overview-item-info">
                    <span className={`status-dot ${item.color}`}></span>
                    <span>{item.title}</span>
                  </div>

                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>

          <div className="overview-total">
            <span>Total Tasks</span>
            <strong>{tasks.length}</strong>
          </div>
        </div>
      </div>

      {/* RECENT ACTIVITIES */}

      <div className="activity-card">
        <div className="activity-header">
          <div>
            <h3>Recent Activities</h3>
            <p>Latest updates from your organization</p>
          </div>

          <button
            type="button"
            className="activity-toggle"
            onClick={() => setShowActivities((prev) => !prev)}
            aria-label={
              showActivities ? "Collapse activities" : "Expand activities"
            }
            aria-expanded={showActivities}
          >
            {showActivities ? (
              <ChevronUp size={20} />
            ) : (
              <ChevronDown size={20} />
            )}
          </button>
        </div>

        {showActivities && (
          <div className="empty-activity">
            <div className="empty-icon">
              <Clock3 size={30} />
            </div>

            <h3>No Recent Activities</h3>

            <p>
              Recent activities will appear here when users interact with Task
              Flow.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminHome;
