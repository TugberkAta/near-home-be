-- Sample data for local development. Safe to run again: it empties every table
-- first, so anything added since the last run is lost.
USE `near_home_be_db`;

-- `xx run` looks for this row and seeds only when it is missing
DELETE FROM `migrations` WHERE name = "/20211107064324-seed-data";
INSERT INTO `migrations` (name, run_on)
VALUES ("/20211107064324-seed-data", "20211107064324");

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE notifications;
TRUNCATE reviews;
TRUNCATE bookings;
TRUNCATE quotes;
TRUNCATE listing_reports;
TRUNCATE listing_time_slots;
TRUNCATE working_hours;
TRUNCATE listings;
TRUNCATE password_recovery_requests;
TRUNCATE users;
TRUNCATE user_types;
SET FOREIGN_KEY_CHECKS = 1;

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

UPDATE users SET bio = "Plumber and electrician for small homes and flats." WHERE user_id = 3;

INSERT INTO users (user_id, first_name, last_name, email, phone_number, bio, password, user_type_id, created_at)
VALUES
  (5, "Priya", "Shah", "priya@example.com", "+1 555 0102", "Certified electrician. Lighting, sockets and safety checks.", SHA2(CONCAT("password","SECRET_SALT"), 224), 3, "2020-11-20 12:00:00"),
  (6, "Omar", "Reyes", "omar@example.com", "+1 555 0103", "Family plumbing business, two vans.", SHA2(CONCAT("password","SECRET_SALT"), 224), 3, "2020-11-20 12:00:00"),
  (7, "Lena", "Koch", "lena@example.com", "+1 555 0104", "Painting, flooring and furniture assembly.", SHA2(CONCAT("password","SECRET_SALT"), 224), 3, "2020-11-20 12:00:00");

INSERT INTO listings (listing_id, provider_id, title, description, trade, area, price_guide)
VALUES
  (4, 5, "Lighting installation", "Ceiling lights, dimmers and outdoor lamps.", "electrical", "Downtown", "From $45 per light"),
  (5, 5, "Electrical safety check", "Full check of wiring and sockets, with a written report.", "electrical", "Hillside", "$120 fixed"),
  (6, 6, "Bathroom plumbing", "Showers, toilets and taps, fitted or replaced.", "plumbing", "Riverside", "$55 per hour"),
  (7, 6, "Boiler service", "Yearly service and small repairs.", "plumbing", "Downtown", "$90 fixed"),
  (8, 7, "Interior painting", "Walls, ceilings and trim. Paint included.", "home-maintenance", "Hillside", "From $200 per room"),
  (9, 7, "Furniture assembly", "Flat-pack furniture put together and fixed to the wall.", "home-maintenance", "Riverside", "$30 per hour");

-- Enough listings for search to have a second page
INSERT INTO listings (listing_id, provider_id, title, description, trade, area, price_guide)
VALUES
  (10, 5, "Socket replacement", "Broken or loose sockets replaced and tested.", "electrical", "Riverside", "$40 per socket"),
  (11, 5, "Fuse box upgrade", "Old fuse boxes replaced with modern breakers.", "electrical", "Downtown", "From $350"),
  (12, 5, "Outdoor lighting", "Garden, path and porch lights, with timers.", "electrical", "Lakeside", "From $60 per light"),
  (13, 5, "Doorbell and intercom", "Wired and video doorbells, fitted and set up.", "electrical", "Hillside", "$75 fixed"),
  (14, 5, "Electric oven connection", "Ovens and hobs connected safely.", "electrical", "Riverside", "$85 fixed"),
  (15, 6, "Blocked drain clearing", "Kitchen, shower and outdoor drains cleared.", "plumbing", "Hillside", "From $70 per visit"),
  (16, 6, "Washing machine connection", "Washing machines and dishwashers connected.", "plumbing", "Riverside", "$50 fixed"),
  (17, 6, "Radiator repair", "Cold or leaking radiators repaired or replaced.", "plumbing", "Lakeside", "$60 per hour"),
  (18, 6, "Kitchen sink fitting", "New sinks and taps, with the old ones removed.", "plumbing", "Downtown", "From $110"),
  (19, 6, "Water heater replacement", "Old tanks removed and new ones fitted.", "plumbing", "Hillside", "Quote after a visit"),
  (20, 6, "Toilet repair", "Running, leaking or blocked toilets fixed.", "plumbing", "Lakeside", "From $55 per visit"),
  (21, 7, "Exterior painting", "Doors, fences and outside walls.", "home-maintenance", "Lakeside", "From $300"),
  (22, 7, "Laminate flooring", "Laminate floors laid, with edging.", "home-maintenance", "Downtown", "$25 per square metre"),
  (23, 7, "Wall tiling", "Kitchen and bathroom tiles, with grouting.", "home-maintenance", "Riverside", "$40 per square metre"),
  (24, 7, "Curtain and blind fitting", "Rails, curtains and blinds put up level.", "home-maintenance", "Hillside", "$30 per window"),
  (25, 7, "Door repair", "Sticking doors, hinges, handles and locks.", "home-maintenance", "Downtown", "From $45"),
  (26, 7, "Garden fence repair", "Broken panels and posts replaced.", "home-maintenance", "Lakeside", "$35 per hour");

-- Monday to Friday for everyone, plus Saturday mornings for Omar
INSERT INTO working_hours (provider_id, weekday, opens_at, closes_at)
SELECT user_id, days.weekday, "08:00", "18:00"
FROM users
JOIN (SELECT 0 AS weekday UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4) AS days
WHERE user_type_id = 3;
INSERT INTO working_hours (provider_id, weekday, opens_at, closes_at)
VALUES (6, 5, "09:00", "13:00");

INSERT INTO listing_time_slots (listing_id, weekday, opens_at, closes_at)
SELECT listing_id, weekday, opens_at, closes_at
FROM listings
JOIN working_hours ON working_hours.provider_id = listings.provider_id;

-- Two past visits, one next Monday and one open request for that Tuesday
SET @monday = CURDATE() + INTERVAL 7 - WEEKDAY(CURDATE()) DAY;

INSERT INTO quotes (quote_id, listing_id, customer_id, message, starts_at, ends_at, status, price, provider_message, answered_at)
VALUES
  (1, 1, 2, "The kitchen tap drips all night.", @monday - INTERVAL 28 DAY + INTERVAL 10 HOUR, @monday - INTERVAL 28 DAY + INTERVAL 11 HOUR, "accepted", 60, "Parts included.", NOW()),
  (2, 3, 2, "Two shelves to put up in the hall.", @monday - INTERVAL 21 DAY + INTERVAL 14 HOUR, @monday - INTERVAL 21 DAY + INTERVAL 16 HOUR, "accepted", 70, "", NOW()),
  (3, 1, 2, "The shower drain is blocked.", @monday + INTERVAL 10 HOUR, @monday + INTERVAL 12 HOUR, "accepted", 85, "I will bring a drain camera.", NOW()),
  (4, 2, 2, "New sockets in the living room.", @monday + INTERVAL 33 HOUR, @monday + INTERVAL 36 HOUR, "requested", NULL, NULL, NULL);

INSERT INTO bookings (booking_id, quote_id, provider_id, customer_id, starts_at, ends_at, status, closed_at)
SELECT
  quote_id, quote_id, 3, customer_id, starts_at, ends_at,
  IF(quote_id = 3, "confirmed", "completed"),
  IF(quote_id = 3, NULL, ends_at)
FROM quotes
WHERE status = "accepted";

INSERT INTO reviews (booking_id, rating, comment)
VALUES (1, 4, "Fixed quickly and left the kitchen clean.");

INSERT INTO listing_reports (listing_report_id, listing_id, reporter_id, reason)
VALUES
  (1, 2, 2, "The price on site was much higher than the listing said."),
  (2, 2, 2, "The listing claims a certification the provider could not show."),
  (3, 3, 2, "The area shown is wrong.");

INSERT INTO notifications (user_id, actor_id, type, listing_id, read_at, created_at)
VALUES
  (2, 3, "quote_accepted", 3, NOW(), NOW() - INTERVAL 3 DAY),
  (2, 3, "booking_completed", 3, NULL, NOW() - INTERVAL 2 DAY),
  (2, 3, "quote_accepted", 1, NULL, NOW() - INTERVAL 1 DAY),
  (3, 2, "review_received", 1, NOW(), NOW() - INTERVAL 3 DAY),
  (3, 2, "quote_requested", 1, NULL, NOW() - INTERVAL 1 DAY),
  (3, 2, "quote_requested", 2, NULL, NOW() - INTERVAL 2 HOUR);
INSERT INTO notifications (user_id, actor_id, type, listing_id)
SELECT users.user_id, reporter_id, "listing_reported", listing_id
FROM listing_reports
JOIN users ON users.user_type_id IN (1, 4)
ORDER BY listing_report_id;

INSERT INTO password_recovery_requests(shortcode,requested_email,expiry_date,created_at)
VALUES ("321","ahmet@akinsql.com","2020-09-20 12:30:00","2022-01-03 12:30:00");
