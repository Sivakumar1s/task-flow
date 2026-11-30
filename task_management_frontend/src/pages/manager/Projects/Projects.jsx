import { useEffect, useState } from "react";
import { Search, FolderOpen } from "lucide-react";

import Loader from "../../../components/common/Loader";
import { getManagerProjects } from "../../../services/managerService";

import "../../../styles/common.css";
import "./Projects.css";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getManagerProjects();
        setProjects(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Projects API Error:", err);
        setError(err.response?.data?.message || "Unable to load projects.");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) =>
    project.projectName?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="manager-projects">
      {/* PAGE HEADING */}
      <div className="tf-page-header projects-page-heading">
        <div>
          <h2>Projects</h2>
          <p>View and track your organization's projects.</p>
        </div>

        <div className="projects-count">
          <FolderOpen size={19} strokeWidth={2} />
          <span>{projects.length} Projects</span>
        </div>
      </div>

      {/* SEARCH TOOLBAR */}
      <div className="projects-toolbar">
        <div className="projects-search">
          <Search size={18} strokeWidth={2} />

          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* PROJECTS CONTENT */}
      {loading ? (
        <Loader message="Loading projects..." />
      ) : error ? (
        <div className="tf-message projects-error">{error}</div>
      ) : (
        <div className="tf-table-wrapper">
          <table className="tf-table">
            <thead>
              <tr>
                <th>Project ID</th>
                <th>Project Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Start Date</th>
                <th>End Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredProjects.length > 0 ? (
                filteredProjects.map((project) => (
                  <tr key={project.id}>
                    <td data-label="Project ID">#{project.id}</td>

                    <td data-label="Project Name">{project.projectName}</td>

                    <td data-label="Description">
                      {project.description || "—"}
                    </td>

                    <td data-label="Status">
                      <span
                        className={`project-status ${project.status?.toLowerCase()}`}
                      >
                        {project.status?.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td data-label="Start Date">{project.startDate || "—"}</td>

                    <td data-label="End Date">{project.endDate || "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="projects-empty">
                    {search
                      ? "No projects match your search."
                      : "No projects found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Projects;
