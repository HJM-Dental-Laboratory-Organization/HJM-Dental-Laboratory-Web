import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Box } from "@mui/material";
import { useTheme } from "../context/ThemeContext";

const drawerWidth = 260;

const navigationItems = [
  { text: "Home", path: "/" },
  { text: "In-Cases", path: "/in" },
  { text: "Out-Cases", path: "/out" },
  { text: "Price List", path: "/prices" },
  { text: "Due Date", path: "/due" },
  { text: "Statement of Account", path: "/statement" },
  { text: "Pick-up Monitoring", path: "/pickup" },
  { text: "External Data", path: "/external" },
];

const systemItems = [
  { text: "Settings", path: "/settings" },
  { text: "About Us", path: "/about" },
];

const pageTitle: Record<string, string> = {
  "/": "Home",
  "/in": "In-Cases",
  "/out": "Out-Cases",
  "/prices": "Price List",
  "/due": "Due Date Monitoring",
  "/statement": "Statement of Account",
  "/pickup": "Pick-up Monitoring",
  "/external": "External Data",
  "/settings": "Settings",
  "/about": "About Us",
};

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { darkMode, setDarkMode } = useTheme();
  const [clockTime, setClockTime] = useState<string>("--:--:--");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      setClockTime(`${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const handleThemeToggle = () => {
    setDarkMode(!darkMode);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "/") {
      e.preventDefault();
      const searchInput = document.querySelector(".topbar-search") as HTMLInputElement;
      if (searchInput) searchInput.focus();
    }
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#e5e7eb";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: `${drawerWidth}px 1fr`,
        gridTemplateRows: "auto 1fr",
        gridTemplateAreas: '"sidebar topbar" "sidebar main"',
        minHeight: "100dvh",
        bgcolor: bgColor,
        color: textColor,
      }}
    >
      {/* Sidebar */}
      <Box
        sx={{
          gridArea: "sidebar",
          bgcolor: panelColor,
          borderRight: `1px solid ${borderColor}`,
          padding: "20px 12px",
          position: "sticky",
          top: 0,
          height: "100dvh",
          overflowY: "auto",
          boxSizing: "border-box",
        }}
      >
        {/* Brand */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "8px 10px",
            marginBottom: "12px",
          }}
        >
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: "10px",
              background: "radial-gradient(120% 120% at 10% 20%, #2f7dff, #7ab0ff)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 800,
              fontSize: "16px",
            }}
          >
            H
          </Box>
          <Box sx={{ fontSize: "14px", fontWeight: 500, letterSpacing: "0.4px" }}>
            HJM Clinic Dashboard
          </Box>
        </Box>

        {/* Navigation Groups */}
        <Box sx={{ marginTop: "8px" }}>
          <Box sx={{ padding: "10px 10px", color: mutedColor, fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em" }}>
            MAIN
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {navigationItems.map((item) => (
              <Box
                key={item.text}
                onClick={() => handleNavigation(item.path)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 12px",
                  borderRadius: "12px",
                  cursor: "pointer",
                  bgcolor: location.pathname === item.path ? "#2f7dff22" : "transparent",
                  border: location.pathname === item.path ? `1px solid ${borderColor}` : "none",
                  transition: "0.15s ease",
                  "&:hover": {
                    bgcolor: darkMode ? "#1d222b" : "#f1f4f9",
                  },
                  color: "inherit",
                  textDecoration: "none",
                }}
              >
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    bgcolor: "#2f7dff",
                    opacity: 0.9,
                  }}
                />
                <span>{item.text}</span>
              </Box>
            ))}
          </Box>
        </Box>

        {/* System Group */}
        <Box sx={{ marginTop: "8px" }}>
          <Box sx={{ padding: "10px 10px", color: mutedColor, fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.12em" }}>
            SYSTEM
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {systemItems.map((item) => (
              <Box
                key={item.text}
                onClick={() => handleNavigation(item.path)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 12px",
                  borderRadius: "12px",
                  cursor: "pointer",
                  bgcolor: location.pathname === item.path ? "#2f7dff22" : "transparent",
                  border: location.pathname === item.path ? `1px solid ${borderColor}` : "none",
                  transition: "0.15s ease",
                  "&:hover": {
                    bgcolor: darkMode ? "#1d222b" : "#f1f4f9",
                  },
                  color: "inherit",
                  textDecoration: "none",
                }}
              >
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    bgcolor: "#2f7dff",
                    opacity: 0.9,
                  }}
                />
                <span>{item.text}</span>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Theme Toggle */}
        <button
          onClick={handleThemeToggle}
          style={{
            marginTop: "14px",
            width: "100%",
            border: `1px solid ${borderColor}`,
            background: "transparent",
            color: mutedColor,
            padding: "8px 10px",
            borderRadius: "12px",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          Toggle Light/Dark
        </button>
      </Box>

      {/* Topbar */}
      <Box
        sx={{
          gridArea: "topbar",
          bgcolor: panelColor,
          borderBottom: `1px solid ${borderColor}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 16px",
          position: "sticky",
          top: 0,
          zIndex: 10,
          boxSizing: "border-box",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Box sx={{ fontWeight: 600, letterSpacing: "0.3px", fontSize: "15px" }}>
            {pageTitle[location.pathname] || "Dashboard"}
          </Box>
          <Box
            sx={{
              position: "relative",
              width: "380px",
              maxWidth: "48vw",
            }}
          >
            <input
              type="search"
              placeholder="Search..."
              className="topbar-search"
              style={{
                width: "100%",
                padding: "10px 36px",
                borderRadius: "999px",
                border: `1px solid ${borderColor}`,
                background: darkMode ? "#1d222b" : "#f1f4f9",
                color: textColor,
                outline: "none",
                fontFamily: "inherit",
                fontSize: "14px",
              }}
            />
            <span
              style={{
                position: "absolute",
                left: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                opacity: 0.7,
                fontSize: "14px",
              }}
            >
              🔎
            </span>
            <span
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: "11px",
                color: mutedColor,
                border: `1px solid ${borderColor}`,
                borderRadius: "6px",
                padding: "2px 6px",
              }}
            >
              /
            </span>
          </Box>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            style={{
              border: `1px solid ${borderColor}`,
              background: darkMode ? "#1d222b" : "#f1f4f9",
              padding: "8px 10px",
              borderRadius: "12px",
              cursor: "pointer",
              color: textColor,
              fontSize: "14px",
            }}
          >
            🔔
          </button>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 10px",
              border: `1px solid ${borderColor}`,
              background: darkMode ? "#1d222b" : "#f1f4f9",
              borderRadius: "999px",
              cursor: "pointer",
            }}
          >
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #ffe8b2, #ffb020)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#111",
                fontWeight: 700,
                fontSize: "12px",
              }}
            >
              ED
            </Box>
            <span>E.delacruz</span>
          </Box>
        </Box>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          gridArea: "main",
          padding: "20px",
          boxSizing: "border-box",
          bgcolor: bgColor,
          color: textColor,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
