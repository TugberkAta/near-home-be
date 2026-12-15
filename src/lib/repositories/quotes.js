const { and, count, desc, eq, inArray, isNull, sql } = require("drizzle-orm");
const { alias } = require("drizzle-orm/mysql-core");
const { PAGE_SIZE } = require("~root/constants/moderation");
const { getOrm } = require("~root/lib/database");
const { listings, quotes, users } = require("~root/lib/database/schema");
const isVisible = require("./visibility");

// Functions that can be part of a transaction take the `orm` that
// inTransaction gives; without one they run on their own.

const customers = alias(users, "customers");

const fullName = table =>
  sql`CONCAT_WS(' ', ${table.firstName}, ${table.lastName})`;

// The quotes on one side: those a provider received or a customer sent
const sideFilter = ({ userId, isProvider, status }) =>
  and(
    eq(isProvider ? listings.providerId : quotes.customerId, userId),
    status ? eq(quotes.status, status) : undefined
  );

const list = ({ page, ...filters }) =>
  getOrm()
    .select({
      quoteId: quotes.quoteId,
      listingId: quotes.listingId,
      listingTitle: listings.title,
      providerId: listings.providerId,
      providerName: fullName(users),
      customerName: fullName(customers),
      message: quotes.message,
      startsAt: quotes.startsAt,
      endsAt: quotes.endsAt,
      status: quotes.status,
      price: quotes.price,
      providerMessage: sql`COALESCE(${quotes.providerMessage}, '')`,
      createdAt: quotes.createdAt
    })
    .from(quotes)
    .innerJoin(listings, eq(listings.listingId, quotes.listingId))
    .innerJoin(users, eq(users.userId, listings.providerId))
    .innerJoin(customers, eq(customers.userId, quotes.customerId))
    .where(sideFilter(filters))
    .orderBy(desc(quotes.quoteId))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

const countList = async filters => {
  const [{ total }] = await getOrm()
    .select({ total: count() })
    .from(quotes)
    .innerJoin(listings, eq(listings.listingId, quotes.listingId))
    .where(sideFilter(filters));
  return total;
};

// A quote its provider is about to answer. It is available while the listing
// is visible and the customer isn't suspended.
const findForProvider = async ({ orm = getOrm(), quoteId, providerId }) => {
  const [quote] = await orm
    .select({
      customerId: quotes.customerId,
      startsAt: quotes.startsAt,
      endsAt: quotes.endsAt,
      status: quotes.status,
      isAvailable: sql`(${and(isVisible(), isNull(customers.suspendedAt))})`
    })
    .from(quotes)
    .innerJoin(listings, eq(listings.listingId, quotes.listingId))
    .innerJoin(users, eq(users.userId, listings.providerId))
    .innerJoin(customers, eq(customers.userId, quotes.customerId))
    .where(
      and(eq(quotes.quoteId, quoteId), eq(listings.providerId, providerId))
    );
  return quote || null;
};

const insert = async ({
  orm = getOrm(),
  listingId,
  customerId,
  message,
  startsAt,
  endsAt
}) => {
  const [{ insertId }] = await orm
    .insert(quotes)
    .values({ listingId, customerId, message, startsAt, endsAt });
  return insertId;
};

// A quote is answered once. Both return false when it already was, and
// decline also when it isn't this provider's.
const accept = async ({ orm = getOrm(), quoteId, price, message }) => {
  const [{ affectedRows }] = await orm
    .update(quotes)
    .set({
      status: "accepted",
      price,
      providerMessage: message,
      answeredAt: sql`NOW()`
    })
    .where(and(eq(quotes.quoteId, quoteId), eq(quotes.status, "requested")));
  return affectedRows > 0;
};

const decline = async ({ orm = getOrm(), quoteId, providerId, message }) => {
  const ownListings = orm
    .select({ listingId: listings.listingId })
    .from(listings)
    .where(eq(listings.providerId, providerId));
  const [{ affectedRows }] = await orm
    .update(quotes)
    .set({
      status: "declined",
      providerMessage: message,
      answeredAt: sql`NOW()`
    })
    .where(
      and(
        eq(quotes.quoteId, quoteId),
        eq(quotes.status, "requested"),
        inArray(quotes.listingId, ownListings)
      )
    );
  return affectedRows > 0;
};

module.exports = {
  accept,
  countList,
  decline,
  findForProvider,
  insert,
  list
};
