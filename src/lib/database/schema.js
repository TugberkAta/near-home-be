// Tables as the ORM sees them. The SQL migrations create and change the real
// ones, so a migration that touches a column here needs the same edit.
// Tables without a repository list only the columns the repositories read.
const {
  datetime,
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  time,
  tinyint,
  varchar
} = require("drizzle-orm/mysql-core");

// dates stay strings, as in the rest of the API
const date = name => datetime(name, { mode: "string" });

const userTypes = mysqlTable("user_types", {
  userTypeId: int("user_type_id")
    .autoincrement()
    .primaryKey(),
  userType: varchar("user_type", { length: 50 }).notNull()
});

const users = mysqlTable("users", {
  userId: int("user_id")
    .autoincrement()
    .primaryKey(),
  firstName: varchar("first_name", { length: 50 }).notNull(),
  lastName: varchar("last_name", { length: 50 }).notNull(),
  userTypeId: int("user_type_id")
    .notNull()
    .references(() => userTypes.userTypeId),
  suspendedAt: date("suspended_at")
});

const listings = mysqlTable("listings", {
  listingId: int("listing_id")
    .autoincrement()
    .primaryKey(),
  providerId: int("provider_id")
    .notNull()
    .references(() => users.userId),
  title: varchar("title", { length: 100 }).notNull(),
  description: text("description").notNull(),
  trade: varchar("trade", { length: 50 }).notNull(),
  area: varchar("area", { length: 100 }).notNull(),
  priceGuide: varchar("price_guide", { length: 100 }).notNull(),
  unpublishedAt: date("unpublished_at"),
  pausedAt: date("paused_at"),
  createdAt: date("created_at")
});

const listingTimeSlots = mysqlTable(
  "listing_time_slots",
  {
    listingId: int("listing_id")
      .notNull()
      .references(() => listings.listingId),
    weekday: tinyint("weekday").notNull(),
    opensAt: time("opens_at").notNull(),
    closesAt: time("closes_at").notNull()
  },
  table => [primaryKey({ columns: [table.listingId, table.weekday] })]
);

const workingHours = mysqlTable(
  "working_hours",
  {
    providerId: int("provider_id")
      .notNull()
      .references(() => users.userId),
    weekday: tinyint("weekday").notNull(),
    opensAt: time("opens_at").notNull(),
    closesAt: time("closes_at").notNull()
  },
  table => [primaryKey({ columns: [table.providerId, table.weekday] })]
);

const quotes = mysqlTable("quotes", {
  quoteId: int("quote_id")
    .autoincrement()
    .primaryKey(),
  listingId: int("listing_id")
    .notNull()
    .references(() => listings.listingId),
  customerId: int("customer_id")
    .notNull()
    .references(() => users.userId),
  message: varchar("message", { length: 1000 }).notNull(),
  startsAt: date("starts_at").notNull(),
  endsAt: date("ends_at").notNull(),
  status: mysqlEnum("status", ["requested", "accepted", "declined"])
    .notNull()
    .default("requested"),
  price: decimal("price", { precision: 10, scale: 2, mode: "number" }),
  providerMessage: varchar("provider_message", { length: 1000 }),
  answeredAt: date("answered_at"),
  createdAt: date("created_at")
});

module.exports = {
  listings,
  listingTimeSlots,
  quotes,
  users,
  userTypes,
  workingHours
};
