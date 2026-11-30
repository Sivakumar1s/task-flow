import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { login } from "../services/authService";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.warning("Please enter email and password.");
      return;
    }
    setLoading(true);

    try {
      const response = await login(email, password);

      const { token, tokenType, user } = response.data;

      // Store authentication details
      localStorage.setItem("token", token);
      localStorage.setItem("tokenType", tokenType);
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Login successful!");

      // Role-based navigation
      switch (user.role) {
        case "ADMIN":
          navigate("/admin/dashboard");
          break;

        case "MANAGER":
          navigate("/manager/dashboard");
          break;

        case "EMPLOYEE":
          navigate("/employee/dashboard");
          break;

        default:
          toast.error("Invalid user role.");
          localStorage.removeItem("token");
          localStorage.removeItem("tokenType");
          localStorage.removeItem("user");
      }
    } catch (error) {
      const data = error.response?.data;

      toast.error(
        typeof data === "string"
          ? data
          : data?.message || "Invalid email or password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h2>Task Flow</h2>
          <p>Manage your work. Achieve your goals.</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label">Email Address</label>

            <input
              type="email"
              className="form-control"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Password</label>

            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 login-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="forgot-password-link">
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>

        <div className="login-footer">
          <p>© 2026 Task Flow. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
