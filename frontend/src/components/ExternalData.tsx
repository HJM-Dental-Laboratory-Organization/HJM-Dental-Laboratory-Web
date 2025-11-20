import React, { useState, useEffect } from "react";
import { Box, Snackbar, Alert } from "@mui/material";
import { getClinics, createClinic, updateClinic } from "../services/api";
import { useTheme } from "../context/ThemeContext";
import type { Clinic } from "../types/api";

const ExternalData: React.FC = () => {
  const { darkMode } = useTheme();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

  useEffect(() => {
    async function fetchClinics() {
      try {
        const response = await getClinics();
        // API returns { value: Clinic[] }
        setClinics(response.value || []);
      } catch (err) {
        setSnackbar({ open: true, message: "Failed to load clinics", severity: "error" });
      }
    }
    fetchClinics();
  }, []);

  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState<Partial<Clinic>>({
    clinicName: "",
    clinicAddress: ""
  });
  const [searchTerm, setSearchTerm] = useState("");

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const panel2Color = darkMode ? "#1d222b" : "#f1f4f9";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#e5e7eb";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";
  const tableHeaderBg = darkMode ? "#1d222b" : "#f1f4f9";
  const tableRowBg = darkMode ? "#171a21" : "#ffffff";
  const tableRowAltBg = darkMode ? "#0f1115" : "#f1f4f9";

  const filteredClinics = clinics
    .filter(
      (clinic) =>
        (clinic.clinicName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (clinic.clinicAddress || "").toLowerCase().includes(searchTerm.toLowerCase())
    )
    .slice(0, 20);

  const handleSelect = (clinic: Clinic) => {
    setSelectedClinic(clinic);
    setFormData({
      clinicName: clinic.clinicName,
      clinicAddress: clinic.clinicAddress || ""
    });
    setIsAddingNew(false);
  };

  const handleAddNew = () => {
    setIsAddingNew(true);
    setSelectedClinic(null);
    setFormData({
      clinicName: "",
      clinicAddress: ""
    });
  };

  const handleInputChange = (field: "clinicName" | "clinicAddress", value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.clinicName?.trim()) {
      setSnackbar({ open: true, message: "Clinic name is required", severity: "error" });
      return;
    }

    if (isAddingNew) {
      try {
        await createClinic({
          name: formData.clinicName || "",
          address: formData.clinicAddress || ""
        });
        // Refetch clinics after adding
        const response = await getClinics();
        setClinics(response.value || []);
        setSnackbar({ open: true, message: `${formData.clinicName} added successfully`, severity: "success" });
        setFormData({ clinicName: "", clinicAddress: "" });
        setIsAddingNew(false);
      } catch (err) {
        setSnackbar({ open: true, message: "Failed to add clinic", severity: "error" });
      }
    } else if (selectedClinic) {
      try {
        await updateClinic(selectedClinic.clinicID, {
          name: formData.clinicName || "",
          address: formData.clinicAddress || ""
        });
        // Refetch clinics after update
        const response = await getClinics();
        setClinics(response.value || []);
        setSnackbar({ open: true, message: `${formData.clinicName} updated successfully`, severity: "success" });
        setFormData({ clinicName: "", clinicAddress: "" });
        setSelectedClinic(null);
      } catch (err) {
        setSnackbar({ open: true, message: "Failed to update clinic", severity: "error" });
      }
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Delete logic would require a backend API endpoint (not present in api.ts)
  const handleDelete = async () => {
    // If you have a deleteClinic API, call it here
    // For now, just remove from local state
    if (selectedClinic) {
      setClinics(clinics.filter((c) => c.clinicID !== selectedClinic.clinicID));
      setSelectedClinic(null);
      setFormData({});
    }
  };

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: "24px", minHeight: "100vh", width: "100%" }}>
      {/* Header with Search */}
      <Box
        sx={{
          display: "flex",
          gap: "16px",
          alignItems: "center",
          marginBottom: "24px",
          flexWrap: "wrap",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 600, flex: 1 }}>
          External Data - Clinic Management
        </h1>
        <div style={{ display: "flex", gap: "8px", minWidth: "300px", flex: 1 }}>
          <input
            type="text"
            placeholder="Search clinics, dentists, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              padding: "8px 12px",
              backgroundColor: panelColor,
              border: `1px solid ${borderColor}`,
              borderRadius: "6px",
              color: textColor,
              fontFamily: "inherit",
              fontSize: "13px",
              boxSizing: "border-box",
            }}
          />
          <button
            onClick={handleAddNew}
            style={{
              padding: "8px 16px",
              backgroundColor: "#2f7dff",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 500,
              whiteSpace: "nowrap",
            }}
          >
            + Add New
          </button>
        </div>
      </Box>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", minHeight: "600px" }}>
        {/* Table Section */}
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed", flex: 1 }}>
            <thead>
              <tr style={{ backgroundColor: tableHeaderBg }}>
                <th style={{
                  padding: "12px 12px",
                  textAlign: "left",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                  width: "50%",
                }}>
                  Clinic Name
                </th>
                <th style={{
                  padding: "12px 12px",
                  textAlign: "left",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                  width: "50%",
                }}>
                  Clinic Address
                </th>
              </tr>
            </thead>
            <tbody style={{ overflowY: "auto", display: "block", maxHeight: "calc(100vh - 300px)" }}>
              {filteredClinics.map((clinic, index) => (
                <tr
                  key={clinic.clinicID}
                  onClick={() => handleSelect(clinic)}
                  style={{
                    backgroundColor:
                      selectedClinic?.clinicID === clinic.clinicID ? tableRowAltBg : index % 2 === 0 ? tableRowBg : tableRowAltBg,
                    borderBottom: `1px solid ${borderColor}`,
                    cursor: "pointer",
                    transition: "background-color 0.2s",
                    display: "table",
                    width: "100%",
                  }}
                  onMouseEnter={(e) => {
                    if (selectedClinic?.clinicID !== clinic.clinicID) {
                      e.currentTarget.style.backgroundColor = tableRowAltBg;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedClinic?.clinicID !== clinic.clinicID) {
                      e.currentTarget.style.backgroundColor = index % 2 === 0 ? tableRowBg : tableRowAltBg;
                    }
                  }}
                >
                  <td style={{
                    padding: "12px 12px",
                    fontSize: "13px",
                    color: textColor,
                    borderRight: `1px solid ${borderColor}`,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {clinic.clinicName}
                  </td>
                  <td style={{
                    padding: "12px 12px",
                    fontSize: "13px",
                    color: textColor,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {clinic.clinicAddress}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>

        {/* Form Section */}
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <h3 style={{ margin: "0 0 16px 0", fontSize: "16px", fontWeight: 600 }}>
            {isAddingNew ? "Add New Clinic" : selectedClinic ? "Edit Clinic Details" : "Select a clinic to view details"}
          </h3>

          {(selectedClinic || isAddingNew) && (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1 }}>
              <div>
                <label style={{
                  display: "block",
                  fontSize: "12px",
                  color: mutedColor,
                  marginBottom: "6px",
                  fontWeight: 500,
                }}>
                  Clinic Name
                </label>
                <input
                  type="text"
                  value={formData.clinicName || ""}
                  onChange={(e) => handleInputChange("clinicName", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    backgroundColor: panel2Color,
                    border: `1px solid ${borderColor}`,
                    borderRadius: "6px",
                    color: textColor,
                    fontFamily: "inherit",
                    fontSize: "13px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: "block",
                  fontSize: "12px",
                  color: mutedColor,
                  marginBottom: "6px",
                  fontWeight: 500,
                }}>
                  Clinic Address
                </label>
                <textarea
                  value={formData.clinicAddress || ""}
                  onChange={(e) => handleInputChange("clinicAddress", e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    backgroundColor: panel2Color,
                    border: `1px solid ${borderColor}`,
                    borderRadius: "6px",
                    color: textColor,
                    fontFamily: "inherit",
                    fontSize: "13px",
                    boxSizing: "border-box",
                    minHeight: "80px",
                    resize: "vertical",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: "8px", marginTop: "auto", justifyContent: "flex-end" }}>
                <button
                  onClick={handleSave}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: "#39d98a",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 500,
                  }}
                >
                  Save
                </button>
                {selectedClinic && (
                  <button
                    onClick={handleDelete}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#ff4d4f",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: 500,
                    }}
                  >
                    Delete
                  </button>
                )}
                <button
                  onClick={() => {
                    setSelectedClinic(null);
                    setIsAddingNew(false);
                    setFormData({});
                  }}
                  style={{
                    padding: "8px 16px",
                    backgroundColor: panel2Color,
                    color: textColor,
                    border: `1px solid ${borderColor}`,
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 500,
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {!selectedClinic && !isAddingNew && (
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "300px",
              color: mutedColor,
              fontSize: "14px",
            }}>
              Select a clinic from the list to view or edit details
            </div>
          )}
        </Box>
      </div>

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

export default ExternalData;
