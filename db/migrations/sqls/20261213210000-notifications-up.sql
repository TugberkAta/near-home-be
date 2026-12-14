-- No foreign keys to users: they would lock user rows, and accepting a quote
-- already locks the provider's, so the two could deadlock.
CREATE TABLE notifications(
  notification_id int AUTO_INCREMENT PRIMARY KEY,
  user_id int NOT NULL,
  -- who did it; empty for moderators, who stay anonymous
  actor_id int NULL,
  type ENUM(
    'quote_requested',
    'quote_accepted',
    'quote_declined',
    'booking_cancelled',
    'booking_completed',
    'review_received',
    'listing_reported',
    'listing_unpublished',
    'listing_republished'
  ) NOT NULL,
  listing_id int NOT NULL,
  read_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX user_notifications (user_id, read_at),
  FOREIGN KEY (listing_id) REFERENCES listings(listing_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;
