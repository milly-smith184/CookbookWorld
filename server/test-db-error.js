
/* Imports MySQL and dotenv for the connection failure test. */
import mysql from "mysql2/promise";
import dotenv from "dotenv";

/* Loads the existing environment variables. */
dotenv.config({ path: "../.env" });

/* Creates a temporary pool using an invalid port. */
const testDb = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 9999,
  connectTimeout: 3000
});

/* Tests how the application handles a connection failure. */
async function testDatabaseError() {
  try {
    /* Attempts to execute a query using the invalid port. */
    await testDb.query("SELECT 1");

    console.log("Unexpected result: Connection succeeded.");

  } catch (error) {
    /* Confirms that the connection error was caught. */
    console.log("Database connection error handled successfully!");
    console.log("Error:", error.code || error.message);

  } finally {
    /* Closes the temporary connection pool. */
    await testDb.end();
  }
}

/* Runs the connection failure test. */
testDatabaseError();
