import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Box } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const { darkMode } = useTheme();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#d9dce3";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!email) {
      setError("Please enter your email address");
      return;
    }

    setIsLoading(true);
    try {
      const result = await resetPassword(email);
      if (result && result.success) {
        // Always show a neutral, non-disclosing message to the user.
        setSuccess(true);
        setEmail("");
      } else {
        setError(result?.error || 'Failed to process request. Please try again.');
      }
    } catch (err) {
      setError("Failed to process request. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100dvh",
        bgcolor: bgColor,
        color: textColor,
        padding: "20px",
      }}
    >
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: "20px",
          padding: "40px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: darkMode ? "0 10px 40px rgba(0,0,0,0.3)" : "0 10px 40px rgba(0,0,0,0.1)",
        }}
      >
        {/* Logo and Title */}
        <Box sx={{ marginBottom: "32px", textAlign: "center" }}>
          <Box
            sx={{
              width: 180,
              height: 120,
              margin: "0 auto 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Fa8730c0eca614f559671b0f7b5249ce8%2F12403c1a7f8045688f467244c88b0c30?format=webp&width=800"
              alt="HJM Logo"
              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
          </Box>
          <h1 style={{ margin: "0 0 8px 0", fontSize: "24px", fontWeight: 600 }}>
            Reset Password
          </h1>
          <p style={{ margin: 0, fontSize: "14px", color: mutedColor }}>
            Enter your email to receive reset instructions
          </p>
        </Box>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Error Message */}
          {error && (
            <Box
              sx={{
                padding: "12px 16px",
                backgroundColor: "rgba(255, 77, 79, 0.1)",
                border: "1px solid #ff4d4f",
                borderRadius: "8px",
                color: "#ff4d4f",
                fontSize: "14px",
              }}
            >
              {error}
            </Box>
          )}

          {/* Success Message (neutral) */}
          {success && (
            <Box
              sx={{
                padding: "12px 16px",
                backgroundColor: "rgba(57, 217, 138, 0.1)",
                border: "1px solid #39d98a",
                borderRadius: "8px",
                color: "#39d98a",
                fontSize: "14px",
              }}
            >
              If an account exists for the provided email address, a password reset link has been sent.
            </Box>
          )}

          {/* No developer reset link displayed in UI - links are sent via email or logged to server console only. */}

          {/* Email Input */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: 500,
                marginBottom: "8px",
                color: textColor,
              }}
            >
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                width: "100%",
                padding: "12px 16px",
                fontSize: "16px",
                backgroundColor: darkMode ? "#1d222b" : "#f5f6f8",
                border: `1px solid ${borderColor}`,
                borderRadius: "10px",
                color: textColor,
                fontFamily: "inherit",
                boxSizing: "border-box",
                outline: "none",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#2f7dff";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor;
              }}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || success}
            style={{
              padding: "14px 16px",
              fontSize: "16px",
              fontWeight: 600,
              backgroundColor: isLoading || success ? "#6fa3e8" : "#2f7dff",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              cursor: isLoading || success ? "not-allowed" : "pointer",
              transition: "background-color 0.2s",
              marginTop: "8px",
            }}
            onMouseEnter={(e) => {
              if (!isLoading && !success) {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#2563d4";
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading && !success) {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#2f7dff";
              }
            }}
          >
            {isLoading ? "Sending..." : success ? "Instructions Sent" : "Send Reset Link"}
          </button>
        </form>

        {/* Back to Login Link */}
        <div style={{ marginTop: "24px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: "14px", color: mutedColor }}>
            <Link
              to="/login"
              style={{
                color: "#2f7dff",
                textDecoration: "none",
                fontWeight: 600,
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.opacity = "0.8";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.opacity = "1";
              }}
            >
              ← Back to Login
            </Link>
          </p>
        </div>
      </Box>
    </Box>
  );
};

export default ForgotPassword;
