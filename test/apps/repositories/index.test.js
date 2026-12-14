require("module-alias/register");
const { expect } = require("chai");
const { inTransaction } = require("~root/lib/database");
const listingsRepository = require("~root/lib/repositories/listings");
const quotesRepository = require("~root/lib/repositories/quotes");
const safeDescribe = require("~test/utils/safeDescribe");

// seed data
const CUSTOMER_ID = 2;
const PROVIDER_ID = 3;
const OTHER_PROVIDER_ID = 5;

const QUOTE = {
  listingId: 1,
  customerId: CUSTOMER_ID,
  message: "Please help",
  startsAt: "2030-01-07 10:00:00",
  endsAt: "2030-01-07 11:00:00"
};

const find = quoteId =>
  quotesRepository.findForProvider({ quoteId, providerId: PROVIDER_ID });

safeDescribe("#Quotes repository", () => {
  it("should save a quote and list it for both sides", async () => {
    const quoteId = await quotesRepository.insert(QUOTE);
    for (const side of [
      { userId: CUSTOMER_ID, isProvider: false },
      { userId: PROVIDER_ID, isProvider: true }
    ]) {
      const [newest] = await quotesRepository.list({ page: 1, ...side });
      expect(newest).to.include({
        quoteId,
        startsAt: QUOTE.startsAt,
        status: "requested",
        price: null
      });
    }
  });

  it("should answer a quote only once", async () => {
    const quoteId = await quotesRepository.insert(QUOTE);
    const answer = { quoteId, message: "Sure" };
    const foreign = { ...answer, providerId: OTHER_PROVIDER_ID };
    expect(await quotesRepository.decline(foreign)).to.equal(false);
    const accepted = { ...answer, price: 49.5 };
    expect(await quotesRepository.accept(accepted)).to.equal(true);
    expect(await quotesRepository.accept(accepted)).to.equal(false);
    const own = { ...answer, providerId: PROVIDER_ID };
    expect(await quotesRepository.decline(own)).to.equal(false);
    expect((await find(quoteId)).status).to.equal("accepted");
  });

  it("should undo its changes when the transaction fails", async () => {
    let quoteId;
    let error;
    try {
      await inTransaction(async (submitQuery, orm) => {
        quoteId = await quotesRepository.insert({ orm, ...QUOTE });
        // raw queries in the same transaction see the new row
        const rows = await submitQuery`
          SELECT quote_id FROM quotes WHERE quote_id = ${quoteId}
        `;
        expect(rows).to.have.length(1);
        throw new Error("stop");
      });
    } catch (err) {
      error = err;
    }
    expect(error.message).to.equal("stop");
    expect(await find(quoteId)).to.equal(null);
  });
});

safeDescribe("#Listings repository", () => {
  it("should find a listing until its provider pauses it", async () => {
    const own = { listingId: 1, providerId: PROVIDER_ID };
    expect(await listingsRepository.findVisible(own)).to.include(own);

    const foreign = { ...own, providerId: OTHER_PROVIDER_ID, isPaused: true };
    expect(await listingsRepository.setPaused(foreign)).to.equal(false);

    await listingsRepository.setPaused({ ...own, isPaused: true });
    expect(await listingsRepository.findVisible(own)).to.equal(null);
    await listingsRepository.setPaused({ ...own, isPaused: false });
    expect(await listingsRepository.findVisible(own)).to.include(own);
  });

  it("should treat search text as plain text", async () => {
    const filters = { trade: null, area: "' OR 1=1 -- " };
    expect(await listingsRepository.countSearch(filters)).to.equal(0);
  });
});
