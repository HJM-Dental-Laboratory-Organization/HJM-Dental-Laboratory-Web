import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Box } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Login.css";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { darkMode } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#d9dce3";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";

  const slideImages = [
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2F689e629700e64f1bb4fa3d480b77d5f2?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ff3e4ec80ea4741c88f68ceaa9aa77062?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ffb9f01de2d1e4ff3abfa9039392f7ea9?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2F6d2ed3d9f1b7402aa5d2e5a3165a8b0e?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2F2698f6577f5e47599ef8d7c7d5d3eaee?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2F4c8c9fad87be4f4392191ed9b6d5f8c0?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ff63440e2422f4fdd87a51952641bf53a?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2F282c062180e64677899380081d86d6a1?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F9b9861179a294a6097a6240ad3cb39af%2Ffdb1991236eb4c078cb54f12d3f03684?format=webp&width=800",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!email || !password) {
        setError("Please fill in all fields");
        return;
      }
      const result = await login(email, password);
      if (result && (result as any).success) {
        navigate('/');
      } else {
        setError((result as any).error || 'Login failed. Please try again.');
      }
    } catch (err) {
      setError("Login failed. Please try again.");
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
        position: "relative",
        overflow: "hidden",
      }}
      className={`login-page ${darkMode ? "login-page--dark" : "login-page--light"}`}
    >
      {/* Slideshow Background */}
      <div className="slideshow-container">
        {slideImages.map((image, index) => (
          <div
            key={index}
            className="slideshow-slide"
            style={{
              backgroundImage: `url(${image})`,
              animationDelay: `${index * 6}s`,
            }}
          />
        ))}
      </div>

      {/* Blue Overlay */}
      <div
        className={`slideshow-overlay ${
          darkMode ? "slideshow-overlay--dark" : "slideshow-overlay--light"
        }`}
      />

      {/* Vignette Effect */}
      <div className="slideshow-vignette" />

      {/* Login Card */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: "20px",
          padding: "50px",
          width: "100%",
          maxWidth: "480px",
          boxShadow: darkMode
            ? "0 10px 40px rgba(0,0,0,0.3)"
            : "0 10px 40px rgba(0,0,0,0.1)",
          position: "relative",
          zIndex: 10,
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
          <h1 style={{ margin: 0, fontSize: "24px", fontWeight: 600 }}>
            Dental Laboratory Management System
          </h1>
        </Box>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          aria-label="Admin login form"
        >
          {/* Error Message */}
          {error && (
            <Box
              id="form-error"
              role="alert"
              aria-live="polite"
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

          {/* Email Input */}
          <div>
            <label
              htmlFor="email-input"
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
              id="email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              aria-required="true"
              aria-describedby={error ? "form-error" : undefined}
              aria-invalid={error ? "true" : "false"}
              style={{
                width: "100%",
                padding: "12px 16px",
                fontSize: "16px",
                backgroundColor: darkMode ? "#252d38" : "#f9fafb",
                border: `1.5px solid ${borderColor}`,
                borderRadius: "10px",
                color: textColor,
                fontFamily: "inherit",
                boxSizing: "border-box",
                outline: "none",
                transition: "border-color 0.2s, background-color 0.2s",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#2f7dff";
                e.currentTarget.style.backgroundColor = darkMode ? "#2d3543" : "#ffffff";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor;
                e.currentTarget.style.backgroundColor = darkMode ? "#252d38" : "#f9fafb";
              }}
            />
          </div>

          {/* Password Input */}
          <div>
            <label
              htmlFor="password-input"
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: 500,
                marginBottom: "8px",
                color: textColor,
              }}
            >
              Password
            </label>
            <input
              id="password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              aria-required="true"
              aria-describedby={error ? "form-error" : undefined}
              aria-invalid={error ? "true" : "false"}
              style={{
                width: "100%",
                padding: "12px 16px",
                fontSize: "16px",
                backgroundColor: darkMode ? "#252d38" : "#f9fafb",
                border: `1.5px solid ${borderColor}`,
                borderRadius: "10px",
                color: textColor,
                fontFamily: "inherit",
                boxSizing: "border-box",
                outline: "none",
                transition: "border-color 0.2s, background-color 0.2s",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#2f7dff";
                e.currentTarget.style.backgroundColor = darkMode ? "#2d3543" : "#ffffff";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor;
                e.currentTarget.style.backgroundColor = darkMode ? "#252d38" : "#f9fafb";
              }}
            />
          </div>

          {/* Forgot Password Link */}
          <div style={{ textAlign: "right", marginBottom: "8px" }}>
            <Link
              to="/forgot-password"
              aria-label="Forgot your password?"
              style={{
                fontSize: "14px",
                color: "#2f7dff",
                textDecoration: "none",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.opacity = "0.8";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.opacity = "1";
              }}
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
            aria-label={isLoading ? "Signing in, please wait" : "Sign in to your account"}
            style={{
              padding: "14px 16px",
              fontSize: "16px",
              fontWeight: 600,
              backgroundColor: isLoading ? "#6fa3e8" : "#2f7dff",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              cursor: isLoading ? "not-allowed" : "pointer",
              transition: "background-color 0.2s, transform 0.1s",
              marginTop: "16px",
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                const btn = e.currentTarget as HTMLButtonElement;
                btn.style.backgroundColor = "#2563d4";
                btn.style.transform = "translateY(-2px)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                const btn = e.currentTarget as HTMLButtonElement;
                btn.style.backgroundColor = "#2f7dff";
                btn.style.transform = "translateY(0)";
              }
            }}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Admin Disclaimer */}
        <div
          style={{
            marginTop: "28px",
            paddingTop: "16px",
            borderTop: `1px solid ${borderColor}`,
            textAlign: "center",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "12px",
              color: mutedColor,
              lineHeight: "1.4",
            }}
          >
            Admin access only.<br />
            Contact your administrator for credentials.
          </p>
          <div style={{ marginTop: 12 }}>
            <Link
              to="/register"
              style={{
                color: "#2f7dff",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: "13px",
              }}
            >
              Create an account
            </Link>
          </div>
        </div>
      </Box>
    </Box>
  );
};

export default Login;
