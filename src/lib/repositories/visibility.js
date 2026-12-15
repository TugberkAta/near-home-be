const { and, eq, isNull, sql } = require("drizzle-orm");
const { listings, users, userTypes } = require("~root/lib/database/schema");

// Whether customers can find and request a listing. Needs `listings` joined to
// `users` as its provider, so suspending a provider hides all of theirs.
const isVisible = () =>
  and(
    isNull(listings.unpublishedAt),
    isNull(listings.pausedAt),
    isNull(users.suspendedAt),
    eq(
      users.userTypeId,
      sql`(
        SELECT ${userTypes.userTypeId}
        FROM ${userTypes}
        WHERE ${userTypes.userType} = 'provider'
      )`
    )
  );

module.exports = isVisible;
