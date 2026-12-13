ALTER TABLE users ADD COLUMN bio VARCHAR(1000) NULL AFTER phone_number;

-- set by the provider; unpublished_at stays the moderators' switch
ALTER TABLE listings ADD COLUMN paused_at DATETIME NULL AFTER unpublished_at;

-- weekday: 0 is Monday, as in MySQL's WEEKDAY()
CREATE TABLE working_hours(
  provider_id int NOT NULL,
  weekday TINYINT NOT NULL,
  opens_at TIME NOT NULL,
  closes_at TIME NOT NULL,
  PRIMARY KEY (provider_id, weekday),
  FOREIGN KEY (provider_id) REFERENCES users(user_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE listing_time_slots(
  listing_id int NOT NULL,
  weekday TINYINT NOT NULL,
  opens_at TIME NOT NULL,
  closes_at TIME NOT NULL,
  PRIMARY KEY (listing_id, weekday),
  FOREIGN KEY (listing_id) REFERENCES listings(listing_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

-- starts_at and ends_at are local times, like the weekly hours
CREATE TABLE quotes(
  quote_id int AUTO_INCREMENT PRIMARY KEY,
  listing_id int NOT NULL,
  customer_id int NOT NULL,
  message VARCHAR(1000) NOT NULL,
  starts_at DATETIME NOT NULL,
  ends_at DATETIME NOT NULL,
  status ENUM('requested', 'accepted', 'declined') NOT NULL DEFAULT 'requested',
  -- the provider's answer
  price DECIMAL(10, 2) NULL,
  provider_message VARCHAR(1000) NULL,
  answered_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listing_id) REFERENCES listings(listing_id),
  FOREIGN KEY (customer_id) REFERENCES users(user_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE bookings(
  booking_id int AUTO_INCREMENT PRIMARY KEY,
  quote_id int NOT NULL UNIQUE,
  provider_id int NOT NULL,
  customer_id int NOT NULL,
  starts_at DATETIME NOT NULL,
  ends_at DATETIME NOT NULL,
  status ENUM('confirmed', 'completed', 'cancelled') NOT NULL DEFAULT 'confirmed',
  cancelled_by int NULL,
  closed_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  -- for the overlap check
  INDEX provider_schedule (provider_id, status, starts_at),
  FOREIGN KEY (quote_id) REFERENCES quotes(quote_id),
  FOREIGN KEY (provider_id) REFERENCES users(user_id),
  FOREIGN KEY (customer_id) REFERENCES users(user_id),
  FOREIGN KEY (cancelled_by) REFERENCES users(user_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;

-- one review per booking
CREATE TABLE reviews(
  review_id int AUTO_INCREMENT PRIMARY KEY,
  booking_id int NOT NULL UNIQUE,
  rating TINYINT NOT NULL,
  comment VARCHAR(1000) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE utf8mb4_unicode_ci;
