import React, { useState } from "react";
import { Box } from "@mui/material";
import { useTheme } from "../context/ThemeContext";

interface Dentist {
  fullName: string;
  clinicName: string;
  address: string;
  phone: string;
  mobile: string;
  email: string;
}

const sampleDentists: Dentist[] = [
  {
    fullName: "Dr. John Doe",
    clinicName: "Smile Dental",
    address: "123 Main St",
    phone: "123-4567",
    mobile: "0917-1234567",
    email: "john@smile.com",
  },
  {
    fullName: "Dr. Jane Smith",
    clinicName: "Perfect Teeth Clinic",
    address: "456 Oak Ave",
    phone: "456-7890",
    mobile: "0918-9876543",
    email: "jane@perfectteeth.com",
  },
  {
    fullName: "Dr. Michael Johnson",
    clinicName: "Bright Smile Dental",
    address: "789 Pine Rd",
    phone: "789-0123",
    mobile: "0919-5555555",
    email: "michael@brightsmile.com",
  },
];

const DashboardOut: React.FC = () => {
  const { darkMode } = useTheme();
  const [dentists, setDentists] = useState<Dentist[]>(sampleDentists);

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const panel2Color = darkMode ? "#1d222b" : "#f1f4f9";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#e5e7eb";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";
  const tableHeaderBg = darkMode ? "#1d222b" : "#f1f4f9";
  const tableRowBg = darkMode ? "#171a21" : "#ffffff";
  const tableRowAltBg = darkMode ? "#0f1115" : "#f1f4f9";

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor }}>
      {/* Welcome Card */}
      <Box
        sx={{
          display: "flex",
          gap: "16px",
          marginBottom: "16px",
        }}
      >
        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            padding: "18px 24px",
            display: "flex",
            alignItems: "center",
            gap: "24px",
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box>
            <p style={{ margin: "0 0 8px 0", fontSize: "15px", fontWeight: 500 }}>
              Welcome to Out-Cases!
            </p>
            <Box sx={{ display: "flex", gap: "24px", marginTop: "6px" }}>
              <Box>
                <div style={{ fontSize: "13px", color: mutedColor }}>Out-Cases</div>
                <b style={{ fontSize: "18px", color: "#2f7dff", fontWeight: 700, display: "block", marginTop: "2px" }}>
                  12
                </b>
              </Box>
              <Box>
                <div style={{ fontSize: "13px", color: mutedColor }}>In-Cases</div>
                <b style={{ fontSize: "18px", color: "#2f7dff", fontWeight: 700, display: "block", marginTop: "2px" }}>
                  20
                </b>
              </Box>
            </Box>
          </Box>
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Ccircle cx='24' cy='24' r='20' fill='%23e7ecf3'/%3E%3C/svg%3E"
            alt="User"
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              background: panelColor,
              objectFit: "cover",
            }}
          />
        </Box>
        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            padding: "18px 24px",
            display: "flex",
            alignItems: "center",
            fontSize: "22px",
            fontWeight: 700,
            color: "#2f7dff",
            minWidth: "160px",
            justifyContent: "center",
            whiteSpace: "nowrap",
          }}
        >
          <span id="clock">--:--:--</span>
        </Box>
      </Box>

      {/* Out-Cases Table Section */}
      <Box
        sx={{
          bgcolor: panel2Color,
          border: `1px solid ${borderColor}`,
          borderRadius: "14px",
          padding: "18px 24px",
          marginBottom: "16px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            marginBottom: "12px",
            flexWrap: "wrap",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, letterSpacing: "0.3px" }}>
            Dentist
          </h3>
          <input
            type="text"
            placeholder="Search..."
            style={{
              flex: 1,
              maxWidth: "300px",
              padding: "8px 14px",
              borderRadius: "999px",
              border: `1px solid ${borderColor}`,
              background: panelColor,
              color: textColor,
              outline: "none",
              fontFamily: "inherit",
              fontSize: "14px",
            }}
          />
          <button
            style={{
              padding: "7px 14px",
              borderRadius: "8px",
              border: "none",
              background: "#2f7dff",
              color: "#fff",
              cursor: "pointer",
              fontSize: "13px",
              marginLeft: "8px",
            }}
          >
            Admin
          </button>
          <button
            style={{
              padding: "7px 14px",
              borderRadius: "8px",
              border: "none",
              background: "#2f7dff",
              color: "#fff",
              cursor: "pointer",
              fontSize: "13px",
              marginLeft: "8px",
            }}
          >
            Show ALL Customers
          </button>
        </Box>

        <div style={{ marginBottom: "8px", color: mutedColor, fontSize: "13px" }}>
          Double click row to edit, right click column to sort
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: "12px",
          }}
        >
          <thead>
            <tr>
              {["Full Name", "Clinic Name", "Address", "Phone", "Mobile", "Email"].map((header) => (
                <th
                  key={header}
                  style={{
                    border: `1px solid ${borderColor}`,
                    padding: "8px 10px",
                    textAlign: "left",
                    fontSize: "13px",
                    background: panel2Color,
                    color: mutedColor,
                    fontWeight: 600,
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dentists.map((dentist, idx) => (
              <tr key={idx}>
                <td
                  style={{
                    border: `1px solid ${borderColor}`,
                    padding: "8px 10px",
                    textAlign: "left",
                    fontSize: "13px",
                    background: panelColor,
                    color: textColor,
                  }}
                >
                  {dentist.fullName}
                </td>
                <td
                  style={{
                    border: `1px solid ${borderColor}`,
                    padding: "8px 10px",
                    textAlign: "left",
                    fontSize: "13px",
                    background: panelColor,
                    color: textColor,
                  }}
                >
                  {dentist.clinicName}
                </td>
                <td
                  style={{
                    border: `1px solid ${borderColor}`,
                    padding: "8px 10px",
                    textAlign: "left",
                    fontSize: "13px",
                    background: panelColor,
                    color: textColor,
                  }}
                >
                  {dentist.address}
                </td>
                <td
                  style={{
                    border: `1px solid ${borderColor}`,
                    padding: "8px 10px",
                    textAlign: "left",
                    fontSize: "13px",
                    background: panelColor,
                    color: textColor,
                  }}
                >
                  {dentist.phone}
                </td>
                <td
                  style={{
                    border: `1px solid ${borderColor}`,
                    padding: "8px 10px",
                    textAlign: "left",
                    fontSize: "13px",
                    background: panelColor,
                    color: textColor,
                  }}
                >
                  {dentist.mobile}
                </td>
                <td
                  style={{
                    border: `1px solid ${borderColor}`,
                    padding: "8px 10px",
                    textAlign: "left",
                    fontSize: "13px",
                    background: panelColor,
                    color: textColor,
                  }}
                >
                  {dentist.email}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Action Buttons */}
        <Box sx={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "8px" }}>
          <button
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "none",
              background: "#39d98a",
              color: "#fff",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            Add...
          </button>
          <button
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "none",
              background: "#2f7dff",
              color: "#fff",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            Edit...
          </button>
          <button
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "none",
              background: "#ff4d4f",
              color: "#fff",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            Delete
          </button>
          <button
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "none",
              background: mutedColor,
              color: "#fff",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            Close
          </button>
        </Box>
      </Box>

      <Box sx={{ marginTop: "16px", color: mutedColor, fontSize: "12px", textAlign: "center" }}>
        © HJM Dental Laboratory · v1.0
      </Box>
    </Box>
  );
};

export default DashboardOut;
