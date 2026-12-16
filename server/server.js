import dotenv from "dotenv";
import db from "./config/db.js";
import app from "./app.js";

/* Loads environment variables from the .env file. */
dotenv.config();

const PORT = 5001;

/* Creates a route to test the MySQL database connection. */
app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT DATABASE() AS databaseName");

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

/* Starts the Express server. */
app.listen(PORT, "0.0.0.0", () => {
    console.log(`CookbookWorld server running on http://localhost:${PORT}`);
});