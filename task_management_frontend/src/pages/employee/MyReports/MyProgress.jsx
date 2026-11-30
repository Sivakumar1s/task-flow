import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getMyReports } from "../../../services/employeeService";
import "../../../styles/common.css";
import "./MyProgress.css";
import Loader from "../../../components/common/Loader";

function MyProgress() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const data = await getMyReports();
      setReports(data);
    } catch (error) {
      toast.error("Unable to load your progress reports");
    } finally {
      setLoading(false);
    }
  };

  const latestProgress = reports.length > 0 ? reports[0].progressPercentage : 0;

  const averageProgress =
    reports.length > 0
      ? Math.round(
          reports.reduce(
            (total, report) => total + report.progressPercentage,
            0,
          ) / reports.length,
        )
      : 0;

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

 if (loading) {
  return <Loader message="Loading your progress..." />;
}

  return (
    <div className="my-progress-page">
      <div className="tf-page-header">
        <div>
          <h2>My Progress</h2>
          <p>Track your work updates and submitted progress reports.</p>
        </div>
      </div>

      {/* Progress Statistics */}
      <div className="progress-stats">
        <div className="tf-card progress-stat-card">
          <span>Total Reports</span>
          <h2>{reports.length}</h2>
        </div>

        <div className="tf-card progress-stat-card">
          <span>Latest Progress</span>
          <h2>{latestProgress}%</h2>
        </div>

        <div className="tf-card progress-stat-card">
          <span>Average Reported Progress</span>
          <h2>{averageProgress}%</h2>
        </div>
      </div>

      {/* Progress History */}
      <div className="tf-card progress-history-card">
        <div className="progress-history-heading">
          <h3>Progress History</h3>
          <span>{reports.length} Reports</span>
        </div>

        {reports.length === 0 ? (
          <div className="tf-message progress-empty">
            <h3>No Progress Reports Yet</h3>
            <p>Submit your first progress report to see it here.</p>
          </div>
        ) : (
          <div className="progress-report-list">
            {reports.map((report) => (
              <div className="progress-report-item" key={report.id}>
                <div className="progress-report-top">
                  <div>
                    <h4>{report.taskTitle}</h4>
                    <span>{formatDate(report.submittedAt)}</span>
                  </div>

                  <strong>{report.progressPercentage}%</strong>
                </div>

                <div
                  className="progress-bar"
                  role="progressbar"
                  aria-valuenow={report.progressPercentage}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label={`${report.taskTitle} progress`}
                >
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${report.progressPercentage}%`,
                    }}
                  />
                </div>

                <p>{report.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyProgress;
