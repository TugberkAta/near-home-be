/* Initialize DB with some seed data */
USE `near_home_be_db`;

-- DONT MODIFY THIS MIGRATION
-- it is used by Xest local development pipeline
INSERT INTO `migrations` (
  name,
  run_on
) VALUES (
  "/20211107064324-seed-data",
  "20211107064324"
);

-- YOU CAN MODIFY BELOW THIS LINE
INSERT INTO user_types (user_type_id, user_type)
VALUES (1, "admin");
INSERT INTO user_types (user_type_id, user_type)
VALUES (2, "customer");
INSERT INTO user_types (user_type_id, user_type)
VALUES (3, "provider");
INSERT INTO user_types (user_type_id, user_type)
VALUES (4, "super_admin");

INSERT INTO users (user_id, first_name, last_name, email, phone_number, password, user_type_id, created_at)
VALUES (1, "Ahmet", "Akinsql", "ahmet@akinsql.com", NULL, SHA2(CONCAT("password","SECRET_SALT"), 224), 1, "2020-11-20 12:00:00");
INSERT INTO users (user_id, first_name, last_name, email, phone_number, password, user_type_id, created_at)
VALUES (2, "Joe", "Bloggs","joebloggs@gmail.com", "+1 555 0100", SHA2(CONCAT("password","SECRET_SALT"), 224), 2, "2020-11-20 12:00:00");
INSERT INTO users (user_id, first_name, last_name, email, phone_number, password, user_type_id, created_at)
VALUES (3, "Jim", "Bloggs" , "jimbloggs@yahoo.com", "+1 555 0101", SHA2(CONCAT("password","SECRET_SALT"), 224), 3, "2020-11-20 12:00:00");

INSERT INTO users (user_id, first_name, last_name, email, phone_number, password, user_type_id, created_at)
VALUES (4, "Sam", "Super", "superadmin@example.com", NULL, SHA2(CONCAT("password","SECRET_SALT"), 224), 4, "2020-11-20 12:00:00");

INSERT INTO listings (listing_id, provider_id, title, description, trade, area, price_guide)
VALUES
  (1, 3, "Emergency leak repair", "Burst pipes, leaking taps and blocked drains.", "plumbing", "Downtown", "From $60 per visit"),
  (2, 3, "Home rewiring", "Full and partial rewiring, with a safety check.", "electrical", "Riverside", "Quote after a visit"),
  (3, 3, "General home repairs", "Doors, shelves, painting and small fixes.", "home-maintenance", "Downtown", "$35 per hour");

INSERT INTO listing_reports (listing_report_id, listing_id, reporter_id, reason)
VALUES
  (1, 2, 2, "The price on site was much higher than the listing said."),
  (2, 2, 2, "The listing claims a certification the provider could not show."),
  (3, 3, 2, "The area shown is wrong.");

INSERT INTO password_recovery_requests(shortcode,requested_email,expiry_date,created_at)
VALUES ("321","ahmet@akinsql.com","2020-09-20 12:30:00","2022-01-03 12:30:00");