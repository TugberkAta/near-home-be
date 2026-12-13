const { inTransaction } = require("~root/lib/database");
const deleteWorkingHours = require("./queries/deleteWorkingHours");
const insertWorkingHours = require("./queries/insertWorkingHours");

const saveWorkingHours = ({ providerId, workingHours }) =>
  inTransaction(async submitQuery => {
    await deleteWorkingHours({ submitQuery, providerId });
    await insertWorkingHours({ submitQuery, providerId, workingHours });
  });

module.exports = saveWorkingHours;
