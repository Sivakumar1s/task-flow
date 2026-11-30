import { useEffect, useState } from "react";

import {
  getAllUsers,
  createManager,
  createEmployee,
  updateUser,
  deleteUser,
} from "../../../services/userService";

import { getAllDepartments } from "../../../services/departmentService";
import { toast } from "react-toastify";

import "../../../styles/common.css";
import Loader from "../../../components/common/Loader";
import "./Users.css";

function Users() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [roleFilter, setRoleFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
    departmentId: "",
  });

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching users:", error);

      const message = error.response?.data?.message || "Failed to load users";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch departments
  const fetchDepartments = async () => {
    try {
      setDepartmentsLoading(true);

      const data = await getAllDepartments();
      setDepartments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching departments:", error);

      toast.error(
        error.response?.data?.message || "Failed to load departments",
      );
    } finally {
      setDepartmentsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open create user form
  const handleAddUser = () => {
    setSelectedUser(null);

    setFormData({
      username: "",
      email: "",
      password: "",
      role: "EMPLOYEE",
      departmentId: "",
    });

    setShowForm(true);
  };

  // Open edit user form
  const handleEditUser = (user) => {
    setSelectedUser(user);

    setFormData({
      username: user.username,
      email: user.email,
      password: "",
      role: user.role,
      departmentId: user.departmentId || "",
    });

    setShowForm(true);
  };

  // Create or update user
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.departmentId) {
      toast.error("Please select a department");
      return;
    }

    const departmentId = Number(formData.departmentId);

    const userData = {
      username: formData.username.trim(),
      email: formData.email.trim(),
      departmentId,
    };

    try {
      setSaving(true);

      if (selectedUser) {
        await updateUser(selectedUser.id, userData);
        toast.success("User updated successfully");
      } else {
        const newUserData = {
          ...userData,
          password: formData.password,
        };

        if (formData.role === "MANAGER") {
          await createManager(newUserData);
          toast.success("Manager created successfully");
        } else {
          await createEmployee(newUserData);
          toast.success("Employee created successfully");
        }
      }

      setShowForm(false);
      setSelectedUser(null);

      await fetchUsers();
    } catch (error) {
      console.error("Error saving user:", error);

      toast.error(error.response?.data?.message || "Failed to save user");
    } finally {
      setSaving(false);
    }
  };

  // Delete user
  const handleDeleteUser = async (userId) => {
    try {
      setDeletingId(userId);

      await deleteUser(userId);

      toast.success("User deleted successfully");

      await fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);

      const message =
        error.response?.data?.message ||
        "Unable to delete user. Please try again.";

      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  // Filter users by role
  const filteredUsers =
    roleFilter === "ALL"
      ? users
      : users.filter((user) => user.role === roleFilter);

  return (
    <div className="users-page">
      {/* PAGE HEADER */}
      <div className="users-header">
        <div>
          <h2>Manage Users</h2>
          <p>View and manage users in your organization.</p>
        </div>

        <button type="button" className="add-user-btn" onClick={handleAddUser}>
          + Add User
        </button>
      </div>

      {/* USERS TABLE CARD */}
      <div className="users-content tf-card">
        {/* TABLE HEADER */}
        <div className="users-table-header tf-table-toolbar">
          <div>
            <h3>All Users</h3>
            <p>{filteredUsers.length} users found</p>
          </div>

          <select
            className="role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="MANAGER">Manager</option>
            <option value="EMPLOYEE">Employee</option>
          </select>
        </div>

        {/* LOADING / ERROR / EMPTY / TABLE */}
        {loading ? (
          <Loader message="Loading users..." />
        ) : error ? (
          <div className="tf-message">
            <p>{error}</p>

            <button
              type="button"
              className="tf-primary-btn"
              onClick={fetchUsers}
            >
              Try Again
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-message tf-message">
            <h3>No users found</h3>
            <p>There are no users for this selection.</p>
          </div>
        ) : (
          <div className="users-table-wrapper tf-table-wrapper">
            <table className="users-table tf-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>

                    <td className="user-name">{user.username}</td>

                    <td>{user.email}</td>

                    <td>
                      <span className={`user-role ${user.role?.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>

                    <td>{user.departmentName || "—"}</td>

                    <td>
                      {user.role === "ADMIN" ? (
                        <span className="no-actions">—</span>
                      ) : (
                        <div className="user-actions tf-actions">
                          <button
                            type="button"
                            className="user-edit-btn tf-edit-btn"
                            onClick={() => handleEditUser(user)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="user-delete-btn tf-delete-btn"
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={deletingId === user.id}
                          >
                            {deletingId === user.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD / EDIT USER MODAL */}
      {showForm && (
        <div className="user-modal-overlay">
          <div className="user-modal">
            <div className="user-modal-header">
              <h3>{selectedUser ? "Edit User" : "Add User"}</h3>

              <button
                type="button"
                className="user-close-btn"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* ROLE SELECTION */}
              {!selectedUser && (
                <div className="user-form-group">
                  <label htmlFor="userRole">User Role</label>

                  <select
                    id="userRole"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={saving}
                  >
                    <option value="EMPLOYEE">Employee</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>
              )}

              {/* USERNAME */}
              <div className="user-form-group">
                <label htmlFor="username">Username</label>

                <input
                  id="username"
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter username"
                  maxLength="100"
                  required
                  disabled={saving}
                />
              </div>

              {/* EMAIL */}
              <div className="user-form-group">
                <label htmlFor="email">Email</label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  maxLength="150"
                  required
                  disabled={saving}
                />
              </div>

              {/* PASSWORD */}
              {!selectedUser && (
                <div className="user-form-group">
                  <label htmlFor="password">Password</label>

                  <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    minLength="8"
                    maxLength="72"
                    required
                    disabled={saving}
                  />
                </div>
              )}

              {/* DEPARTMENT */}
              <div className="user-form-group">
                <label htmlFor="departmentId">Department</label>

                <select
                  id="departmentId"
                  name="departmentId"
                  value={formData.departmentId}
                  onChange={handleChange}
                  required
                  disabled={departmentsLoading || saving}
                >
                  <option value="">
                    {departmentsLoading
                      ? "Loading departments..."
                      : departments.length === 0
                        ? "No departments available"
                        : "Select Department"}
                  </option>

                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.departmentName}
                    </option>
                  ))}
                </select>
              </div>

              {/* FORM BUTTONS */}
              <div className="user-form-actions">
                <button
                  type="button"
                  className="user-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="user-save-btn"
                  disabled={
                    saving || departmentsLoading || departments.length === 0
                  }
                >
                  {saving
                    ? "Saving..."
                    : selectedUser
                      ? "Update User"
                      : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
