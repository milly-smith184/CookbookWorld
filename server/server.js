/* Imports the modules needed to start the local server. */
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import db from "./config/db.js";
import createApp from "./app.js";

/* Loads environment variables from the .env file. */
dotenv.config();

/* Creates the Express application with local dependencies. */
const app = createApp({
    db,
    bcrypt,
    sessionSecret: process.env.SESSION_SECRET
});

/* Provides an endpoint for testing the local database connection. */
app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS databaseName"
        );

        res.json({
            message: "Database connected successfully!",
            database: rows[0].databaseName
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed."
        });
    }
});

/* Starts the local Express server. */
const PORT = 5001;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`CookbookWorld server running on http://localhost:${PORT}`);
});
