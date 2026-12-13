const { expect } = require("chai");
const request = require("supertest");
const app = require("~root/app");
const { submitQuery } = require("~root/lib/database");
const getJWTToken = require("~test/utils/getJWTToken");
const safeDescribe = require("~test/utils/safeDescribe");

// seed users
const ADMIN_ID = 1;
const CUSTOMER_ID = 2;
const PROVIDER_ID = 3;
const SUPER_ADMIN_ID = 4;

const send = async (method, url, userId, body) =>
  request(app)
    [method](url)
    .send(body)
    .set("Authorization", `Bearer ${await getJWTToken(userId)}`);

const list = async (userId, query = "") =>
  (await send("get", `/notifications${query}`, userId)).body;

// a weekday in the week after next; 0 is Monday
const dateOn = weekday => {
  const date = new Date();
  const daysToMonday = 7 - ((date.getDay() + 6) % 7);
  date.setDate(date.getDate() + daysToMonday + 7 + weekday);
  return date.toLocaleDateString("sv-SE");
};

const requestQuote = async startTime => {
  const res = await send("post", "/listings/1/quotes", CUSTOMER_ID, {
    message: "Please help",
    date: dateOn(2),
    startTime,
    endTime: startTime.replace(":00", ":30")
  });
  return res.body.quoteId;
};

const accept = quoteId =>
  send("put", `/quotes/${quoteId}/acceptance`, PROVIDER_ID, {
    price: 50,
    message: "See you then"
  });

const types = ({ notifications }) => notifications.map(({ type }) => type);

// Reads everything first, so only what a test causes stays unread
const clear = () =>
  Promise.all(
    [ADMIN_ID, CUSTOMER_ID, PROVIDER_ID, SUPER_ADMIN_ID].map(userId =>
      send("put", "/notifications/read", userId)
    )
  );

safeDescribe("#Notifications", () => {
  it("should need a signed-in user", async () => {
    expect((await request(app).get("/notifications")).statusCode).to.equal(401);
    const read = await request(app).put("/notifications/read");
    expect(read.statusCode).to.equal(401);
  });

  it("should list a user's own, newest first, and filter them", async () => {
    const all = await list(CUSTOMER_ID);
    expect(all).to.include({ total: 3, unreadCount: 2 });
    expect(types(all)).to.eql([
      "quote_accepted",
      "booking_completed",
      "quote_accepted"
    ]);
    expect(all.notifications[0]).to.include({
      listingTitle: "Emergency leak repair",
      actorName: "Jim Bloggs",
      readAt: null
    });
    expect((await list(CUSTOMER_ID, "?status=read")).total).to.equal(1);
    expect((await list(CUSTOMER_ID, "?status=unread")).total).to.equal(2);
    const invalid = await send("get", "/notifications?status=x", CUSTOMER_ID);
    expect(invalid.statusCode).to.equal(400);
  });

  it("should mark only the user's own as read", async () => {
    const [{ notificationId }] = (await list(CUSTOMER_ID)).notifications;
    const url = `/notifications/${notificationId}/read`;
    await send("put", url, PROVIDER_ID);
    expect((await list(CUSTOMER_ID)).unreadCount).to.equal(2);
    await send("put", url, CUSTOMER_ID);
    expect((await list(CUSTOMER_ID)).unreadCount).to.equal(1);
    await send("put", "/notifications/read", CUSTOMER_ID);
    expect((await list(CUSTOMER_ID)).unreadCount).to.equal(0);
    expect((await list(PROVIDER_ID)).unreadCount).to.equal(2);
  });

  it("should tell the other side about quotes and cancellations", async () => {
    await clear();
    const first = await requestQuote("10:00");
    const second = await requestQuote("11:00");
    const third = await requestQuote("12:00");
    expect(types(await list(PROVIDER_ID, "?status=unread"))).to.eql([
      "quote_requested",
      "quote_requested",
      "quote_requested"
    ]);
    expect((await list(CUSTOMER_ID)).unreadCount).to.equal(0);

    await clear();
    const { bookingId } = (await accept(first)).body;
    await send("put", `/quotes/${second}/decline`, PROVIDER_ID, {
      message: "Sorry"
    });
    const other = (await accept(third)).body;
    await send("put", `/bookings/${other.bookingId}/status`, PROVIDER_ID, {
      status: "cancelled"
    });
    expect(types(await list(CUSTOMER_ID, "?status=unread"))).to.eql([
      "booking_cancelled",
      "quote_accepted",
      "quote_declined",
      "quote_accepted"
    ]);
    expect((await list(PROVIDER_ID)).unreadCount).to.equal(0);

    await send("put", `/bookings/${bookingId}/status`, CUSTOMER_ID, {
      status: "cancelled"
    });
    expect(types(await list(PROVIDER_ID, "?status=unread"))).to.eql([
      "booking_cancelled"
    ]);
  });

  it("should send nothing when the action is refused", async () => {
    await clear();
    const quoteId = await requestQuote("10:00");
    await accept(quoteId);
    await clear();
    expect((await accept(quoteId)).statusCode).to.equal(409);
    const decline = await send("put", `/quotes/${quoteId}/decline`, 3, {
      message: ""
    });
    expect(decline.statusCode).to.equal(404);
    expect((await list(CUSTOMER_ID)).unreadCount).to.equal(0);
  });

  it("should tell about completed visits and new reviews", async () => {
    await clear();
    await submitQuery`
      UPDATE bookings
      SET
        starts_at = starts_at - INTERVAL 60 DAY,
        ends_at = ends_at - INTERVAL 60 DAY
      WHERE booking_id = 3
    `;
    await send("put", "/bookings/3/status", PROVIDER_ID, {
      status: "completed"
    });
    expect(types(await list(CUSTOMER_ID, "?status=unread"))).to.eql([
      "booking_completed"
    ]);
    const review = { rating: 5, comment: "Great" };
    await send("post", "/bookings/3/review", CUSTOMER_ID, review);
    await send("post", "/bookings/3/review", CUSTOMER_ID, review);
    expect(types(await list(PROVIDER_ID, "?status=unread"))).to.eql([
      "review_received"
    ]);
  });

  it("should tell moderators about reports and providers the outcome", async () => {
    await clear();
    const report = { reason: "Wrong price" };
    await send("post", "/listings/4/reports", CUSTOMER_ID, report);
    await send("post", "/listings/4/reports", CUSTOMER_ID, report);
    expect((await list(ADMIN_ID)).unreadCount).to.equal(1);
    expect((await list(SUPER_ADMIN_ID)).unreadCount).to.equal(1);

    const url = "/admin/listings/4/status";
    await send("put", url, ADMIN_ID, { status: "unpublished" });
    await send("put", url, ADMIN_ID, { status: "unpublished" });
    await send("put", url, ADMIN_ID, { status: "published" });
    const provider = await list(5);
    expect(types(provider)).to.eql([
      "listing_republished",
      "listing_unpublished"
    ]);
    expect(provider.notifications[0].actorName).to.equal("");
  });
});
