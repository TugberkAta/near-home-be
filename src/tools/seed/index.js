// Empties the local database and fills it with the sample data in db/seed.sql
require("module-alias/register");
const fs = require("fs");
const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "../../../.env")
});
const mysql = require("mysql2/promise");

/* eslint-disable no-console */
const { DATABASE_URL, DB_HOST } = process.env;

const seed = async () => {
  if (DATABASE_URL || !["localhost", "127.0.0.1"].includes(DB_HOST)) {
    throw new Error("Seeding deletes all data, so it only runs on localhost.");
  }

  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });
  try {
    await connection.query(
      fs.readFileSync(path.join(__dirname, "../../../db/seed.sql"), "utf8")
    );
    console.log("Seeded the database from db/seed.sql");
  } finally {
    await connection.end();
  }
};

seed().catch(err => {
  console.error(err.message);
  process.exit(1);
});
