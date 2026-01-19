-- Migration: 002_add_user_authentication.sql
-- Description: Add user authentication tables for admin and staff
-- Created: 2024-01-20

-- Create users table
CREATE TABLE IF NOT EXISTS user (
  userID INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  fullName VARCHAR(100),
  role ENUM('admin','manager','technician','staff') DEFAULT 'staff',
  status ENUM('active','inactive','suspended') DEFAULT 'active',
  lastLogin DATETIME,
  passwordResetToken VARCHAR(255),
  passwordResetExpires DATETIME,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create invitation table for onboarding
CREATE TABLE IF NOT EXISTS invitation (
  invitationID INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  role ENUM('admin','manager','technician','staff') DEFAULT 'staff',
  status ENUM('pending','accepted','declined','expired') DEFAULT 'pending',
  expiresAt DATETIME NOT NULL,
  acceptedAt DATETIME,
  acceptedBy INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (acceptedBy) REFERENCES user(userID) ON DELETE SET NULL,
  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_expiresAt (expiresAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create password reset table
CREATE TABLE IF NOT EXISTS password_reset (
  resetID INT AUTO_INCREMENT PRIMARY KEY,
  userID INT NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  expiresAt DATETIME NOT NULL,
  usedAt DATETIME,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userID) REFERENCES user(userID) ON DELETE CASCADE,
  INDEX idx_token (token),
  INDEX idx_userID (userID),
  INDEX idx_expiresAt (expiresAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create activity log table
CREATE TABLE IF NOT EXISTS activity_log (
  logID INT AUTO_INCREMENT PRIMARY KEY,
  userID INT,
  action VARCHAR(100) NOT NULL,
  tableName VARCHAR(50),
  recordID INT,
  description TEXT,
  changes JSON,
  ipAddress VARCHAR(45),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userID) REFERENCES user(userID) ON DELETE SET NULL,
  INDEX idx_userID (userID),
  INDEX idx_action (action),
  INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
