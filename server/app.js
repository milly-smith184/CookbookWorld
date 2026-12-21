
/* Imports the modules needed by the Express application. */
import express from "express";
import session from "express-session";

/* Imports the route factories. */
import createAuthRouter from "./routes/auth.js";
import createFavouritesRouter from "./routes/favourites.js";
import createNewsletterRouter from "./routes/newsletter.js";

/* Creates the Express application using the supplied dependencies. */
function createApp({
    db,
    bcrypt,
    sessionSecret,
    sessionStore,
    secureCookies = false
}) {
    /* Creates the Express application. */
    const app = express();

    /* Creates the route modules with the supplied dependencies. */
    const authRoutes = createAuthRouter({ db, bcrypt });
    const favouritesRoutes = createFavouritesRouter({ db });
    const newsletterRoutes = createNewsletterRouter({ db });

    /* Allows Express to receive and process JSON request data. */
    app.use(express.json());

    /* Configures sessions for user authentication. */
    app.use(session({
        name: "connect.sid",
        secret: sessionSecret,
        ...(sessionStore ? { store: sessionStore } : {}),
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: secureCookies,
            sameSite: secureCookies ? "none" : "lax",
            maxAge: 1000 * 60 * 60 * 24
        }
    }));

    /* Registers the authentication routes. */
    app.use("/api/auth", authRoutes);

    /* Registers the newsletter subscription routes. */
    app.use("/api/newsletter", newsletterRoutes);

    /* Registers the favourites routes. */
    app.use("/api/favourites", favouritesRoutes);

    return app;
}

/* Exports the application factory for local and Cloudflare environments. */
export default createApp;
