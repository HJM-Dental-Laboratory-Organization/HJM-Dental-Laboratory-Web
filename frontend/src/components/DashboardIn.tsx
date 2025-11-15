import React, { useState, useRef } from "react";
import { Box, Tooltip, Snackbar, Alert } from "@mui/material";
import { useTheme } from "../context/ThemeContext";

interface JobOrder {
  code: string;
  patient: string;
  dateIn: string;
  timeIn: string;
  unitsShade: string;
  cases: string;
  remarks: string;
  note: string;
  drNum: string;
  status: "New" | "In Progress" | "Ready" | "Completed";
  contactNumber: string;
  dueDate: string;
  dueTime: string;
  fileName?: string;
}

const DashboardIn: React.FC = () => {
  const { darkMode } = useTheme();
  const [jobOrders, setJobOrders] = useState<JobOrder[]>([
    {
      code: "",
      patient: "",
      dateIn: "",
      timeIn: "",
      unitsShade: "",
      cases: "",
      remarks: "",
      note: "",
      drNum: "",
      status: "New",
      contactNumber: "",
      dueDate: "",
      dueTime: "",
    },
  ]);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;
  const [dragOver, setDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });
  const fileInputRef = useRef<HTMLInputElement[]>([]);

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const panel2Color = darkMode ? "#1d222b" : "#f1f4f9";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#e5e7eb";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";
  const tableHeaderBg = darkMode ? "#1d222b" : "#f1f4f9";
  const tableRowBg = darkMode ? "#171a21" : "#ffffff";
  const tableRowAltBg = darkMode ? "#0f1115" : "#f1f4f9";

  const handleInputChange = (index: number, field: keyof JobOrder, value: string) => {
    const updated = [...jobOrders];
    updated[index] = { ...updated[index], [field]: value };
    setJobOrders(updated);
  };

  const handleFileClick = (index: number) => {
    fileInputRef.current[index]?.click();
  };

  const handleFileChange = (index: number, file: File) => {
    const updated = [...jobOrders];
    updated[index] = { ...updated[index], fileName: file.name };
    setJobOrders(updated);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (index: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(index, e.dataTransfer.files[0]);
    }
  };

  const addRecord = () => {
    setJobOrders([
      ...jobOrders,
      {
        code: "",
        patient: "",
        dateIn: "",
        timeIn: "",
        unitsShade: "",
        cases: "",
        remarks: "",
        note: "",
        drNum: "",
        status: "New",
        contactNumber: "",
        dueDate: "",
        dueTime: "",
      },
    ]);
  };

  const removeRecord = (index: number) => {
    setJobOrders(jobOrders.filter((_, i) => i !== index));
  };

  const isFormValid = (order: JobOrder): boolean => {
    return !!(order.code.trim() && order.patient.trim() && order.dateIn && order.timeIn && order.contactNumber.trim());
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "New":
        return "#2f7dff";
      case "In Progress":
        return "#ff9c6e";
      case "Ready":
        return "#39d98a";
      case "Completed":
        return "#a8b0bd";
      default:
        return "#2f7dff";
    }
  };

  const totalPages = Math.ceil(jobOrders.length / recordsPerPage);
  const paginatedOrders = jobOrders.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  const handleSaveRecord = async () => {
    const currentRecord = jobOrders[jobOrders.length - 1];
    if (!isFormValid(currentRecord)) {
      setSnackbar({ open: true, message: "Please fill in all required fields", severity: "error" });
      return;
    }
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSnackbar({ open: true, message: "Record saved successfully!", severity: "success" });
    } catch (error) {
      setSnackbar({ open: true, message: "Failed to save record", severity: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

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
              Good day Estrella Dela Cruz!
            </p>
            <Box sx={{ display: "flex", gap: "24px", marginTop: "6px" }}>
              <Box>
                <div style={{ fontSize: "13px", color: mutedColor }}>In-Cases</div>
                <b style={{ fontSize: "18px", color: "#2f7dff", fontWeight: 700, display: "block", marginTop: "2px" }}>
                  20
                </b>
              </Box>
              <Box>
                <div style={{ fontSize: "13px", color: mutedColor }}>Out Cases</div>
                <b style={{ fontSize: "18px", color: "#2f7dff", fontWeight: 700, display: "block", marginTop: "2px" }}>
                  5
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
            color: textColor,
            minWidth: "160px",
            justifyContent: "center",
            whiteSpace: "nowrap",
          }}
        >
          <span id="clock">--:--:--</span>
        </Box>
      </Box>

      {/* Job Order Section */}
      <Box sx={{ marginTop: "16px" }}>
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
            Job-Order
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
              background: panel2Color,
              color: textColor,
              outline: "none",
              fontFamily: "inherit",
              fontSize: "14px",
            }}
          />
          <Box sx={{ display: "flex", gap: "8px" }}>
            <Tooltip title={isFormValid(jobOrders[jobOrders.length - 1]) ? "Save this record" : "Fill in Code, Patient, Date-In, and Time-In first"}>
              <button
                onClick={handleSaveRecord}
                disabled={isLoading || !isFormValid(jobOrders[jobOrders.length - 1])}
                style={{
                  padding: "8px 14px",
                  borderRadius: "8px",
                  border: "none",
                  background: isLoading || !isFormValid(jobOrders[jobOrders.length - 1]) ? "#a8d4b8" : "#39d98a",
                  color: "#fff",
                  cursor: isLoading || !isFormValid(jobOrders[jobOrders.length - 1]) ? "not-allowed" : "pointer",
                  fontSize: "13px",
                  fontWeight: 600,
                  opacity: isLoading || !isFormValid(jobOrders[jobOrders.length - 1]) ? 0.6 : 1,
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                {isLoading ? "Saving..." : "Save Record"}
              </button>
            </Tooltip>
            <Tooltip title={jobOrders.length <= 1 ? "At least one record must exist" : "Remove the current record"}>
              <button
                disabled={jobOrders.length <= 1}
                style={{
                  padding: "8px 14px",
                  borderRadius: "8px",
                  border: "none",
                  background: jobOrders.length <= 1 ? "#d4a8a8" : "#ff4d4f",
                  color: "#fff",
                  cursor: jobOrders.length <= 1 ? "not-allowed" : "pointer",
                  fontSize: "13px",
                  fontWeight: 600,
                  opacity: jobOrders.length <= 1 ? 0.6 : 1,
                }}
                onClick={() => removeRecord(jobOrders.length - 1)}
              >
                Remove Record
              </button>
            </Tooltip>
            <Tooltip title="Add a new empty record to fill in">
              <button
                onClick={addRecord}
                style={{
                  padding: "8px 14px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#2f7dff",
                  color: "#fff",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                Add Record
              </button>
            </Tooltip>
          </Box>
        </Box>

        {/* Job Order Cards */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {jobOrders.map((order, idx) => (
            <Box
              key={idx}
              sx={{
                bgcolor: panel2Color,
                border: `1px solid ${borderColor}`,
                borderRadius: "14px",
                padding: "16px",
                display: "flex",
                gap: "24px",
                alignItems: "flex-start",
              }}
            >
              {/* Form Fields */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "12px 18px",
                  flex: 1,
                }}
              >
                {[
                  { label: "Code", field: "code" },
                  { label: "Patient", field: "patient" },
                  { label: "Date-In", field: "dateIn", type: "date" },
                  { label: "Time-In", field: "timeIn", type: "time" },
                  { label: "Units/Shade", field: "unitsShade" },
                  { label: "Cases", field: "cases" },
                  { label: "Remarks", field: "remarks" },
                  { label: "Note", field: "note" },
                  { label: "DR #", field: "drNum" },
                ].map((item) => (
                  <Box key={item.field} sx={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label style={{ fontSize: "12px", color: mutedColor, marginBottom: "2px" }}>
                      {item.label}
                    </label>
                    <input
                      type={item.type || "text"}
                      value={order[item.field as keyof JobOrder] as string}
                      onChange={(e) => handleInputChange(idx, item.field as keyof JobOrder, e.target.value)}
                      style={{
                        padding: "6px 10px",
                        borderRadius: "6px",
                        border: `1px solid ${borderColor}`,
                        background: panelColor,
                        color: textColor,
                        fontSize: "13px",
                        outline: "none",
                        fontFamily: "inherit",
                      }}
                    />
                  </Box>
                ))}
              </Box>

              {/* File Upload Area */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  minWidth: "160px",
                }}
              >
                <Box
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(idx, e)}
                  onClick={() => handleFileClick(idx)}
                  sx={{
                    border: `2px dashed #2f7dff`,
                    background: panelColor,
                    borderRadius: "10px",
                    padding: "24px 18px",
                    textAlign: "center",
                    fontSize: "14px",
                    cursor: "pointer",
                    transition: "border-color 0.2s, background 0.2s",
                    marginBottom: "8px",
                    position: "relative",
                    width: "100%",
                    bgcolor: dragOver ? panel2Color : panelColor,
                    borderColor: dragOver ? "#39d98a" : "#2f7dff",
                    color: dragOver ? "#39d98a" : mutedColor,
                  }}
                >
                  <button
                    type="button"
                    style={{
                      display: "inline-block",
                      background: "#2f7dff",
                      color: "#fff",
                      border: "none",
                      borderRadius: "50%",
                      width: "32px",
                      height: "32px",
                      fontSize: "22px",
                      lineHeight: "32px",
                      textAlign: "center",
                      cursor: "pointer",
                      marginBottom: "8px",
                      marginTop: "4px",
                    }}
                  >
                    +
                  </button>
                  <div>Drag & drop file here<br />or click +</div>
                  <input
                    ref={(el) => {
                      if (el) fileInputRef.current[idx] = el;
                    }}
                    type="file"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileChange(idx, e.target.files[0]);
                      }
                    }}
                  />
                  {order.fileName && (
                    <div
                      style={{
                        marginTop: "6px",
                        fontSize: "13px",
                        color: textColor,
                        wordBreak: "break-all",
                      }}
                    >
                      {order.fileName}
                    </div>
                  )}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={{ marginTop: "16px", color: mutedColor, fontSize: "12px", textAlign: "center" }}>
        © HJM Dental Laboratory · v1.0
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity as "success" | "error"} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default DashboardIn;
