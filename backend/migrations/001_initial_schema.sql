-- Migration: 001_initial_schema.sql
-- Description: Create initial database schema
-- Created: 2024-01-20

-- Create clinic table
CREATE TABLE IF NOT EXISTS clinic (
  clinicID INT AUTO_INCREMENT PRIMARY KEY,
  clinicName VARCHAR(50) NOT NULL,
  clinicAddress VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_clinicName (clinicName)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create client table
CREATE TABLE IF NOT EXISTS client (
  clientID INT AUTO_INCREMENT PRIMARY KEY,
  clinicID INT,
  clientName VARCHAR(50) NOT NULL,
  contactInfo VARCHAR(100),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (clinicID) REFERENCES clinic(clinicID) ON DELETE CASCADE,
  INDEX idx_clientName (clientName),
  INDEX idx_clinicID (clinicID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create case type table
CREATE TABLE IF NOT EXISTS casetype (
  caseID INT AUTO_INCREMENT PRIMARY KEY,
  caseDescription TEXT,
  completionTime INT COMMENT 'Completion time in hours',
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_caseDescription (caseDescription(50))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create dental technician table
CREATE TABLE IF NOT EXISTS dentaltechnician (
  technicianID INT AUTO_INCREMENT PRIMARY KEY,
  technicianName VARCHAR(50) NOT NULL,
  email VARCHAR(100),
  contactInfo VARCHAR(11),
  status ENUM('active','inactive') DEFAULT 'active',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_technicianName (technicianName),
  INDEX idx_status (status),
  UNIQUE KEY uk_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create job order table
CREATE TABLE IF NOT EXISTS joborder (
  jobOrderID INT AUTO_INCREMENT PRIMARY KEY,
  clientID INT NOT NULL,
  caseID INT,
  technicianID INT,
  patientName VARCHAR(50),
  timeAdded TIME,
  dateAdded DATE NOT NULL DEFAULT CURDATE(),
  jobOrderStatus ENUM('new','in-progress','completed','cancelled') DEFAULT 'new',
  jobOrderDescription TEXT,
  jobOrderQuantity INT DEFAULT 1,
  dueDate DATE,
  completionDate DATE,
  note TEXT,
  remarks TEXT,
  imgAttachment LONGBLOB,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (clientID) REFERENCES client(clientID) ON DELETE CASCADE,
  FOREIGN KEY (caseID) REFERENCES casetype(caseID) ON DELETE SET NULL,
  FOREIGN KEY (technicianID) REFERENCES dentaltechnician(technicianID) ON DELETE SET NULL,
  INDEX idx_jobOrderStatus (jobOrderStatus),
  INDEX idx_dateAdded (dateAdded),
  INDEX idx_dueDate (dueDate),
  INDEX idx_clientID (clientID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create job order case type junction table
CREATE TABLE IF NOT EXISTS joborder_casetype (
  JobOrder_CaseTypeID INT AUTO_INCREMENT PRIMARY KEY,
  jobOrderID INT NOT NULL,
  caseID INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (jobOrderID) REFERENCES joborder(jobOrderID) ON DELETE CASCADE,
  FOREIGN KEY (caseID) REFERENCES casetype(caseID) ON DELETE CASCADE,
  UNIQUE KEY uk_joborder_case (jobOrderID, caseID),
  INDEX idx_caseID (caseID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create job order assignment table
CREATE TABLE IF NOT EXISTS joborderassignment (
  assignmentID INT AUTO_INCREMENT PRIMARY KEY,
  jobOrderID INT NOT NULL,
  technicianID INT NOT NULL,
  assignedDate DATE NOT NULL DEFAULT CURDATE(),
  taskDescription TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (jobOrderID) REFERENCES joborder(jobOrderID) ON DELETE CASCADE,
  FOREIGN KEY (technicianID) REFERENCES dentaltechnician(technicianID) ON DELETE CASCADE,
  INDEX idx_assignedDate (assignedDate),
  INDEX idx_technicianID (technicianID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create statement of account table
CREATE TABLE IF NOT EXISTS statementofaccount (
  soaID INT AUTO_INCREMENT PRIMARY KEY,
  clientID INT NOT NULL,
  paymentDate DATE,
  totalAmount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (clientID) REFERENCES client(clientID) ON DELETE CASCADE,
  INDEX idx_clientID (clientID),
  INDEX idx_paymentDate (paymentDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create billing table
CREATE TABLE IF NOT EXISTS billing (
  billingID INT AUTO_INCREMENT PRIMARY KEY,
  jobOrderID INT NOT NULL,
  totalAmount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  billingDate DATE NOT NULL DEFAULT CURDATE(),
  paymentDate DATE,
  status ENUM('pending','paid','cancelled') DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (jobOrderID) REFERENCES joborder(jobOrderID) ON DELETE CASCADE,
  INDEX idx_billingDate (billingDate),
  INDEX idx_status (status),
  INDEX idx_jobOrderID (jobOrderID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create payment table
CREATE TABLE IF NOT EXISTS payment (
  paymentID INT AUTO_INCREMENT PRIMARY KEY,
  billingID INT NOT NULL,
  paymentMethod ENUM('cash','card','online','check') DEFAULT 'cash',
  amountPaid DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  paymentDate DATE NOT NULL DEFAULT CURDATE(),
  referenceNumber VARCHAR(100),
  notes TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (billingID) REFERENCES billing(billingID) ON DELETE CASCADE,
  INDEX idx_paymentDate (paymentDate),
  INDEX idx_billingID (billingID),
  UNIQUE KEY uk_referenceNumber (referenceNumber)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create statement of account billing junction table
CREATE TABLE IF NOT EXISTS statementofaccount_billing (
  soa_billingID INT AUTO_INCREMENT PRIMARY KEY,
  billingID INT NOT NULL,
  soaID INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (billingID) REFERENCES billing(billingID) ON DELETE CASCADE,
  FOREIGN KEY (soaID) REFERENCES statementofaccount(soaID) ON DELETE CASCADE,
  UNIQUE KEY uk_soa_billing (billingID, soaID),
  INDEX idx_soaID (soaID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create migrations table to track applied migrations
CREATE TABLE IF NOT EXISTS _migrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  appliedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
