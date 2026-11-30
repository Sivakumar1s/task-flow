import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../../../services/taskService";

import { getAllProjects } from "../../../services/projectService";
import { getUsersByRole } from "../../../services/userService";

import Loader from "../../../components/common/Loader";

import "../../../styles/common.css";
import "./Tasks.css";

const taskStatuses = ["TODO", "IN_PROGRESS", "REVIEW", "COMPLETED", "BLOCKED"];

const taskPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

const initialFormData = {
  title: "",
  description: "",
  priority: "MEDIUM",
  deadline: "",
  projectId: "",
  assignedToId: "",
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    loadData();
  }, []);

  // Load tasks, projects and employees
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [taskData, projectData, employeeData] = await Promise.all([
        getAllTasks(),
        getAllProjects(),
        getUsersByRole("EMPLOYEE"),
      ]);

      setTasks(Array.isArray(taskData) ? taskData : []);
      setProjects(Array.isArray(projectData) ? projectData : []);
      setEmployees(Array.isArray(employeeData) ? employeeData : []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load tasks. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle form inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open create form
  const openCreateForm = () => {
    setSelectedTask(null);
    setFormData(initialFormData);
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (task) => {
    setSelectedTask(task);

    setFormData({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "MEDIUM",
      deadline: task.deadline || "",
      projectId: "",
      assignedToId: "",
    });

    setShowForm(true);
  };

  // Close form
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setSelectedTask(null);
    setFormData(initialFormData);
  };

  // Create or update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    if (!formData.deadline) {
      toast.error("Please select a deadline");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDate = new Date(`${formData.deadline}T00:00:00`);

    if (selectedDate < today) {
      toast.error("Deadline cannot be in the past");
      return;
    }

    if (!selectedTask && !formData.projectId) {
      toast.error("Please select a project");
      return;
    }

    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      deadline: formData.deadline,
    };

    try {
      setSaving(true);

      if (selectedTask) {
        await updateTask(selectedTask.id, taskData);

        toast.success("Task updated successfully");
      } else {
        taskData.projectId = Number(formData.projectId);

        taskData.assignedToId = formData.assignedToId
          ? Number(formData.assignedToId)
          : null;

        await createTask(taskData);

        toast.success("Task created successfully");
      }

      setShowForm(false);
      setSelectedTask(null);
      setFormData(initialFormData);

      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save task");
    } finally {
      setSaving(false);
    }
  };

  // Delete task
  const handleDelete = async (taskId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(taskId);

      await deleteTask(taskId);

      toast.success("Task deleted successfully");

      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete task");
    } finally {
      setDeletingId(null);
    }
  };

  // Work is considered started once the task leaves TODO
  const isWorkStarted = (status) => {
    return status !== "TODO";
  };

  // Filter tasks
  const filteredTasks =
    statusFilter === "ALL"
      ? tasks
      : tasks.filter((task) => task.status === statusFilter);

  return (
    <div className="tasks-page">
      {/* Header */}
      <div className="tasks-header">
        <div>
          <h2>Manage Tasks</h2>
          <p>Create and manage project tasks</p>
        </div>

        <button
          className="add-task-btn"
          onClick={openCreateForm}
          disabled={loading || !!error}
        >
          + Add Task
        </button>
      </div>

      {/* Tasks Table */}
      <div className="tasks-content tf-card">
        <div className="tasks-table-header tf-table-toolbar">
          <h3>All Tasks</h3>

          <select
            className="task-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            disabled={loading || !!error}
          >
            <option value="ALL">All Statuses</option>

            {taskStatuses.map((status) => (
              <option key={status} value={status}>
                {status.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <Loader message="Loading tasks..." />
        ) : error ? (
          <div className="tf-message">
            <p>{error}</p>

            <button className="tf-primary-btn" onClick={loadData}>
              Try Again
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <p className="tasks-message tf-message">No tasks found.</p>
        ) : (
          <div className="tasks-table-wrapper tf-table-wrapper">
            <table className="tasks-table tf-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Assigned Employee</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Deadline</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td>{task.id}</td>

                    <td>
                      <strong>{task.title}</strong>
                      <p>{task.description}</p>
                    </td>

                    <td>{task.projectName || "N/A"}</td>

                    <td>{task.assignedToName || "Not Assigned"}</td>

                    <td>
                      <span
                        className={`task-priority ${task.priority?.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`task-status ${task.status?.toLowerCase()}`}
                      >
                        {task.status?.replace("_", " ")}
                      </span>
                    </td>

                    <td>{task.deadline}</td>

                    <td className="task-actions tf-actions">
                      {!isWorkStarted(task.status) && (
                        <button
                          className="task-edit-btn tf-edit-btn"
                          onClick={() => openEditForm(task)}
                          disabled={deletingId === task.id}
                        >
                          Edit
                        </button>
                      )}

                      <button
                        className="task-delete-btn tf-delete-btn"
                        onClick={() => handleDelete(task.id)}
                        disabled={deletingId !== null}
                      >
                        {deletingId === task.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Task Modal */}
      {showForm && (
        <div className="task-modal-overlay">
          <div className="task-modal">
            <div className="task-modal-header">
              <h3>{selectedTask ? "Edit Task" : "Create New Task"}</h3>

              <button type="button" onClick={closeForm} disabled={saving}>
                &times;
              </button>
            </div>

            <form className="task-form" onSubmit={handleSubmit}>
              <div className="task-form-group">
                <label htmlFor="task-title">Task Title</label>

                <input
                  id="task-title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter task title"
                  maxLength="200"
                  required
                  disabled={saving}
                />
              </div>

              <div className="task-form-group">
                <label htmlFor="task-priority">Priority</label>

                <select
                  id="task-priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  required
                  disabled={saving}
                >
                  {taskPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-form-group full-width">
                <label htmlFor="task-description">Description</label>

                <textarea
                  id="task-description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter task description"
                  rows="4"
                  maxLength="2000"
                  disabled={saving}
                />
              </div>

              <div className="task-form-group">
                <label htmlFor="task-deadline">Deadline</label>

                <input
                  id="task-deadline"
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleInputChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  required
                  disabled={saving}
                />
              </div>

              {!selectedTask && (
                <>
                  <div className="task-form-group">
                    <label htmlFor="task-project">Project</label>

                    <select
                      id="task-project"
                      name="projectId"
                      value={formData.projectId}
                      onChange={handleInputChange}
                      required
                      disabled={saving}
                    >
                      <option value="">Select Project</option>

                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.projectName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="task-form-group">
                    <label htmlFor="task-employee">
                      Assign Employee (Optional)
                    </label>

                    <select
                      id="task-employee"
                      name="assignedToId"
                      value={formData.assignedToId}
                      onChange={handleInputChange}
                      disabled={saving}
                    >
                      <option value="">Not Assigned</option>

                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.username}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="task-form-actions">
                <button
                  type="button"
                  className="task-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="task-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : selectedTask
                      ? "Update Task"
                      : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
