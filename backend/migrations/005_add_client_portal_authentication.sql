-- Migration: 005_add_client_portal_authentication.sql
-- Description: Expand user roles to include client/dentist with clinic/client relationships and seed client credentials
-- Created: 2026-11-04

-- 1. Modify user role enum to support client and dentist roles
ALTER TABLE user 
MODIFY COLUMN role ENUM('admin','manager','technician','staff','client','dentist') DEFAULT 'staff';

-- 2. Update invitation table to also permit inviting client and dentist roles
ALTER TABLE invitation 
MODIFY COLUMN role ENUM('admin','manager','technician','staff','client','dentist') DEFAULT 'staff';

-- 3. Seed dedicated client accounts (password: client123)
-- Dynamically reference valid existing client and clinic records
SET @c1 := (SELECT clientID FROM client ORDER BY clientID ASC LIMIT 1);
SET @c2 := (SELECT clientID FROM client ORDER BY clientID ASC LIMIT 1 OFFSET 1);
SET @cl1 := (SELECT clinicID FROM clinic ORDER BY clinicID ASC LIMIT 1);
SET @cl2 := (SELECT clinicID FROM clinic ORDER BY clinicID ASC LIMIT 1 OFFSET 1);

INSERT INTO user (username, email, password_hash, fullName, role, clientID, clinicID, status) VALUES
('smiledental', 'client@smiledental.com', '$2a$10$fSIxoDX9O4DSt8F.29uChekqgEBtQkzXnAs7WhIqgnAoJ2TXWlS7S', 'Dr. John Doe (Smile Dental)', 'client', @c1, @cl1, 'active'),
('dentist_maria', 'dentist@hjmclinic.com', '$2a$10$fSIxoDX9O4DSt8F.29uChekqgEBtQkzXnAs7WhIqgnAoJ2TXWlS7S', 'Dr. Maria Santos, DMD', 'dentist', @c2, @cl2, 'active')
ON DUPLICATE KEY UPDATE 
  password_hash = VALUES(password_hash),
  role = VALUES(role),
  fullName = VALUES(fullName),
  clientID = VALUES(clientID),
  clinicID = VALUES(clinicID),
  status = VALUES(status);
