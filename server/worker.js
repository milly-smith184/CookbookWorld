/* Imports Cloudflare's environment bindings and HTTP server handler. */
import { env } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";

/* Imports the modules required by the backend. */
import bcrypt from "bcryptjs";
import createApp from "./app.js";
import createWorkerDb from "./config/workerDb.js";
import WorkerSessionStore from "./config/workerSessionStore.js";

/* Creates the TiDB database connection using the Cloudflare secret. */
const db = createWorkerDb(env.DATABASE_URL);

/* Creates the persistent session store using the Cloudflare KV binding. */
const sessionStore = new WorkerSessionStore(env.SESSIONS);

/* Creates the Express application with Cloudflare dependencies. */
const app = createApp({
    db,
    bcrypt,
    sessionSecret: env.SESSION_SECRET,
    sessionStore,
    secureCookies: true
});

/* Starts the Express application on the Worker HTTP server. */
app.listen(3000);

/* Connects the Express HTTP server to Cloudflare Workers. */
export default httpServerHandler({ port: 3000 });
