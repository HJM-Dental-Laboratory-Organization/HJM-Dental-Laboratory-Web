-- Migration: 003_seed_fake_data.sql
-- Description: Seed database with fake/test data
-- Created: 2024-01-20

-- Insert fake clinics
INSERT INTO clinic (clinicName, clinicAddress) VALUES
('Downtown Dental Clinic', '123 Main Street, Downtown'),
('Westside Dental', '456 West Avenue, Westside'),
('Eastside Dental Care', '789 East Boulevard, Eastside'),
('Uptown Dental', '321 North Road, Uptown'),
('Central Dental Hub', '654 Central Plaza, Center'),
('Bright Smile Clinic', '987 Sunny Lane, South'),
('Premier Dental Group', '159 Premier Drive, North'),
('Family Dental Care', '753 Family Road, Midtown'),
('Smile Makers Dental', '852 Smile Street, West'),
('Advanced Dental Center', '456 Tech Boulevard, Downtown');

-- Insert fake clients
INSERT INTO client (clinicID, clientName, contactInfo) VALUES
(1, 'Dr. Smith Dental Practice', 'dr.smith@clinic.com'),
(2, 'Westside Dental Group', 'info@westside.com'),
(3, 'East Dental Associates', 'contact@eastdental.com'),
(4, 'Uptown Smile Center', 'hello@uptownsmile.com'),
(5, 'Central Dental Solutions', 'support@centraldental.com'),
(6, 'Bright Teeth Clinic', 'bright@teethclinic.com'),
(7, 'Premier Dental Services', 'premier@dentalservices.com'),
(8, 'Family Smile Dentistry', 'family@smiledent.com'),
(9, 'Smile Perfect Clinic', 'perfect@smileclinic.com'),
(10, 'Advanced Care Dental', 'advanced@caredentalcom');

-- Insert fake case types
INSERT INTO casetype (caseDescription, completionTime) VALUES
('Full denture upper', 5),
('Partial denture lower', 4),
('Full crown set', 6),
('Bridge 3-unit', 7),
('Inlay restoration', 3),
('Veneer restoration', 4),
('Implant crown', 8),
('Temporary crown', 2);

-- Insert fake technicians
INSERT INTO dentaltechnician (technicianName, email, contactInfo, status) VALUES
('John Martinez', 'john.martinez@lab.com', '555-0001', 'active'),
('Maria Garcia', 'maria.garcia@lab.com', '555-0002', 'active'),
('David Chen', 'david.chen@lab.com', '555-0003', 'active'),
('Sarah Johnson', 'sarah.johnson@lab.com', '555-0004', 'active'),
('Michael Brown', 'michael.brown@lab.com', '555-0005', 'active'),
('Jennifer Lee', 'jennifer.lee@lab.com', '555-0006', 'active'),
('Robert Wilson', 'robert.wilson@lab.com', '555-0007', 'inactive'),
('Emily Davis', 'emily.davis@lab.com', '555-0008', 'active'),
('James Taylor', 'james.taylor@lab.com', '555-0009', 'active'),
('Lisa Anderson', 'lisa.anderson@lab.com', '555-0010', 'active');

-- Insert fake job orders with realistic status distribution
INSERT INTO joborder (clientID, caseID, technicianID, patientName, timeAdded, dateAdded, jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, note) VALUES
(1, 1, 1, 'John Doe', '09:00:00', '2026-01-15', 'accepted', 'Full denture upper', 1, '2026-01-22', 'Standard case'),
(2, 2, 2, 'Jane Smith', '10:30:00', '2026-01-14', 'accepted', 'Partial denture lower', 1, '2026-01-21', 'Expedited'),
(3, 3, 3, 'Bob Johnson', '08:15:00', '2026-01-13', 'in-progress', 'Full crown set', 1, '2026-01-27', 'Rush order'),
(4, 4, 4, 'Alice Williams', '11:00:00', '2026-01-12', 'in-progress', 'Bridge 3-unit', 1, '2026-01-26', 'Complex case'),
(5, 5, 5, 'Charlie Brown', '14:45:00', '2026-01-11', 'new', 'Inlay restoration', 2, '2026-01-25', 'Multiple units'),
(6, 6, 6, 'Diana Prince', '13:20:00', '2026-01-10', 'accepted', 'Veneer restoration', 3, '2026-01-20', 'Cosmetic work'),
(7, 7, 7, 'Edward Norton', '09:30:00', '2026-01-09', 'declined', 'Implant crown', 1, '2026-01-24', 'Quality issue'),
(8, 8, 8, 'Fiona Green', '10:15:00', '2026-01-08', 'new', 'Temporary crown', 2, '2026-01-16', 'Temporary'),
(9, 1, 1, 'George Harris', '15:00:00', '2026-01-07', 'accepted', 'Full denture lower', 1, '2026-01-19', 'Standard'),
(10, 3, 2, 'Helen White', '12:30:00', '2026-01-06', 'in-progress', 'Crown set upper', 1, '2026-01-23', 'High priority');

-- Insert fake job order assignments
INSERT INTO joborderassignment (jobOrderID, technicianID, assignedDate, taskDescription) VALUES
(1, 1, '2026-01-15', 'Take impression and model'),
(2, 2, '2026-01-14', 'Finish partial denture'),
(3, 3, '2026-01-13', 'Start crown fabrication'),
(4, 4, '2026-01-12', 'Bridge wax-up'),
(5, 5, '2026-01-11', 'Inlay prep work'),
(6, 6, '2026-01-10', 'Veneer layering'),
(7, 7, '2026-01-09', 'Implant abutment'),
(8, 8, '2026-01-08', 'Temporary setup'),
(9, 1, '2026-01-07', 'Quality check and delivery'),
(10, 2, '2026-01-06', 'Final adjustment');

-- Insert fake billing
INSERT INTO billing (jobOrderID, totalAmount, billingDate, status) VALUES
(1, 500.00, '2026-01-15', 'pending'),
(2, 350.00, '2026-01-14', 'paid'),
(3, 450.00, '2026-01-13', 'pending'),
(4, 600.00, '2026-01-12', 'paid'),
(5, 200.00, '2026-01-11', 'pending'),
(6, 350.00, '2026-01-10', 'paid'),
(7, 700.00, '2026-01-09', 'pending'),
(8, 150.00, '2026-01-08', 'paid'),
(9, 500.00, '2026-01-07', 'paid'),
(10, 400.00, '2026-01-06', 'pending');

-- Insert fake payments
INSERT INTO payment (billingID, paymentMethod, amountPaid, paymentDate, referenceNumber) VALUES
(2, 'card', 350.00, '2026-01-15', 'REF-20260115-001'),
(4, 'check', 600.00, '2026-01-14', 'CHK-20260114-002'),
(6, 'online', 350.00, '2026-01-13', 'ONLINE-20260113-003'),
(8, 'cash', 150.00, '2026-01-12', 'CASH-20260112-004'),
(9, 'card', 500.00, '2026-01-11', 'REF-20260111-005');

-- Insert fake statement of accounts
INSERT INTO statementofaccount (clientID, paymentDate, totalAmount) VALUES
(1, '2026-01-15', 1850.00),
(2, '2026-01-14', 2100.00),
(3, '2026-01-13', 1650.00),
(4, '2026-01-12', 2500.00),
(5, '2026-01-11', 1200.00),
(6, '2026-01-10', 1900.00),
(7, '2026-01-09', 2200.00),
(8, '2026-01-08', 1400.00),
(9, '2026-01-07', 1800.00),
(10, '2026-01-06', 1600.00);

-- Insert fake admin user
INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES
('admin', 'admin@hjmclinic.com', '$2a$10$LV74A38CeNfbydV9BFZRw.FYn/72ulDJCyjEBLJL6zVNGhRLC7ha.', 'Administrator', 'admin', 'active');
