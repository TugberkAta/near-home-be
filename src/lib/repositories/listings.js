const { and, asc, count, desc, eq, inArray, sql } = require("drizzle-orm");
const { alias } = require("drizzle-orm/mysql-core");
const { PAGE_SIZE } = require("~root/constants/moderation");
const { getOrm } = require("~root/lib/database");
const {
  listings,
  listingTimeSlots,
  users,
  workingHours
} = require("~root/lib/database/schema");
const isVisible = require("./visibility");

// Functions that can be part of a transaction take the `orm` that
// inTransaction gives; without one they run on their own.

const providerName = sql`CONCAT_WS(' ', ${users.firstName}, ${users.lastName})`;

// FR-3.2: always computed from the reviews, like the provider page's own
// figures in actions/providers. Adding 0E0 makes the driver return a number.
const averageRating = sql`(
  SELECT ROUND(AVG(rating), 1) + 0E0
  FROM reviews
  JOIN bookings ON bookings.booking_id = reviews.booking_id
  WHERE bookings.provider_id = ${users.userId}
)`;
const reviewCount = sql`(
  SELECT COUNT(*)
  FROM reviews
  JOIN bookings ON bookings.booking_id = reviews.booking_id
  WHERE bookings.provider_id = ${users.userId}
)`;

const selectPublic = () =>
  getOrm()
    .select({
      listingId: listings.listingId,
      providerId: listings.providerId,
      title: listings.title,
      description: listings.description,
      trade: listings.trade,
      area: listings.area,
      priceGuide: listings.priceGuide,
      providerName: providerName.as("provider_name"),
      averageRating: averageRating.as("average_rating"),
      reviewCount: reviewCount.as("review_count")
    })
    .from(listings)
    .innerJoin(users, eq(users.userId, listings.providerId));

const countWhere = async filter => {
  const [{ total }] = await getOrm()
    .select({ total: count() })
    .from(listings)
    .innerJoin(users, eq(users.userId, listings.providerId))
    .where(filter);
  return total;
};

// A null trade and an empty area match every listing
const searchFilter = ({ trade, area }) =>
  and(
    isVisible(),
    trade ? eq(listings.trade, trade) : undefined,
    sql`LOCATE(${area}, ${listings.area}) > 0`
  );

const search = ({ page, ...filters }) =>
  selectPublic()
    .where(searchFilter(filters))
    .orderBy(
      sql`average_rating DESC`,
      sql`review_count DESC`,
      desc(listings.listingId)
    )
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

const countSearch = filters => countWhere(searchFilter(filters));

const findVisible = async ({ listingId }) => {
  const [listing] = await selectPublic().where(
    and(eq(listings.listingId, listingId), isVisible())
  );
  return listing || null;
};

const listVisibleByProvider = ({ providerId }) =>
  selectPublic()
    .where(and(eq(listings.providerId, providerId), isVisible()))
    .orderBy(desc(listings.listingId));

// Everything a provider has, hidden listings included
const listOwn = ({ providerId }) =>
  getOrm()
    .select({
      listingId: listings.listingId,
      title: listings.title,
      description: listings.description,
      trade: listings.trade,
      area: listings.area,
      priceGuide: listings.priceGuide,
      pausedAt: listings.pausedAt,
      unpublishedAt: listings.unpublishedAt
    })
    .from(listings)
    .where(eq(listings.providerId, providerId))
    .orderBy(desc(listings.listingId));

// "published" is what customers see; "hidden" is paused by its provider, or
// the provider is suspended. A null status matches every listing.
const statusFilter = status => {
  if (status === "published") return isVisible();
  if (status === "unpublished")
    return sql`${listings.unpublishedAt} IS NOT NULL`;
  if (status === "hidden") {
    return sql`${listings.unpublishedAt} IS NULL AND NOT (${isVisible()})`;
  }
  return undefined;
};

const moderationFilter = ({ search: term, status }) =>
  and(
    statusFilter(status),
    sql`LOCATE(
      ${term},
      CONCAT_WS(
        ' ', ${listings.title}, ${listings.area},
        ${users.firstName}, ${users.lastName}
      )
    ) > 0`
  );

const listForModeration = ({ page, ...filters }) =>
  getOrm()
    .select({
      listingId: listings.listingId,
      title: listings.title,
      trade: listings.trade,
      area: listings.area,
      priceGuide: listings.priceGuide,
      unpublishedAt: listings.unpublishedAt,
      isVisible: sql`(${isVisible()})`.as("is_visible"),
      createdAt: listings.createdAt,
      providerName: providerName.as("provider_name"),
      openReports: sql`(
        SELECT COUNT(*)
        FROM listing_reports
        WHERE listing_reports.listing_id = ${listings.listingId}
        AND listing_reports.status = 'open'
      )`.as("open_reports")
    })
    .from(listings)
    .innerJoin(users, eq(users.userId, listings.providerId))
    .where(moderationFilter(filters))
    .orderBy(desc(listings.createdAt), desc(listings.listingId))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

const countForModeration = filters => countWhere(moderationFilter(filters));

const countByTrade = () =>
  getOrm()
    .select({
      trade: listings.trade,
      total: sql`COUNT(*)`.as("total"),
      published: sql`COUNT(IF(${isVisible()}, 1, NULL))`,
      unpublished: count(listings.unpublishedAt)
    })
    .from(listings)
    .innerJoin(users, eq(users.userId, listings.providerId))
    .groupBy(listings.trade)
    .orderBy(sql`total DESC`, asc(listings.trade));

const insert = async ({ orm = getOrm(), providerId, listing }) => {
  const { title, description, trade, area, priceGuide } = listing;
  const [{ insertId }] = await orm
    .insert(listings)
    .values({ providerId, title, description, trade, area, priceGuide });
  return insertId;
};

// The two updates only change the provider's own listing, and return whether
// there was one
const isOwn = ({ providerId, listingId }) =>
  and(eq(listings.listingId, listingId), eq(listings.providerId, providerId));

const update = async ({ orm = getOrm(), providerId, listingId, listing }) => {
  const { title, description, trade, area, priceGuide } = listing;
  const [{ affectedRows }] = await orm
    .update(listings)
    .set({ title, description, trade, area, priceGuide })
    .where(isOwn({ providerId, listingId }));
  return affectedRows > 0;
};

const setPaused = async ({ providerId, listingId, isPaused }) => {
  const [{ affectedRows }] = await getOrm()
    .update(listings)
    .set({ pausedAt: isPaused ? sql`NOW()` : null })
    .where(isOwn({ providerId, listingId }));
  return affectedRows > 0;
};

const replaceTimeSlots = async ({ orm = getOrm(), listingId, timeSlots }) => {
  await orm
    .delete(listingTimeSlots)
    .where(eq(listingTimeSlots.listingId, listingId));
  await orm.insert(listingTimeSlots).values(
    timeSlots.map(({ weekday, opensAt, closesAt }) => ({
      listingId,
      weekday,
      opensAt,
      closesAt
    }))
  );
};

const hoursAndMinutes = value => sql`TIME_FORMAT(${value}, '%H:%i')`;

// The weekly slots as the provider entered them
const listTimeSlots = ({ listingIds }) =>
  getOrm()
    .select({
      listingId: listingTimeSlots.listingId,
      weekday: listingTimeSlots.weekday,
      opensAt: hoursAndMinutes(listingTimeSlots.opensAt),
      closesAt: hoursAndMinutes(listingTimeSlots.closesAt)
    })
    .from(listingTimeSlots)
    .where(inArray(listingTimeSlots.listingId, listingIds))
    .orderBy(asc(listingTimeSlots.weekday));

// When a listing can be booked: its own weekly slots, cut down to the
// provider's working hours once those are set
const listOpenSlots = ({ listingIds }) => {
  const slots = alias(listingTimeSlots, "slots");
  const hours = alias(workingHours, "hours");
  const opensAt = sql`GREATEST(
    ${slots.opensAt}, COALESCE(${hours.opensAt}, ${slots.opensAt})
  )`;
  const closesAt = sql`LEAST(
    ${slots.closesAt}, COALESCE(${hours.closesAt}, ${slots.closesAt})
  )`;

  return getOrm()
    .select({
      listingId: slots.listingId,
      weekday: slots.weekday,
      opensAt: hoursAndMinutes(opensAt),
      closesAt: hoursAndMinutes(closesAt)
    })
    .from(slots)
    .innerJoin(listings, eq(listings.listingId, slots.listingId))
    .leftJoin(
      hours,
      and(
        eq(hours.providerId, listings.providerId),
        eq(hours.weekday, slots.weekday)
      )
    )
    .where(
      and(
        inArray(slots.listingId, listingIds),
        sql`(
          ${hours.providerId} IS NOT NULL
          OR NOT EXISTS (
            SELECT 1
            FROM ${workingHours}
            WHERE ${workingHours.providerId} = ${listings.providerId}
          )
        )`,
        sql`${opensAt} < ${closesAt}`
      )
    )
    .orderBy(asc(slots.weekday));
};

module.exports = {
  countByTrade,
  countForModeration,
  countSearch,
  findVisible,
  insert,
  listForModeration,
  listOpenSlots,
  listOwn,
  listTimeSlots,
  listVisibleByProvider,
  replaceTimeSlots,
  search,
  setPaused,
  update
};
