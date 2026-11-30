import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  getMyTasks,
  updateMyTaskStatus,
} from "../../../services/employeeService";

import "../../../styles/common.css";
import "./MyTasks.css";
import Loader from "../../../components/common/Loader";

function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const data = await getMyTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleStatusUpdate = async (taskId, status) => {
    try {
      setUpdatingId(taskId);

      const updatedTask = await updateMyTaskStatus(taskId, status);

      setTasks((prevTasks) =>
        prevTasks.map((task) => (task.id === taskId ? updatedTask : task)),
      );

      toast.success("Task status updated successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update task status",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "TODO":
        return "tf-badge-warning";
      case "IN_PROGRESS":
        return "tf-badge-info";
      case "REVIEW":
        return "tf-badge-purple";
      case "BLOCKED":
        return "tf-badge-danger";
      case "COMPLETED":
        return "tf-badge-success";
      default:
        return "";
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "LOW":
        return "tf-badge-success";
      case "MEDIUM":
        return "tf-badge-warning";
      case "HIGH":
        return "tf-badge-danger";
      default:
        return "";
    }
  };

  if (loading) {
    return <Loader message="Loading your tasks..." />;
  }

  return (
    <div className="my-tasks-page tf-card">
      {/* PAGE HEADING */}

      <div className="tf-page-header">
        <div>
          <h2>My Tasks</h2>
          <p>View and manage your assigned tasks.</p>
        </div>

        <button type="button" className="tf-primary-btn" onClick={fetchTasks}>
          ↻ Refresh
        </button>
      </div>

      {/* SEARCH AND FILTER */}

      <div className="my-tasks-toolbar">
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="TODO">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="REVIEW">Review</option>
          <option value="BLOCKED">Blocked</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {/* TASK TABLE */}

      <div className="tf-table-wrapper my-tasks-table-wrapper">
        <table className="tf-table my-tasks-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Task</th>
              <th>Project</th>
              <th>Priority</th>
              <th>Deadline</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <tr key={task.id}>
                  <td data-label="ID">#{task.id}</td>

                  <td data-label="Task" className="my-task-details">
                    <strong>{task.title}</strong>
                    <small>{task.description || "No description"}</small>
                  </td>

                  <td data-label="Project">{task.projectName || "-"}</td>

                  <td data-label="Priority">
                    <span
                      className={`tf-badge ${getPriorityBadge(task.priority)}`}
                    >
                      {task.priority}
                    </span>
                  </td>

                  <td data-label="Deadline">{task.deadline || "-"}</td>

                  <td data-label="Status">
                    <span className={`tf-badge ${getStatusBadge(task.status)}`}>
                      {task.status?.replace("_", " ")}
                    </span>
                  </td>

                  <td data-label="Update Status">
                    <select
                      value={task.status}
                      disabled={
                        updatingId === task.id || task.status === "COMPLETED"
                      }
                      onChange={(e) =>
                        handleStatusUpdate(task.id, e.target.value)
                      }
                    >
                      <option value="TODO">Pending</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="REVIEW">Review</option>
                      <option value="BLOCKED">Blocked</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="my-tasks-empty">
                  {tasks.length === 0
                    ? "You don't have any assigned tasks yet."
                    : "No tasks match your search or selected status."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MyTasks;
