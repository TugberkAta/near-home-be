-- Providers fall back to the single non-admin role
UPDATE users
SET user_type_id = (SELECT user_type_id FROM user_types WHERE user_type = 'customer')
WHERE user_type_id = (SELECT user_type_id FROM user_types WHERE user_type = 'provider');

DELETE FROM user_types WHERE user_type = 'provider';

UPDATE user_types SET user_type = 'user' WHERE user_type = 'customer';

ALTER TABLE users DROP COLUMN phone_number;
