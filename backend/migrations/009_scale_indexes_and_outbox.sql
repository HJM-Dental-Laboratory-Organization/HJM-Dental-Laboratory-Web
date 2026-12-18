-- Migration: 009_scale_indexes_and_outbox.sql
-- Description: Add composite indexes for scalable queries and email_outbox table for durable retries

CREATE INDEX idx_joborder_client_status ON joborder (clientID, jobOrderStatus);
CREATE INDEX idx_joborder_due_status ON joborder (dueDate, jobOrderStatus);
CREATE INDEX idx_pickup_client_status ON pickup_requests (clientID, status);

CREATE TABLE IF NOT EXISTS email_outbox (
  outboxID INT AUTO_INCREMENT PRIMARY KEY,
  recipient VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  textBody TEXT,
  htmlBody MEDIUMTEXT,
  status ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
  attempts INT DEFAULT 0,
  lastError TEXT,
  nextAttemptAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sentAt DATETIME NULL,
  INDEX idx_outbox_pending (status, nextAttemptAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
