-- Migration: 004_add_job_order_statuses.sql
-- Description: Add accepted and declined statuses to joborder table
-- Created: 2026-01-20

ALTER TABLE joborder 
MODIFY COLUMN jobOrderStatus ENUM('new','in-progress','completed','cancelled','accepted','declined') DEFAULT 'new';
