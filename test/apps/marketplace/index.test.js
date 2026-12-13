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
    expect(all.body.total).to.equal(9);
    const both = await send("get", "/listings?trade=plumbing&area=down");
    expect(both.body.listings.map(l => l.listingId)).to.have.members([1, 7]);
    const invalid = await send("get", "/listings?trade=nope");
    expect(invalid.statusCode).to.equal(400);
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
    expect((await send("get", "/listings")).body.total).to.equal(7);
    expect((await send("get", "/listings/4")).statusCode).to.equal(404);
    expect((await send("get", "/providers/5")).statusCode).to.equal(404);
    const hidden = await send("get", "/admin/listings?status=hidden", ADMIN_ID);
    expect(hidden.body.total).to.equal(2);
    await send("put", url, SUPER_ADMIN_ID, { status: "active" });
    expect((await send("get", "/listings")).body.total).to.equal(9);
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
