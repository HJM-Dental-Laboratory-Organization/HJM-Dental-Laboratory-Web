import React, { useState, useEffect } from "react";
import { Box, Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Button as MuiButton } from "@mui/material";
import { getClinics, createClinic, updateClinic } from "../services/api";
import { useTheme } from "../context/ThemeContext";
import type { Clinic } from "../types/api";

const ExternalData: React.FC = () => {
  const { darkMode } = useTheme();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Clinic>>({});
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const panel2Color = darkMode ? "#1d222b" : "#f1f4f9";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";
  const borderColor = darkMode ? "#2a2f3a" : "#e5e7eb";
  const hoverColor = darkMode ? "#1d222b" : "#f1f4f9";
  const accentColor = "#2f7dff";

  useEffect(() => {
    fetchClinics();
  }, []);

  const fetchClinics = async () => {
    setLoading(true);
    try {
      const response = await getClinics();
      setClinics(response.value || []);
    } catch (err) {
      setSnackbar({ open: true, message: "Failed to load dentists", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  const filteredClinics = clinics
    .filter((clinic) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (clinic.clinicName || "").toLowerCase().includes(searchLower) ||
        (clinic.dentistName || "").toLowerCase().includes(searchLower) ||
        (clinic.phone || "").toLowerCase().includes(searchLower) ||
        (clinic.email || "").toLowerCase().includes(searchLower) ||
        (clinic.clinicAddress || "").toLowerCase().includes(searchLower)
      );
    })
    .slice(0, 100);

  const handleAddNew = () => {
    setFormData({
      clinicName: "",
      dentistName: "",
      clinicAddress: "",
      phone: "",
      email: "",
      status: "active",
    });
    setIsAddingNew(true);
    setIsEditing(false);
    setSelectedClinic(null);
  };

  const handleEditClinic = () => {
    if (selectedClinic) {
      setFormData(selectedClinic);
      setIsEditing(true);
      setIsAddingNew(false);
    }
  };

  const handleSave = async () => {
    if (!formData.clinicName?.trim()) {
      setSnackbar({ open: true, message: "Clinic name is required", severity: "error" });
      return;
    }

    try {
      if (isAddingNew) {
        const response = await createClinic({
          clinicName: formData.clinicName,
          clinicAddress: formData.clinicAddress || "",
          dentistName: formData.dentistName,
          phone: formData.phone,
          email: formData.email,
          status: formData.status || "active",
        } as any);
        setClinics([...clinics, response]);
        setSnackbar({ open: true, message: "Clinic added successfully", severity: "success" });
      } else if (isEditing && selectedClinic) {
        const response = await updateClinic(selectedClinic.clinicID, {
          clinicName: formData.clinicName,
          clinicAddress: formData.clinicAddress || "",
          dentistName: formData.dentistName,
          phone: formData.phone,
          email: formData.email,
          status: formData.status || "active",
        } as any);
        setClinics(clinics.map((c) => (c.clinicID === selectedClinic.clinicID ? response : c)));
        setSelectedClinic(response);
        setSnackbar({ open: true, message: "Clinic updated successfully", severity: "success" });
      }

      setIsAddingNew(false);
      setIsEditing(false);
      setFormData({});
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || "Failed to save clinic";
      setSnackbar({ open: true, message: errorMessage, severity: "error" });
    }
  };

  const handleDeleteClick = () => {
    if (selectedClinic) {
      setDeleteConfirmOpen(true);
    }
  };

  const handleConfirmDelete = () => {
    if (selectedClinic) {
      setClinics(clinics.filter((c) => c.clinicID !== selectedClinic.clinicID));
      setSelectedClinic(null);
      setIsEditing(false);
      setFormData({});
      setDeleteConfirmOpen(false);
      setSnackbar({ open: true, message: "Clinic deleted successfully", severity: "success" });
    }
  };

  const handleCancel = () => {
    setIsAddingNew(false);
    setIsEditing(false);
    setFormData({});
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const getAvatarColor = (clinicID: number) => {
    const colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8", "#F7DC6F"];
    return colors[clinicID % colors.length];
  };

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: "24px", minHeight: "100vh", width: "100%" }}>
      <h1 style={{ margin: "0 0 24px 0", fontSize: "24px", fontWeight: 600 }}>Dentists</h1>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "24px", minHeight: "calc(100vh - 120px)" }}>
        {/* Left Panel - Clinic List */}
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: "12px",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            height: "100%",
          }}
        >
          {/* Search Bar */}
          <div style={{ padding: "16px", borderBottom: `1px solid ${borderColor}` }}>
            <input
              type="text"
              placeholder="Search dentists..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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

          {/* Add New Button */}
          <button
            onClick={handleAddNew}
            disabled={isAddingNew || isEditing}
            style={{
              margin: "12px",
              padding: "10px 16px",
              backgroundColor: accentColor,
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              cursor: isAddingNew || isEditing ? "default" : "pointer",
              fontSize: "13px",
              fontWeight: 500,
              opacity: isAddingNew || isEditing ? 0.6 : 1,
            }}
          >
            + Add New Dentist
          </button>

          {/* Clinic List */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "8px 12px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {loading ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: mutedColor,
                }}
              >
                Loading...
              </div>
            ) : filteredClinics.length === 0 ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: mutedColor,
                  textAlign: "center",
                  padding: "16px",
                }}
              >
                {searchTerm ? "No dentists found" : "No dentists added yet"}
              </div>
            ) : (
              filteredClinics.map((clinic) => (
                <div
                  key={clinic.clinicID}
                  onClick={() => {
                    setSelectedClinic(clinic);
                    setIsAddingNew(false);
                    setIsEditing(false);
                    setFormData({});
                  }}
                  style={{
                    padding: "12px",
                    backgroundColor: selectedClinic?.clinicID === clinic.clinicID ? hoverColor : "transparent",
                    border: `1px solid ${selectedClinic?.clinicID === clinic.clinicID ? accentColor : borderColor}`,
                    borderRadius: "8px",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    gap: "12px",
                    alignItems: "flex-start",
                  }}
                  onMouseEnter={(e) => {
                    if (selectedClinic?.clinicID !== clinic.clinicID) {
                      (e.currentTarget as HTMLElement).style.backgroundColor = hoverColor;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedClinic?.clinicID !== clinic.clinicID) {
                      (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                    }
                  }}
                >
                  {/* Avatar */}
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      backgroundColor: getAvatarColor(clinic.clinicID),
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#ffffff",
                      fontWeight: 600,
                      fontSize: "13px",
                      flexShrink: 0,
                    }}
                  >
                    {getInitials(clinic.clinicName || "")}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "13px",
                        color: textColor,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {clinic.clinicName}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: mutedColor,
                        marginTop: "2px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {clinic.dentistName || "No dentist name"}
                    </div>
                    {clinic.phone && (
                      <div
                        style={{
                          fontSize: "12px",
                          color: mutedColor,
                          marginTop: "2px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {clinic.phone}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Box>

        {/* Right Panel - Detail View / Form */}
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: "12px",
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            overflow: "auto",
            height: "100%",
          }}
        >
          {/* Empty State */}
          {!selectedClinic && !isAddingNew && !isEditing && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>👥</div>
              <h2 style={{ margin: "0 0 8px 0", fontSize: "18px", fontWeight: 600 }}>Select a dentist to view details</h2>
              <p style={{ margin: "0 0 24px 0", color: mutedColor, fontSize: "14px" }}>
                Select a dentist from the list to view or edit details
              </p>
              <p style={{ margin: "0", color: mutedColor, fontSize: "14px" }}>
                Or click <strong>+ Add New Dentist</strong> to create a new entry
              </p>
            </div>
          )}

          {/* Detail View */}
          {selectedClinic && !isEditing && (
            <div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "24px" }}>
                <div
                  style={{
                    width: "64px",
                    height: "64px",
                    borderRadius: "50%",
                    backgroundColor: getAvatarColor(selectedClinic.clinicID),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: "20px",
                    flexShrink: 0,
                  }}
                >
                  {getInitials(selectedClinic.clinicName || "")}
                </div>
                <div style={{ flex: 1 }}>
                  <h2 style={{ margin: "0 0 4px 0", fontSize: "20px", fontWeight: 600 }}>
                    {selectedClinic.clinicName}
                  </h2>
                  <p style={{ margin: "0", color: mutedColor, fontSize: "14px" }}>
                    {selectedClinic.dentistName || "No dentist name"}
                  </p>
                  {selectedClinic.status && (
                    <span
                      style={{
                        display: "inline-block",
                        marginTop: "8px",
                        padding: "2px 8px",
                        backgroundColor: selectedClinic.status === "active" ? "#d4f4dd" : "#ffe0e0",
                        color: selectedClinic.status === "active" ? "#10b981" : "#ef4444",
                        borderRadius: "4px",
                        fontSize: "12px",
                        fontWeight: 500,
                      }}
                    >
                      {selectedClinic.status === "active" ? "✓ Active" : "Inactive"}
                    </span>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div style={{ marginBottom: "24px" }}>
                <h3 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 600, color: mutedColor }}>
                  CONTACT INFORMATION
                </h3>
                <div style={{ display: "grid", gap: "12px" }}>
                  {selectedClinic.phone && (
                    <div style={{ display: "grid", gridTemplateColumns: "120px 1fr" }}>
                      <span style={{ color: mutedColor, fontSize: "13px" }}>📞 Phone:</span>
                      <span style={{ fontSize: "13px" }}>{selectedClinic.phone}</span>
                    </div>
                  )}
                  {selectedClinic.email && (
                    <div style={{ display: "grid", gridTemplateColumns: "120px 1fr" }}>
                      <span style={{ color: mutedColor, fontSize: "13px" }}>✉️ Email:</span>
                      <span style={{ fontSize: "13px" }}>{selectedClinic.email}</span>
                    </div>
                  )}
                  {selectedClinic.clinicAddress && (
                    <div style={{ display: "grid", gridTemplateColumns: "120px 1fr" }}>
                      <span style={{ color: mutedColor, fontSize: "13px" }}>📍 Address:</span>
                      <span style={{ fontSize: "13px" }}>{selectedClinic.clinicAddress}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "8px", marginTop: "24px" }}>
                <button
                  onClick={handleEditClinic}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    backgroundColor: accentColor,
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 500,
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={handleDeleteClick}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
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
                <button
                  onClick={() => setSelectedClinic(null)}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    backgroundColor: panel2Color,
                    color: textColor,
                    border: `1px solid ${borderColor}`,
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 500,
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Add/Edit Form */}
          {(isAddingNew || isEditing) && (
            <div>
              <h2 style={{ margin: "0 0 24px 0", fontSize: "18px", fontWeight: 600 }}>
                {isAddingNew ? "Add New Dentist" : "Edit Dentist"}
              </h2>

              <div style={{ display: "grid", gap: "16px" }}>
                {/* Clinic Name */}
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: 500 }}>
                    Clinic Name *
                  </label>
                  <input
                    type="text"
                    value={formData.clinicName || ""}
                    onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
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
                    placeholder="Enter clinic name"
                  />
                </div>

                {/* Dentist Name */}
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: 500 }}>
                    Dentist Name
                  </label>
                  <input
                    type="text"
                    value={formData.dentistName || ""}
                    onChange={(e) => setFormData({ ...formData, dentistName: e.target.value })}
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
                    placeholder="e.g., Dr. John Doe"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: 500 }}>
                    Phone
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ""}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
                    placeholder="e.g., 0917-123-4567"
                  />
                </div>

                {/* Email */}
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: 500 }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                    placeholder="e.g., john@dental.com"
                  />
                </div>

                {/* Address */}
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: 500 }}>
                    Address
                  </label>
                  <textarea
                    value={formData.clinicAddress || ""}
                    onChange={(e) => setFormData({ ...formData, clinicAddress: e.target.value })}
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
                      resize: "vertical",
                      minHeight: "80px",
                    }}
                    placeholder="Enter clinic address"
                  />
                </div>

                {/* Status */}
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: 500 }}>
                    Status
                  </label>
                  <select
                    value={formData.status || "active"}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      backgroundColor: panel2Color,
                      border: `1px solid ${borderColor}`,
                      borderRadius: "6px",
                      color: textColor,
                      fontFamily: "inherit",
                      fontSize: "13px",
                    }}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Form Buttons */}
              <div style={{ display: "flex", gap: "8px", marginTop: "24px" }}>
                <button
                  onClick={handleSave}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    backgroundColor: accentColor,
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
                <button
                  onClick={handleCancel}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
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
        </Box>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Delete Dentist?</DialogTitle>
        <DialogContent>
          <p>Are you sure you want to delete {selectedClinic?.clinicName}?</p>
          <p style={{ color: mutedColor, fontSize: "12px" }}>This action cannot be undone.</p>
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setDeleteConfirmOpen(false)}>Cancel</MuiButton>
          <MuiButton onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </MuiButton>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity as any} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ExternalData;
