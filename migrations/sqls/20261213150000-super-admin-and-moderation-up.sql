-- Suspended users keep their records but cannot sign in or use the API
ALTER TABLE users ADD COLUMN suspended_at DATETIME NULL AFTER user_type_id;

-- Existing databases only; seed-data.sql creates the roles on a fresh one
INSERT INTO user_types (user_type)
SELECT 'super_admin' FROM user_types WHERE user_type = 'admin';

CREATE TABLE listings(
  listing_id int AUTO_INCREMENT PRIMARY KEY,
  provider_id int NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  trade VARCHAR(50) NOT NULL,
  area VARCHAR(100) NOT NULL,
  price_guide VARCHAR(100) NOT NULL,
  -- set when a moderator hides the listing; rows are never deleted
  unpublished_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (provider_id) REFERENCES users(user_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE listing_reports(
  listing_report_id int AUTO_INCREMENT PRIMARY KEY,
  listing_id int NOT NULL,
  reporter_id int NOT NULL,
  reason VARCHAR(500) NOT NULL,
  status ENUM('open', 'dismissed', 'actioned') NOT NULL DEFAULT 'open',
  resolved_by int NULL,
  resolved_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listing_id) REFERENCES listings(listing_id),
  FOREIGN KEY (reporter_id) REFERENCES users(user_id),
  FOREIGN KEY (resolved_by) REFERENCES users(user_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;
