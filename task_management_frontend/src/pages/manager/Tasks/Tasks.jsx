import { useEffect, useState } from "react";
import {
  Search,
  ClipboardList,
  Plus,
  Filter,
  UserPlus,
  Pencil,
  Trash2,
  X,
  MoreVertical,
} from "lucide-react";
import { toast } from "react-toastify";

import Loader from "../../../components/common/Loader";

import {
  getManagerTasks,
  getManagerEmployees,
  getManagerProjects,
  createManagerTask,
  assignManagerTask,
  updateManagerTask,
  deleteManagerTask,
} from "../../../services/managerService";

import "../../../styles/common.css";
import "./Tasks.css";

function Tasks() {
  // ========================================
  // STATES
  // ========================================

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("CREATE");
  const [selectedTask, setSelectedTask] = useState(null);

  const [saving, setSaving] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  const [employeeId, setEmployeeId] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    deadline: "",
    projectId: "",
    assignedToId: "",
  });

  // ========================================
  // FETCH TASKS
  // ========================================

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getManagerTasks();

      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setError(err.response?.data?.message || "Unable to load tasks");
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // FETCH EMPLOYEES AND PROJECTS
  // ========================================

  const fetchFormData = async () => {
    try {
      const [employeeData, projectData] = await Promise.all([
        getManagerEmployees(),
        getManagerProjects(),
      ]);

      setEmployees(Array.isArray(employeeData) ? employeeData : []);
      setProjects(Array.isArray(projectData) ? projectData : []);
    } catch (err) {
      console.error("Error fetching form data:", err);
      toast.error("Unable to load employees or projects");
    }
  };

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    fetchTasks();
    fetchFormData();
  }, []);

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredTasks = tasks.filter((task) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      task.title?.toLowerCase().includes(searchValue) ||
      task.projectName?.toLowerCase().includes(searchValue) ||
      task.assignedToName?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "ALL" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // ========================================
  // FORM INPUT HANDLER
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ========================================
  // RESET FORM
  // ========================================

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      priority: "MEDIUM",
      deadline: "",
      projectId: "",
      assignedToId: "",
    });

    setEmployeeId("");
    setSelectedTask(null);
  };

  // ========================================
  // OPEN CREATE MODAL
  // ========================================

  const openCreateModal = () => {
    resetForm();

    setModalType("CREATE");
    setShowModal(true);
  };

  // ========================================
  // OPEN ASSIGN MODAL
  // ========================================

  const openAssignModal = (task) => {
    setSelectedTask(task);
    setEmployeeId(task.assignedToId || "");

    setModalType("ASSIGN");
    setShowModal(true);

    setOpenMenuId(null);
  };

  // ========================================
  // OPEN EDIT MODAL
  // ========================================

  const openEditModal = (task) => {
    setSelectedTask(task);

    setFormData({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "MEDIUM",
      deadline: task.deadline ? task.deadline.substring(0, 10) : "",
      projectId: task.projectId || "",
      assignedToId: task.assignedToId || "",
    });

    setModalType("EDIT");
    setShowModal(true);

    setOpenMenuId(null);
  };

  // ========================================
  // CLOSE MODAL
  // ========================================

  const closeModal = (force = false) => {
    if (saving && !force) return;

    setShowModal(false);
    resetForm();
  };

  // ========================================
  // CREATE TASK
  // ========================================

  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    if (!formData.projectId) {
      toast.error("Please select a project");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: formData.title.trim(),
        description: formData.description,
        priority: formData.priority,
        deadline: formData.deadline,
        projectId: Number(formData.projectId),
      };

      if (formData.assignedToId) {
        payload.assignedToId = Number(formData.assignedToId);
      }

      await createManagerTask(payload);

      toast.success("Task created successfully");

      closeModal(true);
      await fetchTasks();
    } catch (err) {
      console.error("Error creating task:", err);
      toast.error(err.response?.data?.message || "Failed to create task");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // ASSIGN EMPLOYEE
  // ========================================

  const handleAssignTask = async (e) => {
    e.preventDefault();

    if (!employeeId) {
      toast.error("Please select an employee");
      return;
    }

    try {
      setSaving(true);

      await assignManagerTask(selectedTask.id, Number(employeeId));

      toast.success("Employee assigned successfully");

      closeModal(true);
      await fetchTasks();
    } catch (err) {
      console.error("Error assigning employee:", err);
      toast.error(err.response?.data?.message || "Failed to assign employee");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // UPDATE TASK
  // ========================================

  const handleUpdateTask = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: formData.title.trim(),
        description: formData.description,
        priority: formData.priority,
        deadline: formData.deadline,
      };

      // Assignment can only be changed while TODO.
      if (selectedTask.status === "TODO") {
        if (formData.assignedToId) {
          payload.assignedToId = Number(formData.assignedToId);
        }
      }

      await updateManagerTask(selectedTask.id, payload);

      toast.success("Task updated successfully");

      closeModal(true);
      await fetchTasks();
    } catch (err) {
      console.error("Error updating task:", err);
      toast.error(err.response?.data?.message || "Failed to update task");
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // DELETE TASK
  // ========================================

  const handleDeleteTask = async (task) => {
    setOpenMenuId(null);

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${task.title}"?`,
    );

    if (!confirmDelete) return;

    try {
      await deleteManagerTask(task.id);

      toast.success("Task deleted successfully");

      await fetchTasks();
    } catch (err) {
      console.error("Error deleting task:", err);
      toast.error(err.response?.data?.message || "Failed to delete task");
    }
  };

  // ========================================
  // ACTION MENU
  // ========================================

  const toggleMenu = (taskId) => {
    setOpenMenuId((prev) => (prev === taskId ? null : taskId));
  };

  // ========================================
  // MODAL FORM SUBMIT
  // ========================================

  const handleSubmit = (e) => {
    if (modalType === "CREATE") {
      handleCreateTask(e);
    } else if (modalType === "EDIT") {
      handleUpdateTask(e);
    } else if (modalType === "ASSIGN") {
      handleAssignTask(e);
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="manager-tasks">
      {/* PAGE HEADING */}

      <div className="tf-page-header tasks-page-heading">
        <div>
          <h2>Tasks</h2>
          <p>Manage and track your team's tasks</p>
        </div>

        <div className="tasks-heading-actions">
          <div className="tasks-count">
            <ClipboardList size={19} strokeWidth={2} />
            <span>{tasks.length} Tasks</span>
          </div>

          <button className="create-task-btn" onClick={openCreateModal}>
            <Plus size={18} strokeWidth={2.5} />
            Create Task
          </button>
        </div>
      </div>

      {/* TOOLBAR */}

      <div className="tasks-toolbar">
        <div className="tasks-search">
          <Search size={18} strokeWidth={2} />

          <input
            type="text"
            placeholder="Search tasks, projects or employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="tasks-filter">
          <Filter size={17} strokeWidth={2} />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="REVIEW">Review</option>
            <option value="COMPLETED">Completed</option>
            <option value="BLOCKED">Blocked</option>
          </select>
        </div>
      </div>

      {/* LOADING */}

      {loading && <Loader message="Loading team tasks..." />}

      {/* ERROR */}

      {!loading && error && (
        <div className="tf-message tasks-error">{error}</div>
      )}

      {/* TASK TABLE */}

      {!loading && !error && (
        <div className="tf-table-wrapper manager-tasks-table-wrapper">
          <table className="tf-table manager-tasks-table">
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
              {filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td data-label="ID">#{task.id}</td>

                    <td data-label="Task">
                      <div className="task-title">{task.title}</div>
                      <div className="task-description">
                        {task.description || "No description"}
                      </div>
                    </td>

                    <td data-label="Project">{task.projectName || "N/A"}</td>

                    <td data-label="Assigned Employee">
                      {task.assignedToName || "Unassigned"}
                    </td>

                    <td data-label="Priority">
                      <span
                        className={`task-priority ${task.priority?.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td data-label="Status">
                      <span
                        className={`task-status ${task.status?.toLowerCase()}`}
                      >
                        {task.status?.replace("_", " ")}
                      </span>
                    </td>

                    <td data-label="Deadline">
                      {task.deadline
                        ? new Date(task.deadline).toLocaleDateString()
                        : "Not set"}
                    </td>

                    <td data-label="Actions">
                      <div className="task-action-menu">
                        <button
                          type="button"
                          className="task-menu-trigger"
                          onClick={() => toggleMenu(task.id)}
                          aria-label="Task actions"
                        >
                          <MoreVertical size={19} />
                        </button>

                        {openMenuId === task.id && (
                          <div className="task-dropdown-menu">
                            <button
                              type="button"
                              onClick={() => openEditModal(task)}
                            >
                              <Pencil size={15} />
                              Edit
                            </button>

                            {task.status === "TODO" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openAssignModal(task)}
                                >
                                  <UserPlus size={15} />
                                  Assign Employee
                                </button>

                                <button
                                  type="button"
                                  className="delete-option"
                                  onClick={() => handleDeleteTask(task)}
                                >
                                  <Trash2 size={15} />
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="tasks-empty">
                    {search || statusFilter !== "ALL"
                      ? "No tasks match your search or filter."
                      : "No tasks found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE / EDIT / ASSIGN MODAL */}

      {showModal && (
        <div className="task-modal-overlay" onClick={() => closeModal()}>
          <div className="task-modal" onClick={(e) => e.stopPropagation()}>
            {/* MODAL HEADER */}

            <div className="task-modal-header">
              <h3>
                {modalType === "CREATE"
                  ? "Create New Task"
                  : modalType === "EDIT"
                    ? "Edit Task"
                    : "Assign Employee"}
              </h3>

              <button
                type="button"
                className="task-modal-close"
                onClick={() => closeModal()}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* ASSIGN MODAL */}

            {modalType === "ASSIGN" && (
              <form onSubmit={handleSubmit}>
                <div className="assign-task-info">
                  <strong>Task:</strong> {selectedTask?.title}
                  <br />
                  <strong>Project:</strong> {selectedTask?.projectName || "N/A"}
                </div>

                <div className="task-form-group">
                  <label>Select Employee</label>

                  <select
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    required
                  >
                    <option value="">Select Employee</option>

                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="task-modal-actions">
                  <button
                    type="button"
                    className="task-cancel-btn"
                    onClick={() => closeModal()}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="assign-task-btn"
                    disabled={saving}
                  >
                    {saving ? "Assigning..." : "Assign Employee"}
                  </button>
                </div>
              </form>
            )}

            {/* CREATE / EDIT MODAL */}

            {(modalType === "CREATE" || modalType === "EDIT") && (
              <form onSubmit={handleSubmit}>
                <div className="task-form-group">
                  <label>Task Title</label>

                  <input
                    type="text"
                    name="title"
                    placeholder="Enter task title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="task-form-group">
                  <label>Description</label>

                  <textarea
                    name="description"
                    placeholder="Enter task description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                  />
                </div>

                {/* PROJECT - CREATE ONLY */}

                {modalType === "CREATE" && (
                  <div className="task-form-group">
                    <label>Project</label>

                    <select
                      name="projectId"
                      value={formData.projectId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Project</option>

                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="task-form-group">
                  <label>Priority</label>

                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>

                <div className="task-form-group">
                  <label>Deadline</label>

                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    disabled={
                      modalType === "EDIT" && selectedTask?.status !== "TODO"
                    }
                  />

                  {modalType === "EDIT" && selectedTask?.status !== "TODO" && (
                    <small>Deadline cannot be changed after work starts.</small>
                  )}
                </div>

                {/* ASSIGNED EMPLOYEE */}

                <div className="task-form-group">
                  <label>Assign Employee (Optional)</label>

                  <select
                    name="assignedToId"
                    value={formData.assignedToId}
                    onChange={handleChange}
                    disabled={
                      modalType === "EDIT" && selectedTask?.status !== "TODO"
                    }
                  >
                    <option value="">Unassigned</option>

                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                  </select>

                  {modalType === "EDIT" && selectedTask?.status !== "TODO" && (
                    <small>
                      Assignment cannot be changed after work starts.
                    </small>
                  )}
                </div>

                {/* FORM ACTIONS */}

                <div className="task-modal-actions">
                  <button
                    type="button"
                    className="task-cancel-btn"
                    onClick={() => closeModal()}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="create-task-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : modalType === "CREATE"
                        ? "Create Task"
                        : "Update Task"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
