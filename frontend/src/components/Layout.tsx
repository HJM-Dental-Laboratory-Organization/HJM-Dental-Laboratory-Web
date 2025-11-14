import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Box } from "@mui/material";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import GlobalSearch from "./GlobalSearch";
import {
  Home,
  Inbox,
  Send,
  FileText,
  Calendar,
  BarChart3,
  CheckSquare,
  Database,
  Settings,
  Info,
  UserPlus,
} from "lucide-react";

const drawerWidth = 280;

const navigationItems = [
  { text: "Home", path: "/", icon: Home },
  { text: "In-Cases", path: "/in", icon: Inbox },
  { text: "Out-Cases", path: "/out", icon: Send },
  { text: "Price List", path: "/prices", icon: FileText },
  { text: "Due Date", path: "/due", icon: Calendar },
  { text: "Statement of Account", path: "/statement", icon: BarChart3 },
  { text: "Pick-up Monitoring", path: "/pickup", icon: CheckSquare },
  { text: "External Data", path: "/external", icon: Database },
];

const systemItems = [
  { text: "Settings", path: "/settings", icon: Settings },
  { text: "About Us", path: "/about", icon: Info },
];

const adminItems = [
  { text: "Invite Users", path: "/admin/invite", icon: UserPlus },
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
  const { user, logout } = useAuth();
  const [clockTime, setClockTime] = useState<string>("--:--:--");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, message: "New case assigned", time: "2 minutes ago" },
    { id: 2, message: "Payment received", time: "1 hour ago" },
    { id: 3, message: "Pickup scheduled", time: "3 hours ago" },
  ]);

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
          padding: "16px",
          position: "sticky",
          top: 0,
          height: "100dvh",
          overflowY: "auto",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Brand */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "12px",
            marginBottom: "24px",
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Fa8730c0eca614f559671b0f7b5249ce8%2F12403c1a7f8045688f467244c88b0c30?format=webp&width=800"
              alt="HJM Logo"
              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
          </Box>
          <Box sx={{ fontSize: "15px", fontWeight: 600, color: textColor, letterSpacing: "0.4px" }}>
            HJM Clinic
          </Box>
        </Box>

        {/* Navigation Groups */}
        <Box sx={{ flex: 1 }}>
          {/* Main Navigation */}
          <Box sx={{ marginBottom: "32px" }}>
            <Box
              sx={{
                padding: "12px 16px",
                marginBottom: "16px",
                color: mutedColor,
                fontSize: "12px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              MAIN
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: "0px" }}>
              {navigationItems.map((item) => {
                const isActive = location.pathname === item.path;
                const IconComponent = item.icon;
                return (
                  <Box
                    key={item.text}
                    onClick={() => handleNavigation(item.path)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      padding: "14px 16px",
                      cursor: "pointer",
                      bgcolor: isActive ? "#3b9dff" : "transparent",
                      color: isActive ? "#ffffff" : textColor,
                      textDecoration: "none",
                      fontSize: "16px",
                      fontWeight: isActive ? 600 : 400,
                      "&:hover": {
                        bgcolor: isActive ? "#3b9dff" : darkMode ? "#333333" : "#f0f2f7",
                      },
                      userSelect: "none",
                    }}
                  >
                    <IconComponent
                      size={24}
                      strokeWidth={2}
                      style={{
                        flexShrink: 0,
                        color: isActive ? "#ffffff" : mutedColor,
                      }}
                    />
                    <span style={{ lineHeight: "1.5" }}>{item.text}</span>
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Divider */}
          <Box
            sx={{
              height: "1px",
              bgcolor: borderColor,
              margin: "16px 16px",
              opacity: 0.6,
            }}
          />

          {/* System Navigation */}
          <Box sx={{ marginBottom: "32px" }}>
            <Box
              sx={{
                padding: "12px 16px",
                marginBottom: "16px",
                color: mutedColor,
                fontSize: "12px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              SYSTEM
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: "0px" }}>
              {systemItems.map((item) => {
                const isActive = location.pathname === item.path;
                const IconComponent = item.icon;
                return (
                  <Box
                    key={item.text}
                    onClick={() => handleNavigation(item.path)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      padding: "14px 16px",
                      cursor: "pointer",
                      bgcolor: isActive ? "#3b9dff" : "transparent",
                      color: isActive ? "#ffffff" : textColor,
                      textDecoration: "none",
                      fontSize: "16px",
                      fontWeight: isActive ? 600 : 400,
                      "&:hover": {
                        bgcolor: isActive ? "#3b9dff" : darkMode ? "#333333" : "#f0f2f7",
                      },
                      userSelect: "none",
                    }}
                  >
                    <IconComponent
                      size={24}
                      strokeWidth={2}
                      style={{
                        flexShrink: 0,
                        color: isActive ? "#ffffff" : mutedColor,
                      }}
                    />
                    <span style={{ lineHeight: "1.5" }}>{item.text}</span>
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Admin Navigation - Only show for admins */}
          {user?.role === "admin" && (
            <Box sx={{ marginBottom: "32px" }}>
              <Box
                sx={{
                  height: "1px",
                  bgcolor: borderColor,
                  margin: "16px 16px",
                  opacity: 0.6,
                }}
              />
              <Box
                sx={{
                  padding: "12px 16px",
                  marginBottom: "16px",
                  color: mutedColor,
                  fontSize: "12px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                ADMIN
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: "0px" }}>
                {adminItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  const IconComponent = item.icon;
                  return (
                    <Box
                      key={item.text}
                      onClick={() => handleNavigation(item.path)}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        padding: "14px 16px",
                        cursor: "pointer",
                        bgcolor: isActive ? "#3b9dff" : "transparent",
                        color: isActive ? "#ffffff" : textColor,
                        textDecoration: "none",
                        fontSize: "16px",
                        fontWeight: isActive ? 600 : 400,
                        "&:hover": {
                          bgcolor: isActive ? "#3b9dff" : darkMode ? "#333333" : "#f0f2f7",
                        },
                        userSelect: "none",
                      }}
                    >
                      <IconComponent
                        size={24}
                        strokeWidth={2}
                        style={{
                          flexShrink: 0,
                          color: isActive ? "#ffffff" : mutedColor,
                        }}
                      />
                      <span style={{ lineHeight: "1.5" }}>{item.text}</span>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}
        </Box>

        {/* Theme Toggle Section - Pinned to bottom */}
        <Box
          sx={{
            borderTop: `1px solid ${borderColor}`,
            paddingTop: "16px",
            paddingBottom: "0px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              padding: "16px",
            }}
          >
            <Box
              sx={{
                fontSize: "16px",
              }}
            >
              {darkMode ? "🌙" : "☀️"}
            </Box>
            <Box
              onClick={handleThemeToggle}
              sx={{
                width: "48px",
                height: "28px",
                borderRadius: "14px",
                background: darkMode ? "#3b9dff" : "#ccc",
                cursor: "pointer",
                position: "relative",
                transition: "none",
                "&::after": {
                  content: '""',
                  position: "absolute",
                  width: "24px",
                  height: "24px",
                  borderRadius: "12px",
                  background: "#ffffff",
                  top: "2px",
                  left: darkMode ? "22px" : "2px",
                  transition: "none",
                },
              }}
            />
          </Box>
          <Box
            sx={{
              textAlign: "center",
              fontSize: "13px",
              fontWeight: 600,
              color: mutedColor,
              padding: "0px 16px 16px 16px",
            }}
          >
            {darkMode ? "Dark Mode" : "Light Mode"}
          </Box>
        </Box>
      </Box>

      {/* Topbar */}
      <Box
        sx={{
          gridArea: "topbar",
          bgcolor: panelColor,
          borderBottom: `2px solid ${borderColor}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 20px",
          position: "sticky",
          top: 0,
          zIndex: 10,
          boxSizing: "border-box",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Box sx={{ fontWeight: 700, letterSpacing: "0.3px", fontSize: "18px", minWidth: "150px" }}>
            {pageTitle[location.pathname] || "Dashboard"}
          </Box>
          <Box
            sx={{
              position: "relative",
              width: "380px",
              maxWidth: "48vw",
            }}
            title="Press '/' to focus search. Searches current page data"
          >
            <input
              type="search"
              placeholder="Search current page... (press '/')"
              className="topbar-search"
              style={{
                width: "100%",
                padding: "12px 40px",
                borderRadius: "999px",
                border: `2px solid ${borderColor}`,
                background: darkMode ? "#1d222b" : "#f5f6f8",
                color: textColor,
                outline: "none",
                fontFamily: "inherit",
                fontSize: "15px",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#2f7dff";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor;
              }}
            />
            <span
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                opacity: 0.7,
                fontSize: "16px",
              }}
            >
              🔎
            </span>
            <span
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: "12px",
                color: mutedColor,
                border: `1px solid ${borderColor}`,
                borderRadius: "6px",
                padding: "4px 8px",
                fontWeight: 500,
              }}
            >
              /
            </span>
          </Box>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px", position: "relative" }}>
          {/* Notifications Button */}
          <Box sx={{ position: "relative" }}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              style={{
                border: `2px solid ${borderColor}`,
                background: darkMode ? "#1d222b" : "#f5f6f8",
                padding: "10px 13px",
                borderRadius: "12px",
                cursor: "pointer",
                color: textColor,
                fontSize: "18px",
                position: "relative",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = "#2f7dff";
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = darkMode ? "#252b37" : "#f0f2f7";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = borderColor;
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = darkMode ? "#1d222b" : "#f5f6f8";
              }}
            >
              🔔
              {notifications.length > 0 && (
                <span style={{
                  position: "absolute",
                  top: "0px",
                  right: "0px",
                  background: "#ff4d4f",
                  color: "white",
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "10px",
                  fontWeight: "bold",
                }}>
                  {notifications.length}
                </span>
              )}
            </button>
            {showNotifications && (
              <Box
                sx={{
                  position: "absolute",
                  top: "100%",
                  right: 0,
                  backgroundColor: panelColor,
                  border: `1px solid ${borderColor}`,
                  borderRadius: "12px",
                  minWidth: "300px",
                  maxWidth: "400px",
                  maxHeight: "400px",
                  overflowY: "auto",
                  zIndex: 1000,
                  marginTop: "8px",
                  boxShadow: darkMode ? "0 10px 40px rgba(0,0,0,0.3)" : "0 10px 40px rgba(0,0,0,0.1)",
                }}
              >
                <Box sx={{ padding: "12px 16px", borderBottom: `1px solid ${borderColor}`, fontWeight: 600 }}>
                  Notifications
                </Box>
                {notifications.length === 0 ? (
                  <Box sx={{ padding: "16px", textAlign: "center", color: mutedColor, fontSize: "14px" }}>
                    No notifications
                  </Box>
                ) : (
                  notifications.map((notif) => (
                    <Box
                      key={notif.id}
                      sx={{
                        padding: "12px 16px",
                        borderBottom: `1px solid ${borderColor}`,
                        cursor: "pointer",
                        transition: "background-color 0.2s",
                        "&:hover": {
                          backgroundColor: darkMode ? "#1d222b" : "#f5f6f8",
                        },
                      }}
                    >
                      <div style={{ fontSize: "14px", fontWeight: 500 }}>{notif.message}</div>
                      <div style={{ fontSize: "12px", color: mutedColor, marginTop: "4px" }}>{notif.time}</div>
                    </Box>
                  ))
                )}
              </Box>
            )}
          </Box>

          {/* User Menu */}
          <Box sx={{ position: "relative" }}>
            <Box
              onClick={() => setShowUserMenu(!showUserMenu)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "6px 10px",
                border: `1px solid ${borderColor}`,
                background: darkMode ? "#1d222b" : "#f5f6f8",
                borderRadius: "999px",
                cursor: "pointer",
                transition: "all 0.2s",
                "&:hover": {
                  backgroundColor: darkMode ? "#252b37" : "#f0f2f7",
                },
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
                {user?.name?.charAt(0).toUpperCase() || "ED"}
              </Box>
              <span style={{ fontSize: "14px" }}>{user?.name || "E.delacruz"}</span>
            </Box>

            {showUserMenu && (
              <Box
                sx={{
                  position: "absolute",
                  top: "100%",
                  right: 0,
                  backgroundColor: panelColor,
                  border: `1px solid ${borderColor}`,
                  borderRadius: "12px",
                  minWidth: "200px",
                  zIndex: 1000,
                  marginTop: "8px",
                  boxShadow: darkMode ? "0 10px 40px rgba(0,0,0,0.3)" : "0 10px 40px rgba(0,0,0,0.1)",
                  overflow: "hidden",
                }}
              >
                <Box sx={{ padding: "12px 16px", borderBottom: `1px solid ${borderColor}`, fontSize: "12px", color: mutedColor }}>
                  {user?.email}
                </Box>
                <Box
                  onClick={() => {
                    navigate("/settings");
                    setShowUserMenu(false);
                  }}
                  sx={{
                    padding: "12px 16px",
                    cursor: "pointer",
                    transition: "background-color 0.2s",
                    fontSize: "14px",
                    "&:hover": {
                      backgroundColor: darkMode ? "#1d222b" : "#f5f6f8",
                    },
                  }}
                >
                  ⚙️ Settings
                </Box>
                <Box
                  onClick={() => {
                    navigate("/about");
                    setShowUserMenu(false);
                  }}
                  sx={{
                    padding: "12px 16px",
                    borderBottom: `1px solid ${borderColor}`,
                    cursor: "pointer",
                    transition: "background-color 0.2s",
                    fontSize: "14px",
                    "&:hover": {
                      backgroundColor: darkMode ? "#1d222b" : "#f5f6f8",
                    },
                  }}
                >
                  ℹ️ About
                </Box>
                <Box
                  onClick={() => {
                    logout();
                    navigate("/login");
                    setShowUserMenu(false);
                  }}
                  sx={{
                    padding: "12px 16px",
                    cursor: "pointer",
                    transition: "background-color 0.2s",
                    fontSize: "14px",
                    color: "#ff4d4f",
                    "&:hover": {
                      backgroundColor: "rgba(255, 77, 79, 0.1)",
                    },
                  }}
                >
                  🚪 Logout
                </Box>
              </Box>
            )}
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
          zoom: "var(--ui-scale, 1)",
          transformOrigin: "top left",
          overflow: "auto",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
