/* Imports the TiDB Serverless Driver for Cloudflare Workers. */
import { connect } from "@tidbcloud/serverless";

/* Creates a database connection using the secure Cloudflare environment variable. */
function createWorkerDb(databaseUrl) {
    /* Prevents the application from connecting without a database URL. */
    if (!databaseUrl) {
        throw new Error("DATABASE_URL is not configured.");
    }

    /* Configures TiDB to return complete results with rows as objects. */
    const connection = connect({
        url: databaseUrl,
        fullResult: true,
        arrayMode: false
    });

    /* Converts TiDB results into the format expected by existing MySQL2 routes. */
    async function execute(sql, params = []) {
        const result = await connection.execute(sql, params);

        /* Returns SELECT results in the MySQL2 format. */
        if (result.rows !== null) {
            return [result.rows, result];
        }

        /* Converts INSERT, UPDATE and DELETE results into MySQL2-style metadata. */
        return [{
            insertId: Number(result.lastInsertId ?? 0),
            affectedRows: result.rowsAffected ?? 0
        }, result];
    }

    /* Exposes execute and query methods to the existing backend routes. */
    return {
        execute,
        query: execute
    };
}

/* Exports the production database connection factory. */
export default createWorkerDb;
