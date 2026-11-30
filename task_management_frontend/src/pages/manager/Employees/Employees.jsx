import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";

import { getManagerEmployees } from "../../../services/managerService";
import Loader from "../../../components/common/Loader";

import "../../../styles/common.css";
import "./Employees.css";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getManagerEmployees();
        setEmployees(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Employees API Error:", err);
        setError(err.response?.data?.message || "Unable to load employees.");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  const filteredEmployees = employees.filter(
    (employee) =>
      employee.username?.toLowerCase().includes(search.toLowerCase()) ||
      employee.email?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="manager-employees">
      {/* PAGE HEADING */}
      <div className="tf-page-header employees-page-heading">
        <div>
          <h2>Employees</h2>
          <p>View employees in your department.</p>
        </div>

        <div className="employees-count">
          <Users size={19} strokeWidth={2} />
          <span>{employees.length} Employees</span>
        </div>
      </div>

      {/* SEARCH TOOLBAR */}
      <div className="employees-toolbar">
        <div className="employees-search">
          <Search size={18} strokeWidth={2} />

          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* EMPLOYEE CONTENT */}
      {loading ? (
        <Loader message="Loading employees..." />
      ) : error ? (
        <div className="tf-message employees-error">{error}</div>
      ) : (
        <div className="tf-table-wrapper">
          <table className="tf-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Employee Name</th>
                <th>Email Address</th>
                <th>Department</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td data-label="Employee ID">#{employee.id}</td>
                    <td data-label="Employee Name">{employee.username}</td>
                    <td data-label="Email Address">{employee.email}</td>
                    <td data-label="Department">
                      {employee.departmentName || "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="employees-empty">
                    {search
                      ? "No employees match your search."
                      : "No employees found in your department."}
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

export default Employees;
