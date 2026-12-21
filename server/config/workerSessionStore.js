
/* Imports the Store class from express-session. */
import session from "express-session";

const Store = session.Store;

/* Creates a custom session store backed by Cloudflare KV. */
class WorkerSessionStore extends Store {
    constructor(kv) {
        super();

        /* Stores the Cloudflare KV namespace binding. */
        this.kv = kv;
    }

    /* Retrieves an existing session from KV. */
    async get(sid, callback) {
        try {
            const data = await this.kv.get(`session:${sid}`);

            callback(null, data ? JSON.parse(data) : null);
        } catch (error) {
            callback(error);
        }
    }

    /* Saves or updates a session in KV. */
    async set(sid, sessionData, callback) {
        try {
            const expiresAt = sessionData.cookie?.expires
                ? new Date(sessionData.cookie.expires).getTime()
                : Date.now() + 86400000;

            const ttl = Math.max(
                60,
                Math.ceil((expiresAt - Date.now()) / 1000)
            );

            await this.kv.put(
                `session:${sid}`,
                JSON.stringify(sessionData),
                { expirationTtl: ttl }
            );

            callback?.(null);
        } catch (error) {
            callback?.(error);
        }
    }

    /* Deletes a session from KV during logout. */
    async destroy(sid, callback) {
        try {
            await this.kv.delete(`session:${sid}`);

            callback?.(null);
        } catch (error) {
            callback?.(error);
        }
    }

    /* Refreshes the expiration time of an existing session. */
    async touch(sid, sessionData, callback) {
        this.set(sid, sessionData, callback);
    }
}

/* Exports the custom session store. */
export default WorkerSessionStore;
