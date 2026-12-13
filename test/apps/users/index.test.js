const { expect } = require("chai");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const app = require("~root/app");
const getJWTToken = require("~test/utils/getJWTToken");
const safeDescribe = require("~test/utils/safeDescribe");

safeDescribe("#PUT user details", () => {
  let userToken;

  before(async () => {
    userToken = await getJWTToken();
  });

  it("should reject requests by an unauthenticated user", async () => {
    const res = await request(app)
      .put(`/edit/user`)
      .send()
      .set("Authorization", `Bearer NO-SUCH-TOKEN`)
      .set("Accept", "application/json");
    expect(res.statusCode).to.equal(403);
    expect(res.body).to.eql({});
  });

  it("should update user details", async () => {
    const res = await request(app)
      .put(`/edit/user`)
      .send({
        firstName: "Horatio",
        lastName: "Nelson",
        password: "trafalgar1805"
      })
      .set("Authorization", `Bearer ${userToken}`)
      .set("Accept", "application/json");
    expect(res.statusCode).to.equal(200);
  });

  it("should keep the password when none is sent", async () => {
    const res = await request(app)
      .put(`/edit/user`)
      .send({
        firstName: "Horatio",
        lastName: "Nelson",
        phoneNumber: "+44 20 7946 0000"
      })
      .set("Authorization", `Bearer ${userToken}`)
      .set("Accept", "application/json");
    expect(res.statusCode).to.equal(200);

    const { email, phoneNumber } = jwt.decode(res.body.accessToken);
    expect(phoneNumber).to.equal("+44 20 7946 0000");

    const login = await request(app)
      .post(`/login`)
      .send({ email, password: "trafalgar1805" });
    expect(login.statusCode).to.equal(200);
  });

  it("should reject invalid details", async () => {
    const res = await request(app)
      .put(`/edit/user`)
      .send({ firstName: " ", lastName: "Nelson", phoneNumber: "abc" })
      .set("Authorization", `Bearer ${userToken}`)
      .set("Accept", "application/json");
    expect(res.statusCode).to.equal(400);
    expect(res.body.map(({ path }) => path)).to.have.members([
      "firstName",
      "phoneNumber"
    ]);
  });
});
