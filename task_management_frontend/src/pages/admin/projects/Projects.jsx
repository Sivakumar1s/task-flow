import { useEffect, useState } from "react";
import {
  getAllProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../../../services/projectService";
import "../../../styles/common.css";
import { toast } from "react-toastify";
import Loader from "../../../components/common/Loader";
import "./Projects.css";

const projectStatuses = [
  "PLANNED",
  "IN_PROGRESS",
  "COMPLETED",
  "ON_HOLD",
  "CANCELLED",
];

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const [formData, setFormData] = useState({
    projectName: "",
    description: "",
    status: "PLANNED",
    startDate: "",
    endDate: "",
  });

  // Fetch all projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllProjects();
      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching projects:", error);

      const message =
        error.response?.data?.message || "Failed to load projects";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open create project form
  const handleAddProject = () => {
    setSelectedProject(null);

    setFormData({
      projectName: "",
      description: "",
      status: "PLANNED",
      startDate: "",
      endDate: "",
    });

    setShowForm(true);
  };

  // Open edit project form
  const handleEditProject = (project) => {
    setSelectedProject(project);

    setFormData({
      projectName: project.projectName || "",
      description: project.description || "",
      status: project.status,
      startDate: project.startDate || "",
      endDate: project.endDate || "",
    });

    setShowForm(true);
  };

  // Create or update project
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.endDate && formData.endDate < formData.startDate) {
      toast.error("End date cannot be before start date");
      return;
    }

    const projectData = {
      projectName: formData.projectName.trim(),
      description: formData.description.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate || null,
    };

    try {
      setSaving(true);

      if (selectedProject) {
        await updateProject(selectedProject.id, {
          ...projectData,
          status: formData.status,
        });

        toast.success("Project updated successfully");
      } else {
        await createProject(projectData);
        toast.success("Project created successfully");
      }

      setShowForm(false);
      setSelectedProject(null);

      await fetchProjects();
    } catch (error) {
      console.error("Error saving project:", error);
      toast.error(error.response?.data?.message || "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  // Delete project
  const handleDeleteProject = async (projectId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(projectId);

      await deleteProject(projectId);

      toast.success("Project deleted successfully");
      await fetchProjects();
    } catch (error) {
      console.error("Error deleting project:", error);
      toast.error(error.response?.data?.message || "Unable to delete project");
    } finally {
      setDeletingId(null);
    }
  };

  // Filter projects by status
  const filteredProjects =
    statusFilter === "ALL"
      ? projects
      : projects.filter((project) => project.status === statusFilter);

  return (
    <div className="projects-page">
      {/* Page Header */}
      <div className="projects-header">
        <div>
          <h2>Manage Projects</h2>
          <p>View and manage organization projects.</p>
        </div>

        <button
          type="button"
          className="add-project-btn"
          onClick={handleAddProject}
        >
          + Add Project
        </button>
      </div>

      {/* Projects Table */}
      <div className="projects-content tf-card">
        <div className="projects-table-header tf-table-toolbar">
          <div>
            <h3>All Projects</h3>
            <p>{filteredProjects.length} projects found</p>
          </div>

          <select
            className="project-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>

            {projectStatuses.map((status) => (
              <option key={status} value={status}>
                {status.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <Loader message="Loading projects..." />
        ) : error ? (
          <div className="tf-message">
            <p>{error}</p>

            <button
              type="button"
              className="tf-primary-btn"
              onClick={fetchProjects}
            >
              Try Again
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="projects-message tf-message">
            <h3>No projects found</h3>
            <p>There are no projects for this selection.</p>
          </div>
        ) : (
          <div className="projects-table-wrapper tf-table-wrapper">
            <table className="projects-table tf-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Project Name</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.id}>
                    <td>{project.id}</td>

                    <td className="project-name">{project.projectName}</td>

                    <td>
                      <span
                        className={`project-status ${project.status?.toLowerCase()}`}
                      >
                        {project.status?.replace("_", " ")}
                      </span>
                    </td>

                    <td>{project.startDate}</td>

                    <td>{project.endDate || "—"}</td>

                    <td>
                      <div className="project-actions tf-actions">
                        <button
                          type="button"
                          className="project-edit-btn tf-edit-btn"
                          onClick={() => handleEditProject(project)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="project-delete-btn tf-delete-btn"
                          onClick={() => handleDeleteProject(project.id)}
                          disabled={deletingId === project.id}
                        >
                          {deletingId === project.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Project Modal */}
      {showForm && (
        <div className="project-modal-overlay">
          <div className="project-modal">
            <div className="project-modal-header">
              <h3>{selectedProject ? "Edit Project" : "Add Project"}</h3>

              <button
                type="button"
                className="project-close-btn"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="project-form-group">
                <label htmlFor="projectName">Project Name</label>

                <input
                  id="projectName"
                  type="text"
                  name="projectName"
                  value={formData.projectName}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  maxLength="150"
                  required
                  disabled={saving}
                />
              </div>

              <div className="project-form-group">
                <label htmlFor="projectDescription">Description</label>

                <textarea
                  id="projectDescription"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter project description"
                  maxLength="1000"
                  rows="4"
                  disabled={saving}
                />
              </div>

              {selectedProject && (
                <div className="project-form-group">
                  <label htmlFor="projectStatus">Project Status</label>

                  <select
                    id="projectStatus"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                    disabled={saving}
                  >
                    {projectStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="project-form-group">
                <label htmlFor="startDate">Start Date</label>

                <input
                  id="startDate"
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </div>

              <div className="project-form-group">
                <label htmlFor="endDate">End Date (Optional)</label>

                <input
                  id="endDate"
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  min={formData.startDate || undefined}
                  disabled={saving}
                />
              </div>

              <div className="project-form-actions">
                <button
                  type="button"
                  className="project-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="project-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : selectedProject
                      ? "Update Project"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
