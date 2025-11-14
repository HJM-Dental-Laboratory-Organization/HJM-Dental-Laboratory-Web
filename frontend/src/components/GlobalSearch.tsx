import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { globalSearch } from "../services/api";
import { JobOrder, Clinic, Client } from "../types/api";
import { Search, X } from "lucide-react";

interface SearchResult {
  type: "case" | "clinic" | "client";
  id: number;
  title: string;
  subtitle?: string;
  path: string;
}

interface GlobalSearchProps {
  darkMode: boolean;
  borderColor: string;
  textColor: string;
  mutedColor: string;
  panelColor: string;
}

export default function GlobalSearch({
  darkMode,
  borderColor,
  textColor,
  mutedColor,
  panelColor,
}: GlobalSearchProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim().length > 0) {
        performSearch(query);
      } else {
        setResults([]);
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const performSearch = async (searchQuery: string) => {
    setIsLoading(true);
    try {
      const data = await globalSearch(searchQuery.toLowerCase());

      const formattedResults: SearchResult[] = [];

      // Add cases
      if (data.cases && Array.isArray(data.cases)) {
        data.cases.forEach((jobOrder: JobOrder) => {
          formattedResults.push({
            type: "case",
            id: jobOrder.jobOrderID || 0,
            title: `Case #${jobOrder.caseID || "N/A"}`,
            subtitle: `Patient: ${jobOrder.patientName || "Unknown"}`,
            path: `/in`, // Navigate to In-Cases page
          });
        });
      }

      // Add clinics
      if (data.clinics && Array.isArray(data.clinics)) {
        data.clinics.forEach((clinic: Clinic) => {
          formattedResults.push({
            type: "clinic",
            id: clinic.clinicID || 0,
            title: clinic.clinicName || "Unknown Clinic",
            subtitle: clinic.clinicAddress || undefined,
            path: `/in`, // Navigate to In-Cases (filtered by clinic)
          });
        });
      }

      // Add clients
      if (data.clients && Array.isArray(data.clients)) {
        data.clients.forEach((client: Client) => {
          formattedResults.push({
            type: "client",
            id: client.clientID || 0,
            title: client.clientName || "Unknown Client",
            subtitle: client.contactInfo || undefined,
            path: `/in`, // Navigate to In-Cases (filtered by client)
          });
        });
      }

      setResults(formattedResults);
      setShowDropdown(formattedResults.length > 0);
      setSelectedIndex(-1);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (result: SearchResult) => {
    navigate(result.path);
    setQuery("");
    setShowDropdown(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
        break;
      case "Escape":
        e.preventDefault();
        setShowDropdown(false);
        setSelectedIndex(-1);
        break;
      default:
        break;
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Group results by type
  const groupedResults = {
    cases: results.filter((r) => r.type === "case"),
    clinics: results.filter((r) => r.type === "clinic"),
    clients: results.filter((r) => r.type === "client"),
  };

  const getCategoryLabel = (type: "case" | "clinic" | "client") => {
    switch (type) {
      case "case":
        return "Cases";
      case "clinic":
        return "Clinics";
      case "client":
        return "Patients";
      default:
        return type;
    }
  };

  return (
    <div
      style={{
        position: "relative",
        width: "380px",
        maxWidth: "48vw",
      }}
      title="Press '/' to focus search. Searches cases, clinics, and patients"
      ref={dropdownRef}
    >
      <input
        ref={inputRef}
        type="search"
        placeholder="Search cases, clinics, patients... (press '/')"
        className="topbar-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => query.trim().length > 0 && setShowDropdown(true)}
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
          boxSizing: "border-box",
        }}
        onBlur={(e) => {
          if (!e.currentTarget.value) {
            setTimeout(() => setShowDropdown(false), 100);
          }
        }}
      />

      {/* Search Icon */}
      <span
        style={{
          position: "absolute",
          left: "12px",
          top: "50%",
          transform: "translateY(-50%)",
          opacity: 0.7,
          fontSize: "16px",
          pointerEvents: "none",
        }}
      >
        🔎
      </span>

      {/* Keyboard Hint */}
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
          pointerEvents: "none",
        }}
      >
        /
      </span>

      {/* Search Results Dropdown */}
      {showDropdown && results.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: "8px",
            backgroundColor: panelColor,
            border: `2px solid ${borderColor}`,
            borderRadius: "12px",
            boxShadow: darkMode
              ? "0 10px 40px rgba(0,0,0,0.4)"
              : "0 10px 40px rgba(0,0,0,0.1)",
            maxHeight: "400px",
            overflowY: "auto",
            zIndex: 100,
          }}
        >
          {Object.entries(groupedResults).map(([type, items]) => {
            if (items.length === 0) return null;

            return (
              <div key={type}>
                {/* Category Header */}
                <div
                  style={{
                    padding: "12px 16px 8px 16px",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: mutedColor,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    borderBottom: `1px solid ${borderColor}`,
                  }}
                >
                  {getCategoryLabel(type as "case" | "clinic" | "client")}
                </div>

                {/* Category Items */}
                {items.map((result, index) => {
                  const globalIndex = results.indexOf(result);
                  const isSelected = selectedIndex === globalIndex;

                  return (
                    <div
                      key={`${result.type}-${result.id}`}
                      onClick={() => handleSelect(result)}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                      style={{
                        padding: "12px 16px",
                        cursor: "pointer",
                        backgroundColor: isSelected
                          ? darkMode
                            ? "#2a3545"
                            : "#e8f4ff"
                          : "transparent",
                        borderBottom: `1px solid ${borderColor}`,
                        transition: "background-color 0.15s",
                        "&:hover": {
                          backgroundColor: darkMode
                            ? "#2a3545"
                            : "#e8f4ff",
                        },
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.backgroundColor =
                          darkMode ? "#2a3545" : "#e8f4ff";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.backgroundColor =
                          isSelected
                            ? darkMode
                              ? "#2a3545"
                              : "#e8f4ff"
                            : "transparent";
                      }}
                    >
                      <div
                        style={{
                          fontSize: "15px",
                          fontWeight: 500,
                          color: textColor,
                          marginBottom: result.subtitle ? "4px" : "0",
                        }}
                      >
                        {result.title}
                      </div>
                      {result.subtitle && (
                        <div
                          style={{
                            fontSize: "13px",
                            color: mutedColor,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {result.subtitle}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* No Results Message */}
          {results.length === 0 && !isLoading && (
            <div
              style={{
                padding: "24px 16px",
                textAlign: "center",
                color: mutedColor,
                fontSize: "14px",
              }}
            >
              No results found
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div
              style={{
                padding: "24px 16px",
                textAlign: "center",
                color: mutedColor,
                fontSize: "14px",
              }}
            >
              Searching...
            </div>
          )}
        </div>
      )}

      {/* No Results for Non-empty Query */}
      {!showDropdown && query.trim().length > 0 && results.length === 0 && !isLoading && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: "8px",
            backgroundColor: panelColor,
            border: `2px solid ${borderColor}`,
            borderRadius: "12px",
            padding: "16px",
            textAlign: "center",
            color: mutedColor,
            fontSize: "14px",
            zIndex: 100,
          }}
        >
          No results found for "{query}"
        </div>
      )}
    </div>
  );
}
