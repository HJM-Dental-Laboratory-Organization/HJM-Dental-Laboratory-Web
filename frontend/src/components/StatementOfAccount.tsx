import React, { useState } from "react";
import { Box } from "@mui/material";
import { useTheme } from "../context/ThemeContext";

interface Transaction {
  id: number;
  date: string;
  description: string;
  type: "debit" | "credit";
  amount: number;
  balance: number;
}

interface ClinicAccount {
  id: number;
  clinicName: string;
  accountNumber: string;
  openingBalance: number;
  totalDebits: number;
  totalCredits: number;
  currentBalance: number;
}

const sampleTransactions: Transaction[] = [
  {
    id: 1,
    date: "24/03/2025",
    description: "Job Order #J-18001 - Retainer work",
    type: "debit",
    amount: 1500,
    balance: 8500,
  },
  {
    id: 2,
    date: "24/03/2025",
    description: "Payment Received",
    type: "credit",
    amount: 5000,
    balance: 13500,
  },
  {
    id: 3,
    date: "23/03/2025",
    description: "Job Order #J-18000 - PFM Crowns",
    type: "debit",
    amount: 2500,
    balance: 8500,
  },
  {
    id: 4,
    date: "23/03/2025",
    description: "Advance Payment",
    type: "credit",
    amount: 3000,
    balance: 11000,
  },
  {
    id: 5,
    date: "22/03/2025",
    description: "Job Order #J-17999 - Denture work",
    type: "debit",
    amount: 1200,
    balance: 8000,
  },
  {
    id: 6,
    date: "22/03/2025",
    description: "Payment for completed cases",
    type: "credit",
    amount: 4000,
    balance: 9200,
  },
  {
    id: 7,
    date: "21/03/2025",
    description: "Job Order #J-17998 - Bridge work",
    type: "debit",
    amount: 3500,
    balance: 5200,
  },
  {
    id: 8,
    date: "21/03/2025",
    description: "Monthly service charge",
    type: "debit",
    amount: 100,
    balance: 8700,
  },
];

const sampleAccounts: ClinicAccount[] = [
  {
    id: 1,
    clinicName: "Smith Dental Clinic",
    accountNumber: "ACC-001",
    openingBalance: 10000,
    totalDebits: 8500,
    totalCredits: 12000,
    currentBalance: 13500,
  },
  {
    id: 2,
    clinicName: "Adams Dental Center",
    accountNumber: "ACC-002",
    openingBalance: 5000,
    totalDebits: 4200,
    totalCredits: 6500,
    currentBalance: 7300,
  },
  {
    id: 3,
    clinicName: "Cruz Dental Specialists",
    accountNumber: "ACC-003",
    openingBalance: 8000,
    totalDebits: 5600,
    totalCredits: 7000,
    currentBalance: 9400,
  },
];

const StatementOfAccount: React.FC = () => {
  const { darkMode } = useTheme();
  const [selectedClinic, setSelectedClinic] = useState<ClinicAccount>(sampleAccounts[0]);
  const [transactions] = useState<Transaction[]>(sampleTransactions);
  const [filterType, setFilterType] = useState<"all" | "debit" | "credit">("all");
  const [searchTerm, setSearchTerm] = useState("");

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const panel2Color = darkMode ? "#1d222b" : "#f1f4f9";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#e5e7eb";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";

  const filteredTransactions = transactions.filter((t) => {
    const matchesType = filterType === "all" || t.type === filterType;
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <Box sx={{ bgcolor: bgColor, color: textColor, padding: "24px" }}>
      {/* Account Selection and Summary */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr 1fr",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <Box
          sx={{
            bgcolor: panelColor,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            padding: "18px 20px",
          }}
        >
          <label style={{ display: "block", fontSize: "12px", color: mutedColor, marginBottom: "8px", fontWeight: 500 }}>
            Select Clinic Account
          </label>
          <select
            value={selectedClinic.id}
            onChange={(e) => {
              const clinic = sampleAccounts.find(c => c.id === parseInt(e.target.value));
              if (clinic) setSelectedClinic(clinic);
            }}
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
          >
            {sampleAccounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.clinicName} ({acc.accountNumber})
              </option>
            ))}
          </select>
        </Box>

        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            padding: "18px 20px",
          }}
        >
          <div style={{ fontSize: "12px", color: mutedColor, marginBottom: "6px", fontWeight: 500 }}>
            Opening Balance
          </div>
          <b style={{ fontSize: "18px", color: "#2f7dff", fontWeight: 700 }}>
            ₱{selectedClinic.openingBalance.toLocaleString()}
          </b>
        </Box>

        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            padding: "18px 20px",
          }}
        >
          <div style={{ fontSize: "12px", color: mutedColor, marginBottom: "6px", fontWeight: 500 }}>
            Total Credits
          </div>
          <b style={{ fontSize: "18px", color: "#39d98a", fontWeight: 700 }}>
            ₱{selectedClinic.totalCredits.toLocaleString()}
          </b>
        </Box>

        <Box
          sx={{
            bgcolor: panel2Color,
            border: `1px solid ${borderColor}`,
            borderRadius: "14px",
            padding: "18px 20px",
          }}
        >
          <div style={{ fontSize: "12px", color: mutedColor, marginBottom: "6px", fontWeight: 500 }}>
            Current Balance
          </div>
          <b style={{ fontSize: "18px", color: "#2f7dff", fontWeight: 700 }}>
            ₱{selectedClinic.currentBalance.toLocaleString()}
          </b>
        </Box>
      </Box>

      {/* Account Details Card */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: "14px",
          padding: "24px",
          marginBottom: "24px",
        }}
      >
        <h3 style={{ margin: "0 0 16px 0", fontSize: "16px", fontWeight: 600 }}>Account Details</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "24px" }}>
          <div>
            <div style={{ fontSize: "12px", color: mutedColor, marginBottom: "6px", fontWeight: 500 }}>Clinic Name</div>
            <div style={{ fontSize: "14px", fontWeight: 500 }}>{selectedClinic.clinicName}</div>
          </div>
          <div>
            <div style={{ fontSize: "12px", color: mutedColor, marginBottom: "6px", fontWeight: 500 }}>Account Number</div>
            <div style={{ fontSize: "14px", fontWeight: 500 }}>{selectedClinic.accountNumber}</div>
          </div>
          <div>
            <div style={{ fontSize: "12px", color: mutedColor, marginBottom: "6px", fontWeight: 500 }}>Total Debits</div>
            <div style={{ fontSize: "14px", fontWeight: 500, color: "#ff4d4f" }}>
              ₱{selectedClinic.totalDebits.toLocaleString()}
            </div>
          </div>
        </div>
      </Box>

      {/* Filter and Search */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: "14px",
          padding: "16px 20px",
          marginBottom: "24px",
          display: "flex",
          gap: "12px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={() => setFilterType("all")}
            style={{
              padding: "6px 12px",
              backgroundColor: filterType === "all" ? "#2f7dff" : panel2Color,
              color: filterType === "all" ? "#ffffff" : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 500,
              transition: "all 0.2s",
            }}
          >
            All
          </button>
          <button
            onClick={() => setFilterType("debit")}
            style={{
              padding: "6px 12px",
              backgroundColor: filterType === "debit" ? "#ff4d4f" : panel2Color,
              color: filterType === "debit" ? "#ffffff" : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 500,
              transition: "all 0.2s",
            }}
          >
            Debits
          </button>
          <button
            onClick={() => setFilterType("credit")}
            style={{
              padding: "6px 12px",
              backgroundColor: filterType === "credit" ? "#39d98a" : panel2Color,
              color: filterType === "credit" ? "#ffffff" : textColor,
              border: `1px solid ${borderColor}`,
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 500,
              transition: "all 0.2s",
            }}
          >
            Credits
          </button>
        </div>
        <input
          type="text"
          placeholder="Search transactions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            minWidth: "200px",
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
        <button
          style={{
            padding: "8px 16px",
            backgroundColor: "#2f7dff",
            color: "#ffffff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 500,
          }}
        >
          Export
        </button>
      </Box>

      {/* Transactions Table */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: "14px",
          overflow: "hidden",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: panel2Color }}>
              <th style={{
                padding: "12px 16px",
                textAlign: "left",
                fontSize: "13px",
                fontWeight: 600,
                color: mutedColor,
                borderBottom: `1px solid ${borderColor}`,
              }}>
                Date
              </th>
              <th style={{
                padding: "12px 16px",
                textAlign: "left",
                fontSize: "13px",
                fontWeight: 600,
                color: mutedColor,
                borderBottom: `1px solid ${borderColor}`,
              }}>
                Description
              </th>
              <th style={{
                padding: "12px 16px",
                textAlign: "right",
                fontSize: "13px",
                fontWeight: 600,
                color: mutedColor,
                borderBottom: `1px solid ${borderColor}`,
              }}>
                Debit
              </th>
              <th style={{
                padding: "12px 16px",
                textAlign: "right",
                fontSize: "13px",
                fontWeight: 600,
                color: mutedColor,
                borderBottom: `1px solid ${borderColor}`,
              }}>
                Credit
              </th>
              <th style={{
                padding: "12px 16px",
                textAlign: "right",
                fontSize: "13px",
                fontWeight: 600,
                color: mutedColor,
                borderBottom: `1px solid ${borderColor}`,
              }}>
                Balance
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((transaction, index) => (
              <tr
                key={transaction.id}
                style={{
                  backgroundColor: index % 2 === 0 ? panelColor : panel2Color,
                  borderBottom: `1px solid ${borderColor}`,
                }}
              >
                <td style={{
                  padding: "12px 16px",
                  fontSize: "13px",
                  borderRight: `1px solid ${borderColor}`,
                }}>
                  {transaction.date}
                </td>
                <td style={{
                  padding: "12px 16px",
                  fontSize: "13px",
                  borderRight: `1px solid ${borderColor}`,
                  maxWidth: "400px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}>
                  {transaction.description}
                </td>
                <td style={{
                  padding: "12px 16px",
                  fontSize: "13px",
                  textAlign: "right",
                  color: transaction.type === "debit" ? "#ff4d4f" : mutedColor,
                  fontWeight: transaction.type === "debit" ? 600 : 400,
                  borderRight: `1px solid ${borderColor}`,
                }}>
                  {transaction.type === "debit" ? `₱${transaction.amount.toLocaleString()}` : "—"}
                </td>
                <td style={{
                  padding: "12px 16px",
                  fontSize: "13px",
                  textAlign: "right",
                  color: transaction.type === "credit" ? "#39d98a" : mutedColor,
                  fontWeight: transaction.type === "credit" ? 600 : 400,
                  borderRight: `1px solid ${borderColor}`,
                }}>
                  {transaction.type === "credit" ? `₱${transaction.amount.toLocaleString()}` : "—"}
                </td>
                <td style={{
                  padding: "12px 16px",
                  fontSize: "13px",
                  textAlign: "right",
                  fontWeight: 600,
                  color: "#2f7dff",
                }}>
                  ₱{transaction.balance.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>

      {/* Summary Footer */}
      <Box
        sx={{
          bgcolor: panelColor,
          border: `1px solid ${borderColor}`,
          borderRadius: "14px",
          padding: "16px 20px",
          marginTop: "16px",
          display: "flex",
          justifyContent: "flex-end",
          gap: "24px",
        }}
      >
        <div>
          <div style={{ fontSize: "12px", color: mutedColor, marginBottom: "4px" }}>Total Debits</div>
          <div style={{ fontSize: "16px", fontWeight: 600, color: "#ff4d4f" }}>
            ₱{filteredTransactions.filter(t => t.type === "debit").reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
          </div>
        </div>
        <div>
          <div style={{ fontSize: "12px", color: mutedColor, marginBottom: "4px" }}>Total Credits</div>
          <div style={{ fontSize: "16px", fontWeight: 600, color: "#39d98a" }}>
            ₱{filteredTransactions.filter(t => t.type === "credit").reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
          </div>
        </div>
      </Box>
    </Box>
  );
};

export default StatementOfAccount;
