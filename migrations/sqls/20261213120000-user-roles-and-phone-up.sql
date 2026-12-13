ALTER TABLE users ADD COLUMN phone_number VARCHAR(20) NULL AFTER email;

-- Existing databases only: on a fresh one user_types is still empty here and
-- seed-data.sql, which runs after the migrations, creates all three roles.
UPDATE user_types SET user_type = 'customer' WHERE user_type = 'user';

INSERT INTO user_types (user_type)
SELECT 'provider' FROM user_types WHERE user_type = 'customer';
