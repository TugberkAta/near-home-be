DROP TABLE reviews;
DROP TABLE bookings;
DROP TABLE quotes;
DROP TABLE listing_time_slots;
DROP TABLE working_hours;

ALTER TABLE listings DROP COLUMN paused_at;
ALTER TABLE users DROP COLUMN bio;
