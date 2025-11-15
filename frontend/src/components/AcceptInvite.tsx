import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box } from "@mui/material";
import { useTheme } from "../context/ThemeContext";
import AcceptInviteModal from "./AcceptInviteModal";

const AcceptInvite: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { darkMode } = useTheme();

  const inviteCode = searchParams.get("code") || "";
  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";

  const handleClose = () => {
    navigate("/login");
  };

  const handleSuccess = () => {
    // After accepting an invite, send the user to login so they can sign in.
    navigate("/login");
  };

  if (!inviteCode) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100dvh",
          bgcolor: bgColor,
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <h1 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>
            Invalid Invitation Link
          </h1>
          <p style={{ fontSize: "14px", marginBottom: "20px", color: "#a8b0bd" }}>
            Please check your invitation code and try again.
          </p>
          <button
            onClick={() => navigate("/login")}
            style={{
              padding: "10px 20px",
              backgroundColor: "#2f7dff",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            Go to Login
          </button>
        </Box>
      </Box>
    );
  }

  return (
    <AcceptInviteModal
      inviteCode={inviteCode}
      onClose={handleClose}
      onSuccess={handleSuccess}
    />
  );
};

export default AcceptInvite;
