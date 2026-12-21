
/* Imports the files needed for the newsletter routes. */
import express from "express";

/* Creates the newsletter router using the supplied database connection. */
function createNewsletterRouter({ db }) {
    const router = express.Router();

    /* Handles newsletter subscriptions. */
    router.post("/subscribe", async (req, res) => {
        try {
            /* Retrieves and normalizes the submitted email. */
            const email = req.body.email?.trim().toLowerCase();

            /* Checks that an email was provided. */
            if (!email) {
                return res.status(400).json({
                    message: "Please enter your email address."
                });
            }

            /* Validates the email format. */
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {
                return res.status(400).json({
                    message: "Please enter a valid email address."
                });
            }

            /* Saves the email address in the newsletter subscribers table. */
            await db.execute(
                "INSERT INTO newsletter_subscribers (email) VALUES (?)",
                [email]
            );

            /* Confirms successful subscription. */
            return res.status(201).json({
                message: "Thank you for subscribing to our newsletter!"
            });

        } catch (error) {
            /* Handles attempts to subscribe with an existing email. */
            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "This email address is already subscribed."
                });
            }

            /* Logs unexpected errors. */
            console.error("Newsletter subscription error:", error);

            return res.status(500).json({
                message: "Unable to process your subscription. Please try again."
            });
        }
    });

    return router;
}

/* Exports the router factory for local and Cloudflare environments. */
export default createNewsletterRouter;
