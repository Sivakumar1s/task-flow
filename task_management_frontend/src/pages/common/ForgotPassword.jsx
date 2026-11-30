import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../services/authService";
import { toast } from "react-toastify";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.warning("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await forgotPassword(email.trim());

      toast.success(
        typeof response.data === "string"
          ? response.data
          : "Password reset link sent to your email!",
      );
    } catch (error) {
      const data = error.response?.data;

      toast.error(
        typeof data === "string"
          ? data
          : data?.message || "Unable to send reset link. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <h1>Task Flow</h1>

        <h2>Forgot Password?</h2>

        <p>
          Enter your registered email address. We will send you a password reset
          link to reset your password.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <Link to="/login">← Back to Login</Link>
      </div>
    </div>
  );
}

export default ForgotPassword;
