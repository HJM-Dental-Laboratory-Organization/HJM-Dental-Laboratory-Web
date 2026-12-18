-- Migration: 010_add_soft_delete.sql
-- Description: Add archivedAt soft-delete columns and indexes to joborder and pickup_requests

ALTER TABLE joborder ADD COLUMN archivedAt DATETIME NULL;
ALTER TABLE pickup_requests ADD COLUMN archivedAt DATETIME NULL;

CREATE INDEX idx_joborder_archived ON joborder (archivedAt);
CREATE INDEX idx_pickup_archived ON pickup_requests (archivedAt);
