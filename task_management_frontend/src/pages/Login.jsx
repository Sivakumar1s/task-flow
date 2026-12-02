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

      localStorage.setItem("token", token);
      localStorage.setItem("tokenType", tokenType);
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Login successful!");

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
        {/* Left Branding Section */}
        <div className="login-brand-panel">
          <div className="brand-logo">
            <div className="brand-logo-icon">✓</div>
            <div>
              <h1>Task Flow</h1>
              <p>Plan. Assign. Track. Achieve.</p>
            </div>
          </div>

          <div className="brand-content">
            <h2>
              Work Smarter,
              <span> Achieve More.</span>
            </h2>

            <p>
              A powerful task management system designed for efficient team
              collaboration.
            </p>
          </div>

          <div className="task-illustration">
            <div className="illustration-clock">◷</div>

            <div className="illustration-board">
              <div className="board-heading">Team Tasks</div>

              <div className="board-task">
                <span>✓</span>
                <div className="task-line long"></div>
              </div>

              <div className="board-task">
                <span>✓</span>
                <div className="task-line medium"></div>
              </div>

              <div className="board-task">
                <span>✓</span>
                <div className="task-line short"></div>
              </div>
            </div>

            <div className="illustration-decoration decoration-one"></div>
            <div className="illustration-decoration decoration-two"></div>
          </div>

          <div className="brand-footer">
            <span>Organize your work.</span>
            <span>Empower your team.</span>
          </div>
        </div>

        {/* Right Login Section */}
        <div className="login-form-panel">
          <div className="login-form-content">
            <div className="login-icon">✓</div>

            <h2>Welcome Back!</h2>
            <p className="login-subtitle">Sign in to your Task Flow account</p>

            <form onSubmit={handleLogin}>
              <div className="login-input-group">
                <label htmlFor="email">Email Address</label>

                <div className="login-input-wrapper">
                  <span className="input-icon">✉</span>

                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label htmlFor="password">Password</label>

                <div className="login-input-wrapper">
                  <span className="input-icon">♙</span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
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

              <div className="login-options">
                <span className="login-security-note">Secure login</span>

                <Link to="/forgot-password">Forgot Password?</Link>
              </div>

              <button
                type="submit"
                className="login-submit-button"
                disabled={loading}
              >
                {loading ? "Logging in..." : "Login →"}
              </button>
            </form>

            <div className="login-bottom-text">
              <p>Secure access to your team's workspace</p>
            </div>
          </div>

          <div className="login-copyright">
            © 2026 Task Flow. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
