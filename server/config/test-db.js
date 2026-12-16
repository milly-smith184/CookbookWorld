/* Imports the existing CookbookWorld database connection pool. */
import db from "./config/db.js";

/* Tests whether the backend can communicate with MySQL. */
async function testDatabaseConnection() {
  try {
    /* Executes a simple query against the MySQL server. */
    const [rows] = await db.query("SELECT 1 AS connection_status");

    /* Displays the successful connection result. */
    console.log("Database connection successful!");
    console.log(rows);

  } catch (error) {
    /* Displays any database connection errors. */
    console.error("Database connection failed:", error.message);

  } finally {
    /* Closes the connection pool after testing. */
    await db.end();
  }
}

/* Runs the database connection test. */
testDatabaseConnection();
