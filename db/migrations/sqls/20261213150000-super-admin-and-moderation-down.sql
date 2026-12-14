DROP TABLE listing_reports;
DROP TABLE listings;

-- Super admins fall back to administrators
UPDATE users
SET user_type_id = (SELECT user_type_id FROM user_types WHERE user_type = 'admin')
WHERE user_type_id = (SELECT user_type_id FROM user_types WHERE user_type = 'super_admin');

DELETE FROM user_types WHERE user_type = 'super_admin';

ALTER TABLE users DROP COLUMN suspended_at;
