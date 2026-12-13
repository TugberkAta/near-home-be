const { sql } = require("~root/lib/database");

// Whether customers can find and request a listing. Needs `listings` joined to
// `users` as its provider, so suspending a provider hides all of theirs.
const isVisible = () => sql`(
    listings.unpublished_at IS NULL
    AND listings.paused_at IS NULL
    AND users.suspended_at IS NULL
    AND users.user_type_id = (
      SELECT user_type_id FROM user_types WHERE user_type = 'provider'
    )
  )`;

module.exports = isVisible;
