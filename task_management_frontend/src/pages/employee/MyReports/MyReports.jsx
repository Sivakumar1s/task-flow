import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  getMyTasks,
  submitProgressReport,
} from "../../../services/employeeService";

import "../../../styles/common.css";
import "./MyReports.css";

function MyReports() {
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);

  const [taskId, setTaskId] = useState("");
  const [description, setDescription] = useState("");
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setTasksLoading(true);

      const data = await getMyTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Employee Tasks API Error:", error);
      toast.error(error.response?.data?.message || "Unable to load your tasks");
    } finally {
      setTasksLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!taskId) {
      toast.error("Please select a task");
      return;
    }

    if (!description.trim()) {
      toast.error("Please enter a progress description");
      return;
    }

    try {
      setLoading(true);

      await submitProgressReport(Number(taskId), {
        description: description.trim(),
        progressPercentage: Number(progressPercentage),
      });

      toast.success("Progress report submitted successfully!");

      setTaskId("");
      setDescription("");
      setProgressPercentage(0);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit progress report",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="my-reports-page">
      {/* PAGE HEADING */}

      <div className="tf-page-header my-reports-heading">
        <div>
          <h2>Submit Progress Report</h2>
          <p>Share your latest work progress with your manager.</p>
        </div>
      </div>

      {/* REPORT FORM */}

      <div className="tf-card report-form-card">
        <form onSubmit={handleSubmit}>
          <div className="report-form-group">
            <label htmlFor="report-task">Select Task</label>

            <select
              id="report-task"
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              disabled={tasksLoading || tasks.length === 0 || loading}
              required
            >
              <option value="">
                {tasksLoading
                  ? "Loading tasks..."
                  : tasks.length === 0
                    ? "No tasks available"
                    : "Choose a task"}
              </option>

              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
          </div>

          <div className="report-form-group">
            <label htmlFor="report-description">Progress Description</label>

            <textarea
              id="report-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you have completed..."
              maxLength={2000}
              rows={5}
              required
              disabled={loading}
            />

            <small>{description.length}/2000 characters</small>
          </div>

          <div className="report-form-group">
            <label>Progress Percentage: {progressPercentage}%</label>

            <input
              type="range"
              min="0"
              max="100"
              value={progressPercentage}
              onChange={(e) => setProgressPercentage(e.target.value)}
              disabled={loading}
            />

            <div className="progress-range-labels">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <button
            type="submit"
            className="tf-primary-btn report-submit-btn"
            disabled={loading || tasksLoading || tasks.length === 0}
          >
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default MyReports;
