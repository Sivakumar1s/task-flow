import { useEffect, useState } from "react";
import {
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../../../services/departmentService";
import "../../../styles/common.css";
import { toast } from "react-toastify";
import Loader from "../../../components/common/Loader";
import "./Departments.css";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState({
    departmentName: "",
    description: "",
  });

  // Fetch all departments
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllDepartments();
      setDepartments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching departments:", error);
      setError(error.response?.data?.message || "Failed to load departments.");
      toast.error(
        error.response?.data?.message || "Failed to load departments",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open add form
  const handleAdd = () => {
    setEditId(null);

    setFormData({
      departmentName: "",
      description: "",
    });

    setShowForm(true);
  };

  // Open edit form
  const handleEdit = (department) => {
    setEditId(department.id);

    setFormData({
      departmentName: department.departmentName,
      description: department.description || "",
    });

    setShowForm(true);
  };

  // Create or update department
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.departmentName.trim()) {
      toast.error("Department name is required");
      return;
    }

    try {
      setSaving(true);

      if (editId) {
        await updateDepartment(editId, formData);
        toast.success("Department updated successfully");
      } else {
        await createDepartment(formData);
        toast.success("Department created successfully");
      }

      setShowForm(false);
      setEditId(null);

      setFormData({
        departmentName: "",
        description: "",
      });

      await fetchDepartments();
    } catch (error) {
      console.error("Error saving department:", error);
      toast.error(error.response?.data?.message || "Failed to save department");
    } finally {
      setSaving(false);
    }
  };

  // Delete department
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this department?",
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);

      await deleteDepartment(id);

      toast.success("Department deleted successfully");
      await fetchDepartments();
    } catch (error) {
      console.error("Error deleting department:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete department",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="departments-page">
      <div className="departments-header">
        <div>
          <h2>Manage Departments</h2>
          <p>Create and manage your organization's departments.</p>
        </div>

        <button
          type="button"
          className="add-department-btn"
          onClick={handleAdd}
        >
          + Add Department
        </button>
      </div>

      <div className="departments-content tf-card">
        <div className="departments-table-header tf-table-toolbar">
          <h3>All Departments</h3>
          <span>{departments.length} Departments</span>
        </div>

        {loading ? (
          <Loader message="Loading departments..." />
        ) : error ? (
          <div className="tf-message">
            <p>{error}</p>
            <button
              type="button"
              className="tf-primary-btn"
              onClick={fetchDepartments}
            >
              Try Again
            </button>
          </div>
        ) : departments.length === 0 ? (
          <div className="department-message tf-message">
            <h3>No departments found</h3>
            <p>Add your first department to get started.</p>
          </div>
        ) : (
          <div className="departments-table-wrapper tf-table-wrapper">
            <table className="departments-table tf-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Department Name</th>
                  <th>Description</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {departments.map((department) => (
                  <tr key={department.id}>
                    <td>{department.id}</td>

                    <td className="department-name">
                      {department.departmentName}
                    </td>

                    <td>{department.description || "—"}</td>

                    <td>
                      {department.createdAt
                        ? new Date(department.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <div className="department-actions tf-actions">
                        <button
                          type="button"
                          className="edit-btn tf-edit-btn"
                          onClick={() => handleEdit(department)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-btn tf-delete-btn"
                          onClick={() => handleDelete(department.id)}
                          disabled={deletingId === department.id}
                        >
                          {deletingId === department.id
                            ? "Deleting..."
                            : "Delete"}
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

      {/* Add / Edit Department Form */}
      {showForm && (
        <div className="department-modal-overlay">
          <div className="department-modal">
            <div className="department-modal-header">
              <h3>{editId ? "Edit Department" : "Add Department"}</h3>

              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="department-form-group">
                <label htmlFor="departmentName">Department Name</label>

                <input
                  id="departmentName"
                  type="text"
                  name="departmentName"
                  value={formData.departmentName}
                  onChange={handleChange}
                  placeholder="Enter department name"
                  maxLength="100"
                  required
                  disabled={saving}
                />
              </div>

              <div className="department-form-group">
                <label htmlFor="departmentDescription">Description</label>

                <textarea
                  id="departmentDescription"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter department description"
                  maxLength="500"
                  rows="4"
                  disabled={saving}
                />
              </div>

              <div className="department-form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button type="submit" className="save-btn" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editId
                      ? "Update Department"
                      : "Create Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Departments;
