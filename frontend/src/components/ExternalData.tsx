import React, { useState } from "react";
import { Box } from "@mui/material";
import { useTheme } from "../context/ThemeContext";

interface Clinic {
  id: number;
  fullName: string;
  clinicName: string;
  address: string;
  phone: string;
  mobile: string;
  email: string;
}

const sampleClinics: Clinic[] = [
  {
    id: 1,
    fullName: "Dr. Michael Smith",
    clinicName: "Smith Dental Clinic",
    address: "123 Medical Plaza, Downtown",
    phone: "(02) 555-0100",
    mobile: "0917-123-4567",
    email: "dr.smith@smithdentalclinic.com",
  },
  {
    id: 2,
    fullName: "Dr. Sarah Adams",
    clinicName: "Adams Dental Center",
    address: "456 Health Complex, Makati",
    phone: "(02) 555-0150",
    mobile: "0918-234-5678",
    email: "dr.adams@adamsdentalcenter.com",
  },
  {
    id: 3,
    fullName: "Dr. James Cruz",
    clinicName: "Cruz Dental Specialists",
    address: "789 Wellness Building, Quezon City",
    phone: "(02) 555-0200",
    mobile: "0919-345-6789",
    email: "dr.cruz@cruzdentalspecialists.com",
  },
  {
    id: 4,
    fullName: "Dr. Maria Gomez",
    clinicName: "Gomez Family Dentistry",
    address: "321 Dental Plaza, Pasig",
    phone: "(02) 555-0250",
    mobile: "0920-456-7890",
    email: "dr.gomez@gomezfamilydent.com",
  },
  {
    id: 5,
    fullName: "Dr. Robert Lee",
    clinicName: "Lee Advanced Dentistry",
    address: "654 Medical Center, Mandaluyong",
    phone: "(02) 555-0300",
    mobile: "0921-567-8901",
    email: "dr.lee@leeadvanceddent.com",
  },
  {
    id: 6,
    fullName: "Dr. Patricia Brown",
    clinicName: "Brown Dental Clinic",
    address: "987 Health Hub, Cebu",
    phone: "(032) 555-0350",
    mobile: "0922-678-9012",
    email: "dr.brown@browndentalclinic.com",
  },
];

const ExternalData: React.FC = () => {
  const { darkMode } = useTheme();
  const [clinics, setClinics] = useState<Clinic[]>(sampleClinics);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState<Partial<Clinic>>({
    fullName: "",
    clinicName: "",
    address: "",
    phone: "",
    mobile: "",
    email: "",
  });
  const [searchTerm, setSearchTerm] = useState("");

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const panel2Color = darkMode ? "#1d222b" : "#f1f4f9";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#e5e7eb";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";

  const filteredClinics = clinics.filter(
    (clinic) =>
      clinic.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clinic.clinicName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clinic.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (clinic: Clinic) => {
    setSelectedClinic(clinic);
    setFormData(clinic);
    setIsAddingNew(false);
  };

  const handleAddNew = () => {
    setIsAddingNew(true);
    setSelectedClinic(null);
    setFormData({
      fullName: "",
      clinicName: "",
      address: "",
      phone: "",
      mobile: "",
      email: "",
    });
  };

  const handleInputChange = (field: keyof Clinic, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (isAddingNew) {
      const newClinic: Clinic = {
        id: Math.max(...clinics.map((c) => c.id), 0) + 1,
        fullName: formData.fullName || "",
        clinicName: formData.clinicName || "",
        address: formData.address || "",
        phone: formData.phone || "",
        mobile: formData.mobile || "",
        email: formData.email || "",
      };
      setClinics([...clinics, newClinic]);
    } else if (selectedClinic) {
      const updatedClinics = clinics.map((c) =>
        c.id === selectedClinic.id ? { ...selectedClinic, ...formData } : c
      );
      setClinics(updatedClinics as Clinic[]);
    }
    setIsAddingNew(false);
  };

  const handleDelete = () => {
    if (selectedClinic) {
      setClinics(clinics.filter((c) => c.id !== selectedClinic.id));
      setSelectedClinic(null);
      setFormData({});
    }
  };

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: "24px" }}>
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

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        {/* Table Section */}
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
            <thead>
              <tr style={{ backgroundColor: panel2Color }}>
                <th style={{
                  padding: "12px 12px",
                  textAlign: "left",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}>
                  Full Name
                </th>
                <th style={{
                  padding: "12px 12px",
                  textAlign: "left",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: mutedColor,
                  borderBottom: `1px solid ${borderColor}`,
                }}>
                  Clinic Name
                </th>
              </tr>
            </thead>
            <tbody style={{ maxHeight: "600px", overflowY: "auto" }}>
              {filteredClinics.map((clinic, index) => (
                <tr
                  key={clinic.id}
                  onClick={() => handleSelect(clinic)}
                  style={{
                    backgroundColor:
                      selectedClinic?.id === clinic.id ? panel2Color : index % 2 === 0 ? panelColor : panel2Color,
                    borderBottom: `1px solid ${borderColor}`,
                    cursor: "pointer",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    if (selectedClinic?.id !== clinic.id) {
                      e.currentTarget.style.backgroundColor = panel2Color;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedClinic?.id !== clinic.id) {
                      e.currentTarget.style.backgroundColor = index % 2 === 0 ? panelColor : panel2Color;
                    }
                  }}
                >
                  <td style={{
                    padding: "12px 12px",
                    fontSize: "13px",
                    borderRight: `1px solid ${borderColor}`,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {clinic.fullName}
                  </td>
                  <td style={{
                    padding: "12px 12px",
                    fontSize: "13px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}>
                    {clinic.clinicName}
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
                  Full Name / Dentist Name
                </label>
                <input
                  type="text"
                  value={formData.fullName || ""}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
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
                  Address
                </label>
                <textarea
                  value={formData.address || ""}
                  onChange={(e) => handleInputChange("address", e.target.value)}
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

              <div>
                <label style={{
                  display: "block",
                  fontSize: "12px",
                  color: mutedColor,
                  marginBottom: "6px",
                  fontWeight: 500,
                }}>
                  Phone
                </label>
                <input
                  type="text"
                  value={formData.phone || ""}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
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
                  Mobile
                </label>
                <input
                  type="text"
                  value={formData.mobile || ""}
                  onChange={(e) => handleInputChange("mobile", e.target.value)}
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
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => handleInputChange("email", e.target.value)}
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
    </Box>
  );
};

export default ExternalData;
