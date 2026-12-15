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

const send = async (method, url, userId, body) =>
  request(app)
    [method](url)
    .send(body)
    .set("Authorization", `Bearer ${await getJWTToken(userId)}`);

safeDescribe("#Site administration", () => {
  it("should keep users and stats for super admins only", async () => {
    for (const userId of [ADMIN_ID, CUSTOMER_ID, PROVIDER_ID]) {
      const responses = [
        await send("get", "/admin/stats", userId),
        await send("get", "/admin/users", userId),
        await send("get", "/admin/users/2", userId),
        await send("get", "/admin/users/2/activity", userId),
        await send("put", "/admin/users/2/role", userId, { role: "admin" }),
        await send("put", "/admin/users/2/status", userId, {
          status: "suspended"
        })
      ];
      responses.forEach(res => expect(res.statusCode).to.equal(403));
    }
  });

  it("should return site stats", async () => {
    const res = await send("get", "/admin/stats", SUPER_ADMIN_ID);
    expect(res.statusCode).to.equal(200);
    const { usersByRole, listingsByTrade, reports } = res.body.stats;
    expect(usersByRole).to.have.length(4);
    expect(listingsByTrade).to.have.length(3);
    expect(reports).to.eql({ total: 3, open: 3 });
  });

  it("should filter users", async () => {
    const search = await send("get", "/admin/users?search=BLOGGS", 4);
    expect(search.body.total).to.equal(2);
    const role = await send("get", "/admin/users?role=provider", 4);
    expect(role.body.total).to.equal(4);
    const suspended = await send("get", "/admin/users?status=suspended", 4);
    expect(suspended.body.total).to.equal(0);
    const active = await send("get", "/admin/users?status=active", 4);
    expect(active.body.total).to.equal(7);
    const invalid = await send("get", "/admin/users?role=nope", 4);
    expect(invalid.statusCode).to.equal(400);
  });

  it("should show a user's details, totals and activity", async () => {
    const customer = await send("get", "/admin/users/2", SUPER_ADMIN_ID);
    expect(customer.body.user).to.include({
      email: "joebloggs@gmail.com",
      phoneNumber: "+1 555 0100",
      userType: "customer"
    });
    expect(customer.body.user).to.not.have.property("password");
    expect(customer.body.totals).to.include({
      quotesRequested: 4,
      customerBookings: 3,
      reviewsWritten: 1,
      reportsSent: 3,
      listings: 0
    });

    const provider = await send("get", "/admin/users/3", SUPER_ADMIN_ID);
    expect(provider.body.totals).to.include({
      listings: 3,
      quotesReceived: 4,
      providerBookings: 3,
      averageRating: 4,
      reportsReceived: 3
    });

    const missing = await send("get", "/admin/users/999", SUPER_ADMIN_ID);
    expect(missing.statusCode).to.equal(404);
  });

  it("should list only what the user did, newest first", async () => {
    const countTypes = activity =>
      activity.reduce(
        (counts, { type }) => ({ ...counts, [type]: (counts[type] || 0) + 1 }),
        {}
      );

    const customer = await send("get", "/admin/users/2/activity", 4);
    expect(customer.body.total).to.equal(8);
    expect(countTypes(customer.body.activity)).to.eql({
      quote_requested: 4,
      review_written: 1,
      listing_reported: 3
    });

    const provider = await send("get", "/admin/users/3/activity", 4);
    expect(countTypes(provider.body.activity)).to.eql({
      listing_created: 3,
      quote_accepted: 3,
      booking_completed: 2
    });
    const times = provider.body.activity.map(event => event.occurredAt);
    expect(times).to.eql([...times].sort().reverse());

    await send("put", "/admin/reports/3/dismissal", ADMIN_ID);
    const admin = await send("get", "/admin/users/1/activity", 4);
    expect(admin.body.activity.map(event => event.type)).to.eql([
      "report_dismissed"
    ]);
  });

  it("should lock a suspended user out at once", async () => {
    const credentials = { email: "joebloggs@gmail.com", password: "password" };
    const details = { firstName: "Joe", lastName: "Bloggs" };
    const url = `/admin/users/${CUSTOMER_ID}/status`;

    await send("put", url, SUPER_ADMIN_ID, { status: "suspended" });
    const login = await request(app)
      .post("/login")
      .send(credentials);
    expect(login.statusCode).to.equal(403);
    const edit = await send("put", "/edit/user", CUSTOMER_ID, details);
    expect(edit.statusCode).to.equal(403);

    await send("put", url, SUPER_ADMIN_ID, { status: "active" });
    const restored = await request(app)
      .post("/login")
      .send(credentials);
    expect(restored.statusCode).to.equal(200);
  });

  it("should not let super admins change themselves", async () => {
    const role = await send("put", "/admin/users/4/role", 4, { role: "admin" });
    expect(role.statusCode).to.equal(400);
    const status = await send("put", "/admin/users/4/status", 4, {
      status: "suspended"
    });
    expect(status.statusCode).to.equal(400);
  });

  it("should stop admins from creating administrators", async () => {
    const user = {
      firstName: "New",
      lastName: "User",
      email: "new@example.com",
      password: "long-enough"
    };
    for (const userTypeId of [1, 4]) {
      const res = await send("post", "/register", ADMIN_ID, {
        ...user,
        userTypeId
      });
      expect(res.statusCode).to.equal(403);
    }
    const provider = await send("post", "/register", ADMIN_ID, {
      ...user,
      userTypeId: 3
    });
    expect(provider.statusCode).to.equal(201);
  });

  it("should apply a role change to existing tokens", async () => {
    const url = `/admin/users/${ADMIN_ID}/role`;
    await send("put", url, SUPER_ADMIN_ID, { role: "customer" });
    const denied = await send("get", "/admin/reports", ADMIN_ID);
    expect(denied.statusCode).to.equal(403);
    await send("put", url, SUPER_ADMIN_ID, { role: "admin" });
    const allowed = await send("get", "/admin/reports", ADMIN_ID);
    expect(allowed.statusCode).to.equal(200);
  });
});

safeDescribe("#Content moderation", () => {
  it("should keep moderation for administrators", async () => {
    for (const userId of [CUSTOMER_ID, PROVIDER_ID]) {
      const responses = [
        await send("get", "/admin/listings", userId),
        await send("get", "/admin/reports", userId),
        await send("put", "/admin/listings/2/status", userId, {
          status: "unpublished"
        }),
        await send("put", "/admin/reports/3/dismissal", userId)
      ];
      responses.forEach(res => expect(res.statusCode).to.equal(403));
    }
  });

  it("should close every open report when a listing is unpublished", async () => {
    const url = "/admin/listings/2/status";
    const res = await send("put", url, ADMIN_ID, { status: "unpublished" });
    expect(res.statusCode).to.equal(200);

    const actioned = await send("get", "/admin/reports?status=actioned", 1);
    expect(actioned.body.total).to.equal(2);
    expect(actioned.body.reports[0].resolverName).to.equal("Ahmet Akinsql");
    const hidden = await send("get", "/admin/listings?status=unpublished", 1);
    expect(hidden.body.listings.map(l => l.listingId)).to.eql([2]);

    await send("put", url, ADMIN_ID, { status: "published" });
    const published = await send("get", "/admin/listings?status=published", 1);
    expect(published.body.total).to.equal(26);
  });

  it("should unpublish a listing that has no reports", async () => {
    const res = await send("put", "/admin/listings/1/status", SUPER_ADMIN_ID, {
      status: "unpublished"
    });
    expect(res.statusCode).to.equal(200);
  });

  it("should dismiss a report once and keep the listing", async () => {
    const url = "/admin/reports/3/dismissal";
    const first = await send("put", url, ADMIN_ID);
    expect(first.statusCode).to.equal(200);
    const second = await send("put", url, ADMIN_ID);
    expect(second.statusCode).to.equal(404);
  });
});
