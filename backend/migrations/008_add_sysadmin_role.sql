-- Migration: 008_add_sysadmin_role.sql
-- Description: Add sysadmin role to user and invitation role enums

ALTER TABLE user
MODIFY COLUMN role ENUM('sysadmin','admin','manager','technician','staff','client','dentist') DEFAULT 'staff';

ALTER TABLE invitation
MODIFY COLUMN role ENUM('sysadmin','admin','manager','technician','staff','client','dentist') DEFAULT 'staff';
