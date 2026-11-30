import { useEffect, useState } from "react";

import { getAllReports } from "../../../services/reportService";
import Loader from "../../../components/common/Loader";

import "../../../styles/common.css";
import "./AdminReports.css";

function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [progressFilter, setProgressFilter] = useState("ALL");

  // Load all reports
  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllReports();

      setReports(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to load progress reports",
      );
    } finally {
      setLoading(false);
    }
  };

  // Format submitted date
  const formatDate = (dateTime) => {
    if (!dateTime) return "N/A";

    return new Date(dateTime).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Filter reports
  const filteredReports = reports.filter((report) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (report.employeeName || "").toLowerCase().includes(search) ||
      (report.taskTitle || "").toLowerCase().includes(search) ||
      (report.description || "").toLowerCase().includes(search);

    const percentage = report.progressPercentage ?? 0;

    let matchesProgress = true;

    if (progressFilter === "LOW") {
      matchesProgress = percentage <= 25;
    } else if (progressFilter === "MEDIUM") {
      matchesProgress = percentage > 25 && percentage <= 50;
    } else if (progressFilter === "HIGH") {
      matchesProgress = percentage > 50 && percentage < 100;
    } else if (progressFilter === "COMPLETED") {
      matchesProgress = percentage === 100;
    }

    return matchesSearch && matchesProgress;
  });

  return (
    <div className="reports-page">
      {/* Header */}
      <div className="reports-header">
        <div>
          <h2>Progress Reports</h2>
          <p>Monitor employee task progress and updates</p>
        </div>

        <div className="reports-count">
          Total Reports: <strong>{reports.length}</strong>
        </div>
      </div>

      {/* Reports Content */}
      <div className="reports-content tf-card">
        <div className="reports-toolbar tf-table-toolbar">
          <div className="reports-search">
            <input
              type="text"
              placeholder="Search employee, task or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="reports-filter"
            value={progressFilter}
            onChange={(e) => setProgressFilter(e.target.value)}
          >
            <option value="ALL">All Progress</option>
            <option value="LOW">0 - 25%</option>
            <option value="MEDIUM">26 - 50%</option>
            <option value="HIGH">51 - 99%</option>
            <option value="COMPLETED">100% Completed</option>
          </select>
        </div>

        {/* Loading, Error and Reports */}
        {loading ? (
          <Loader message="Loading progress reports..." />
        ) : error ? (
          <div className="tf-message">
            <p>{error}</p>

            <button
              type="button"
              className="tf-primary-btn"
              onClick={fetchReports}
            >
              Try Again
            </button>
          </div>
        ) : filteredReports.length === 0 ? (
          <p className="reports-message tf-message">
            No progress reports found.
          </p>
        ) : (
          <div className="reports-table-wrapper tf-table-wrapper">
            <table className="reports-table tf-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Employee</th>
                  <th>Task</th>
                  <th>Progress</th>
                  <th>Description</th>
                  <th>Submitted At</th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.map((report) => {
                  const percentage = Math.min(
                    100,
                    Math.max(0, report.progressPercentage ?? 0),
                  );

                  return (
                    <tr key={report.id}>
                      <td>#{report.id}</td>

                      <td>
                        <strong>{report.employeeName}</strong>
                        <small>ID: {report.employeeId}</small>
                      </td>

                      <td>
                        <strong>{report.taskTitle}</strong>
                        <small>Task ID: {report.taskId}</small>
                      </td>

                      <td>
                        <div className="report-progress">
                          <div className="report-progress-info">
                            <strong>{percentage}%</strong>
                          </div>

                          <div className="report-progress-track">
                            <div
                              className="report-progress-fill"
                              style={{
                                width: `${percentage}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="report-description">
                          {report.description}
                        </div>
                      </td>

                      <td>{formatDate(report.submittedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
