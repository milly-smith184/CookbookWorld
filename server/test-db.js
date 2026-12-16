/* Imports the existing CookbookWorld database connection pool. */
import db from "./config/db.js";

/* Tests whether the backend can communicate with MySQL. */
async function testDatabaseConnection() {
  try {
    /* Retrieves the tables available in the CookbookWorld database. */
    const [rows] = await db.query("SHOW TABLES");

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
