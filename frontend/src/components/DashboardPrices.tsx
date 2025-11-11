import React, { useState } from "react";
import { Box } from "@mui/material";
import { useTheme } from "../context/ThemeContext";

interface Product {
  product: string;
  description: string;
  unit: string;
  price: string;
}

const sampleProducts: Product[] = [
  {
    product: "Flexible Denture",
    description: "Full flexible denture a2",
    unit: "pc",
    price: "₱3,500",
  },
  {
    product: "Retainer",
    description: "Invisible retainer",
    unit: "pc",
    price: "₱1,200",
  },
  {
    product: "Plastic Jacket",
    description: "Unit plastic jacket a2",
    unit: "pc",
    price: "₱1,800",
  },
  {
    product: "Flexible Post",
    description: "Post flexible a3.5",
    unit: "pc",
    price: "₱900",
  },
];

const DashboardPrices: React.FC = () => {
  const { darkMode } = useTheme();
  const [products, setProducts] = useState<Product[]>(sampleProducts);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 10;

  const bgColor = darkMode ? "#0f1115" : "#f6f7fb";
  const panelColor = darkMode ? "#171a21" : "#ffffff";
  const panel2Color = darkMode ? "#1d222b" : "#f1f4f9";
  const textColor = darkMode ? "#e7ecf3" : "#101319";
  const borderColor = darkMode ? "#2a2f3a" : "#e5e7eb";
  const mutedColor = darkMode ? "#a8b0bd" : "#4b5563";
  const tableHeaderBg = darkMode ? "#1d222b" : "#f1f4f9";
  const tableRowBg = darkMode ? "#171a21" : "#ffffff";
  const tableRowAltBg = darkMode ? "#0f1115" : "#f1f4f9";

  // Filter and paginate products
  const filteredProducts = products.filter((p) =>
    p.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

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
              Welcome to Price List!
            </p>
            <Box sx={{ display: "flex", gap: "24px", marginTop: "6px" }}>
              <Box>
                <div style={{ fontSize: "13px", color: mutedColor }}>Products</div>
                <b style={{ fontSize: "18px", color: "#2f7dff", fontWeight: 700, display: "block", marginTop: "2px" }}>
                  25
                </b>
              </Box>
              <Box>
                <div style={{ fontSize: "13px", color: mutedColor }}>Updated</div>
                <b style={{ fontSize: "18px", color: "#2f7dff", fontWeight: 700, display: "block", marginTop: "2px" }}>
                  2024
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

      {/* Price List Section */}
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
            Product Prices
          </h3>
          <Box sx={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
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
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#2f7dff";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = borderColor;
              }}
            />
            <span style={{ fontSize: "12px", color: mutedColor, whiteSpace: "nowrap" }}>
              {filteredProducts.length} items
            </span>
          </Box>
        </Box>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: "12px",
          }}
        >
          <thead>
            <tr>
              {["Product", "Description", "Unit", "Price"].map((header) => (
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
            {products.map((product, idx) => (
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
                  {product.product}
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
                  {product.description}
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
                  {product.unit}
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
                  {product.price}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>

      <Box sx={{ marginTop: "16px", color: mutedColor, fontSize: "12px", textAlign: "center" }}>
        © HJM Dental Laboratory · v1.0
      </Box>
    </Box>
  );
};

export default DashboardPrices;
