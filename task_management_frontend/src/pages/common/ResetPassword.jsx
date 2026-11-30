import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { resetPassword } from "../../services/authService";
import "./ResetPassword.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Invalid or missing reset token.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await resetPassword({
        token,
        newPassword,
        confirmPassword,
      });

      toast.success(
        typeof response.data === "string"
          ? response.data
          : "Password reset successfully!",
      );

      setSuccess(true);
    } catch (error) {
      const data = error.response?.data;

      toast.error(
        typeof data === "string"
          ? data
          : data?.message || "Unable to reset password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-container">
      <div className="reset-card">
        <h1>Task Flow</h1>

        <h2>Reset Password</h2>

        <p>Create a new password for your account.</p>

        {!success ? (
          <>
            {!token && (
              <div className="reset-error">
                Invalid or missing reset link. Please request a new link.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* New Password */}
              <div className="reset-input-group">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength="8"
                  required
                />

                <button
                  type="button"
                  className="reset-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {/* Confirm Password */}
              <div className="reset-input-group">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="reset-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>

              <span className="reset-password-hint">
                Password must contain at least 8 characters.
              </span>

              <button
                type="submit"
                className="reset-submit"
                disabled={loading || !token}
              >
                {loading ? "Updating..." : "Reset Password"}
              </button>
            </form>

            <Link to="/" className="reset-login-link">
              ← Back to Login
            </Link>
          </>
        ) : (
          <div className="reset-success-section">
            <div className="reset-success-icon">✓</div>

            <h3>Password Updated!</h3>

            <p className="reset-success">
              Your password has been updated successfully. You can now log in
              using your new password.
            </p>

            <Link to="/" className="reset-login-button">
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResetPassword;
