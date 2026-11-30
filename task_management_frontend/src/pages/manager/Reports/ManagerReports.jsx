import { useEffect, useMemo, useState } from "react";
import {
  FaSearch,
  FaFileAlt,
  FaUsers,
  FaChartLine,
  FaTasks,
  FaFilter,
  FaSyncAlt,
} from "react-icons/fa";

import { toast } from "react-toastify";
import Loader from "../../../components/common/Loader";
import { getManagerReports } from "../../../services/managerService";

import "./ManagerReports.css";

function Reports() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [progressFilter, setProgressFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // FETCH REPORTS
  // ========================================

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getManagerReports();
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Manager Reports Error:", err);

      setError(
        err.response?.data?.message || "Unable to load progress reports.",
      );

      toast.error("Unable to load progress reports.");
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    fetchReports();
  }, []);

  // ========================================
  // SUMMARY CALCULATIONS
  // ========================================

  const totalReports = reports.length;

  const averageProgress =
    totalReports > 0
      ? Math.round(
          reports.reduce(
            (total, report) => total + (report.progressPercentage || 0),
            0,
          ) / totalReports,
        )
      : 0;

  const totalEmployees = new Set(reports.map((report) => report.employeeId))
    .size;

  const totalTasks = new Set(reports.map((report) => report.taskId)).size;

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        report.employeeName?.toLowerCase().includes(searchValue) ||
        report.taskTitle?.toLowerCase().includes(searchValue) ||
        report.description?.toLowerCase().includes(searchValue);

      const progress = report.progressPercentage || 0;

      const matchesProgress =
        progressFilter === "ALL" ||
        (progressFilter === "LOW" && progress < 40) ||
        (progressFilter === "MEDIUM" && progress >= 40 && progress < 70) ||
        (progressFilter === "HIGH" && progress >= 70);

      return matchesSearch && matchesProgress;
    });
  }, [reports, search, progressFilter]);

  // ========================================
  // FORMAT SUBMISSION DATE
  // ========================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ========================================
  // PROGRESS COLOR CLASS
  // ========================================

  const getProgressClass = (percentage) => {
    if (percentage >= 70) return "high";
    if (percentage >= 40) return "medium";
    return "low";
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="manager-reports">
      {/* PAGE HEADING */}

      <div className="reports-page-heading">
        <div>
          <h2>Team Reports</h2>
          <p>Monitor employee progress and track team productivity.</p>
        </div>

        <button
          className="reports-refresh-btn"
          onClick={fetchReports}
          disabled={loading}
        >
          <FaSyncAlt />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="reports-summary-grid">
        <div className="reports-summary-card">
          <div className="reports-summary-icon purple">
            <FaFileAlt />
          </div>

          <div>
            <p>Total Reports</p>
            <h3>{totalReports}</h3>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-summary-icon blue">
            <FaChartLine />
          </div>

          <div>
            <p>Average Progress</p>
            <h3>{averageProgress}%</h3>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-summary-icon green">
            <FaUsers />
          </div>

          <div>
            <p>Reporting Employees</p>
            <h3>{totalEmployees}</h3>
          </div>
        </div>

        <div className="reports-summary-card">
          <div className="reports-summary-icon orange">
            <FaTasks />
          </div>

          <div>
            <p>Reported Tasks</p>
            <h3>{totalTasks}</h3>
          </div>
        </div>
      </div>

      {/* REPORTS TOOLBAR */}

      <div className="reports-toolbar">
        <div className="reports-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search employee, task or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="reports-filter">
          <FaFilter />

          <select
            value={progressFilter}
            onChange={(e) => setProgressFilter(e.target.value)}
          >
            <option value="ALL">All Progress</option>
            <option value="LOW">Below 40%</option>
            <option value="MEDIUM">40% - 69%</option>
            <option value="HIGH">70% and above</option>
          </select>
        </div>
      </div>

      {/* REPORTS TABLE CARD */}

      <div className="reports-table-card">
        {/* TABLE HEADING */}

        <div className="reports-table-heading">
          <div>
            <h3>Employee Progress Reports</h3>
            <p>Latest updates submitted by your department employees.</p>
          </div>

          <span className="reports-result-count">
            {filteredReports.length} Reports
          </span>
        </div>

        {/* LOADING STATE */}

        {loading ? (
          <Loader message="Loading team reports..." />
        ) : error && reports.length === 0 ? (
          /* ERROR STATE */

          <div className="reports-error">{error}</div>
        ) : (
          /* REPORTS TABLE */

          <div className="reports-table-container">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Task</th>
                  <th>Progress</th>
                  <th>Report Description</th>
                  <th>Submitted At</th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.length > 0 ? (
                  filteredReports.map((report) => (
                    <tr key={report.id}>
                      {/* EMPLOYEE */}

                      <td data-label="Employee">
                        <div className="report-employee">
                          <div className="report-avatar">
                            {report.employeeName?.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{report.employeeName}</strong>
                            <small>ID: #{report.employeeId}</small>
                          </div>
                        </div>
                      </td>

                      {/* TASK */}

                      <td data-label="Task">
                        <div className="report-task">
                          <strong>{report.taskTitle}</strong>
                          <small>Task #{report.taskId}</small>
                        </div>
                      </td>

                      {/* PROGRESS */}

                      <td data-label="Progress">
                        <div className="report-progress">
                          <div className="report-progress-info">
                            <strong>{report.progressPercentage}%</strong>
                          </div>

                          <div className="report-progress-track">
                            <div
                              className={`report-progress-fill ${getProgressClass(
                                report.progressPercentage,
                              )}`}
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(0, report.progressPercentage || 0),
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* DESCRIPTION */}

                      <td data-label="Description">
                        <div className="report-description">
                          {report.description}
                        </div>
                      </td>

                      {/* SUBMISSION DATE */}

                      <td data-label="Submitted At">
                        <div className="report-date">
                          {formatDate(report.submittedAt)}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="reports-empty">
                      No progress reports found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
