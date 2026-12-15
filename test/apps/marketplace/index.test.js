const { expect } = require("chai");
const request = require("supertest");
const app = require("~root/app");
const getJWTToken = require("~test/utils/getJWTToken");
const safeDescribe = require("~test/utils/safeDescribe");

// seed users
const ADMIN_ID = 1;
const CUSTOMER_ID = 2;
const PROVIDER_ID = 3;
const SUPER_ADMIN_ID = 4;
const OTHER_PROVIDER_ID = 5;

const send = async (method, url, userId, body) => {
  const req = request(app)
    [method](url)
    .send(body);
  return userId
    ? req.set("Authorization", `Bearer ${await getJWTToken(userId)}`)
    : req;
};

// a weekday in the week after next; 0 is Monday
const dateOn = weekday => {
  const date = new Date();
  const daysToMonday = 7 - ((date.getDay() + 6) % 7);
  date.setDate(date.getDate() + daysToMonday + 7 + weekday);
  return date.toLocaleDateString("sv-SE");
};

const requestQuote = (listingId, values = {}) =>
  send("post", `/listings/${listingId}/quotes`, CUSTOMER_ID, {
    message: "Please help",
    date: dateOn(2),
    startTime: "10:00",
    endTime: "11:00",
    ...values
  });

const accept = (quoteId, userId = PROVIDER_ID) =>
  send("put", `/quotes/${quoteId}/acceptance`, userId, {
    price: 49.5,
    message: "See you then"
  });

const LISTING = {
  title: "Garden lights",
  description: "Outdoor lighting",
  trade: "electrical",
  area: "Lakeside",
  priceGuide: "$40 per hour",
  timeSlots: [{ weekday: 0, opensAt: "07:00", closesAt: "12:00" }]
};

safeDescribe("#Search and listings", () => {
  it("should search by trade and area without signing in", async () => {
    const all = await send("get", "/listings");
    expect(all.statusCode).to.equal(200);
    expect(all.body.total).to.equal(26);
    const both = await send("get", "/listings?trade=plumbing&area=down");
    expect(both.body.listings.map(l => l.listingId)).to.have.members([
      1,
      7,
      18
    ]);
    const invalid = await send("get", "/listings?trade=nope");
    expect(invalid.statusCode).to.equal(400);
  });

  it("should split search results into pages", async () => {
    const first = await send("get", "/listings?page=1");
    const second = await send("get", "/listings?page=2");
    expect(first.body.listings).to.have.length(20);
    expect(second.body.listings).to.have.length(6);
    const ids = [...first.body.listings, ...second.body.listings].map(
      listing => listing.listingId
    );
    expect(new Set(ids).size).to.equal(26);
  });

  it("should keep contact details out of every public page", async () => {
    const responses = [
      await send("get", "/listings"),
      await send("get", "/listings/1"),
      await send("get", `/providers/${PROVIDER_ID}`)
    ];
    responses.forEach(res => {
      expect(res.statusCode).to.equal(200);
      expect(res.text).to.not.match(/555 010|@|email|phone/i);
    });
    const { provider } = responses[2].body;
    expect(provider.averageRating).to.equal(4);
    expect(provider.reviewCount).to.equal(1);
    expect(provider.reviews[0].customerName).to.equal("Joe");
  });

  it("should hide unpublished listings", async () => {
    const url = "/admin/listings/2/status";
    await send("put", url, ADMIN_ID, { status: "unpublished" });
    const search = await send("get", "/listings?trade=electrical");
    expect(search.body.listings.map(l => l.listingId)).to.not.include(2);
    expect((await send("get", "/listings/2")).statusCode).to.equal(404);
    expect((await requestQuote(2)).statusCode).to.equal(404);
    const profile = await send("get", `/providers/${PROVIDER_ID}`);
    expect(profile.body.provider.listings).to.have.length(2);
    await send("put", url, ADMIN_ID, { status: "published" });
  });

  it("should hide a suspended provider's listings", async () => {
    const url = `/admin/users/${OTHER_PROVIDER_ID}/status`;
    await send("put", url, SUPER_ADMIN_ID, { status: "suspended" });
    expect((await send("get", "/listings")).body.total).to.equal(19);
    expect((await send("get", "/listings/4")).statusCode).to.equal(404);
    expect((await send("get", "/providers/5")).statusCode).to.equal(404);
    const hidden = await send("get", "/admin/listings?status=hidden", ADMIN_ID);
    expect(hidden.body.total).to.equal(7);
    await send("put", url, SUPER_ADMIN_ID, { status: "active" });
    expect((await send("get", "/listings")).body.total).to.equal(26);
  });

  it("should let providers manage only their own listings", async () => {
    const denied = await send(
      "post",
      "/provider/listings",
      CUSTOMER_ID,
      LISTING
    );
    expect(denied.statusCode).to.equal(403);

    const created = await send(
      "post",
      "/provider/listings",
      OTHER_PROVIDER_ID,
      LISTING
    );
    expect(created.statusCode).to.equal(201);
    const { listingId } = created.body;

    // Priya works from 08:00, so the slot is cut down
    const listing = await send("get", `/listings/${listingId}`);
    expect(listing.body.listing.timeSlots).to.eql([
      { weekday: 0, opensAt: "08:00", closesAt: "12:00" }
    ]);

    const url = `/provider/listings/${listingId}`;
    const foreign = await send("put", url, PROVIDER_ID, LISTING);
    expect(foreign.statusCode).to.equal(404);
    const edited = await send("put", url, OTHER_PROVIDER_ID, {
      ...LISTING,
      title: "Patio lights",
      timeSlots: [{ weekday: 1, opensAt: "09:00", closesAt: "10:00" }]
    });
    expect(edited.statusCode).to.equal(200);

    await send("put", `${url}/pause`, OTHER_PROVIDER_ID, { isPaused: true });
    const paused = await send("get", `/listings/${listingId}`);
    expect(paused.statusCode).to.equal(404);
    const own = await send("get", "/provider/listings", OTHER_PROVIDER_ID);
    expect(own.body.listings[0].title).to.equal("Patio lights");
    expect(own.body.listings[0].timeSlots).to.have.length(1);
  });

  it("should reject bad weekly hours", async () => {
    const slot = { weekday: 0, opensAt: "09:00", closesAt: "10:00" };
    for (const timeSlots of [
      [],
      [slot, slot],
      [{ ...slot, closesAt: "08:00" }],
      [{ ...slot, weekday: 7 }],
      [{ ...slot, opensAt: "9am" }]
    ]) {
      const res = await send("post", "/provider/listings", PROVIDER_ID, {
        ...LISTING,
        timeSlots
      });
      expect(res.statusCode).to.equal(400);
    }
  });

  it("should save working hours and the profile text", async () => {
    const workingHours = [{ weekday: 2, opensAt: "09:30", closesAt: "15:00" }];
    const url = "/provider/working-hours";
    await send("put", url, 7, { workingHours });
    const saved = await send("get", url, 7);
    expect(saved.body.workingHours).to.eql(workingHours);
    await send("put", "/provider/bio", 7, { bio: " New text " });
    const profile = await send("get", "/providers/7");
    expect(profile.body.provider.bio).to.equal("New text");
  });

  it("should take one open report per user and listing", async () => {
    const url = "/listings/6/reports";
    const body = { reason: "Wrong area" };
    expect((await send("post", url, null, body)).statusCode).to.equal(401);
    expect((await send("post", url, 2, body)).statusCode).to.equal(201);
    const again = await send("post", url, 2, body);
    expect(again.statusCode).to.equal(409);
    expect(again.body.code).to.equal("already_reported");
    // any user may report, but not their own listing
    expect((await send("post", url, 3, body)).statusCode).to.equal(201);
    expect((await send("post", url, 6, body)).statusCode).to.equal(409);
    expect((await send("post", url, 2, {})).statusCode).to.equal(400);
  });
});

safeDescribe("#Quotes, bookings and reviews", () => {
  it("should refuse requests outside the weekly hours or in the past", async () => {
    const sunday = await requestQuote(1, { date: dateOn(6) });
    expect(sunday.body.code).to.equal("outside_hours");
    const late = await requestQuote(1, {
      startTime: "17:00",
      endTime: "19:00"
    });
    expect(late.body.code).to.equal("outside_hours");
    const past = await requestQuote(1, { date: "2020-01-06" });
    expect(past.body.code).to.equal("past");
    const reversed = await requestQuote(1, { endTime: "09:00" });
    expect(reversed.statusCode).to.equal(400);
    const fake = await requestQuote(1, { date: "2030-02-31" });
    expect(fake.statusCode).to.equal(400);
  });

  it("should turn an accepted quote into a booking", async () => {
    const { quoteId } = (await requestQuote(1)).body;
    const foreign = await accept(quoteId, OTHER_PROVIDER_ID);
    expect(foreign.statusCode).to.equal(404);
    const asCustomer = await accept(quoteId, CUSTOMER_ID);
    expect(asCustomer.statusCode).to.equal(403);

    const accepted = await accept(quoteId);
    expect(accepted.statusCode).to.equal(200);
    expect((await accept(quoteId)).body.code).to.equal("answered");

    const quotes = await send("get", "/quotes?status=accepted", CUSTOMER_ID);
    expect(quotes.body.quotes[0]).to.include({ quoteId, price: 49.5 });

    const bookings = await send("get", "/bookings?status=confirmed", 2);
    const booking = bookings.body.bookings.find(
      b => b.bookingId === accepted.body.bookingId
    );
    expect(booking.contactEmail).to.equal("jimbloggs@yahoo.com");
    const forProvider = await send("get", "/bookings?status=confirmed", 3);
    expect(forProvider.body.bookings[0].contactEmail).to.equal(
      "joebloggs@gmail.com"
    );
    const forOther = await send("get", "/bookings", OTHER_PROVIDER_ID);
    expect(forOther.body.total).to.equal(0);
  });

  it("should refuse overlapping visits but allow back-to-back ones", async () => {
    const overlap = await requestQuote(3, {
      startTime: "10:30",
      endTime: "12:00"
    });
    expect(overlap.body.code).to.equal("overlap");
    const next = await requestQuote(3, {
      startTime: "11:00",
      endTime: "12:00"
    });
    expect(next.statusCode).to.equal(201);
    expect((await accept(next.body.quoteId)).statusCode).to.equal(200);
  });

  it("should accept only one of two overlapping quotes at once", async () => {
    const date = dateOn(3);
    const ids = [];
    for (const listingId of [1, 2, 3, 1]) {
      ids.push((await requestQuote(listingId, { date })).body.quoteId);
    }
    const results = await Promise.all(ids.map(id => accept(id)));
    expect(results.map(res => res.statusCode).sort()).to.eql([
      200,
      409,
      409,
      409
    ]);
    const day = await send("get", `/bookings?from=${date}&to=${dateOn(4)}`, 3);
    expect(day.body.total).to.equal(1);
    // the refused ones stay open
    const refused = ids[results.findIndex(res => res.statusCode === 409)];
    const declined = await send("put", `/quotes/${refused}/decline`, 3, {});
    expect(declined.statusCode).to.equal(200);
    expect((await accept(refused)).body.code).to.equal("answered");
  });

  it("should not accept quotes for an unpublished listing", async () => {
    const { quoteId } = (await requestQuote(1, { date: dateOn(4) })).body;
    const url = "/admin/listings/1/status";
    await send("put", url, ADMIN_ID, { status: "unpublished" });
    expect((await accept(quoteId)).body.code).to.equal("unavailable");
    // bookings made before stay in place
    const bookings = await send("get", "/bookings", CUSTOMER_ID);
    expect(bookings.body.bookings.map(b => b.bookingId)).to.include(3);
    await send("put", url, ADMIN_ID, { status: "published" });
  });

  it("should free the time and hide contacts after a cancellation", async () => {
    const url = "/bookings/3/status";
    const early = await send("put", url, 3, { status: "completed" });
    expect(early.body.code).to.equal("not_started");
    const foreign = await send("put", url, 5, { status: "cancelled" });
    expect(foreign.statusCode).to.equal(404);

    const cancelled = await send("put", url, 2, { status: "cancelled" });
    expect(cancelled.statusCode).to.equal(200);
    const again = await send("put", url, 3, { status: "cancelled" });
    expect(again.body.code).to.equal("closed");

    const list = await send("get", "/bookings?status=cancelled", 2);
    expect(list.body.bookings[0]).to.include({
      bookingId: 3,
      contactEmail: null,
      contactPhone: null,
      cancelledBy: "customer"
    });
  });

  it("should take one review per completed booking", async () => {
    const review = { rating: 5, comment: "Great" };
    const post = (id, userId, body = review) =>
      send("post", `/bookings/${id}/review`, userId, body);

    expect((await post(2, PROVIDER_ID)).statusCode).to.equal(403);
    expect((await post(2, 2, { rating: 6 })).statusCode).to.equal(400);
    // cancelled, then already reviewed
    expect((await post(3, 2)).statusCode).to.equal(409);
    expect((await post(1, 2)).statusCode).to.equal(409);

    const both = await Promise.all([post(2, 2), post(2, 2)]);
    expect(both.map(res => res.statusCode).sort()).to.eql([201, 409]);
    const profile = await send("get", `/providers/${PROVIDER_ID}`);
    expect(profile.body.provider.averageRating).to.equal(4.5);
  });

  it("should count it all in the site stats", async () => {
    const res = await send("get", "/admin/stats", SUPER_ADMIN_ID);
    const { quotes, bookings, reviews } = res.body.stats;
    expect(reviews).to.eql({ total: 2, averageRating: 4.5 });
    expect(bookings).to.eql({
      total: 6,
      confirmed: 3,
      completed: 2,
      cancelled: 1
    });
    expect(quotes.requested + quotes.accepted + quotes.declined).to.equal(
      quotes.total
    );
  });
});
