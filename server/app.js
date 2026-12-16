import express from "express";
import session from "express-session";

import authRoutes from "./routes/auth.js";
import favouritesRoutes from "./routes/favourites.js";
import newsletterRoutes from "./routes/newsletter.js";

const app = express();

/* Allows Express to receive and process JSON request data. */
app.use(express.json());

/* Configures sessions for user authentication. */
app.use(session({
    name: "connect.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}));

/* Registers the authentication routes. */
app.use("/api/auth", authRoutes);

/* Registers the newsletter subscription routes. */
app.use("/api/newsletter", newsletterRoutes);

/* Registers the favourites routes. */
app.use("/api/favourites", favouritesRoutes);

export default app;