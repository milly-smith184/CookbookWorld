/* Forwards API requests from Cloudflare Pages to the deployed backend Worker. */
export async function onRequest(context) {
    /* Retrieves the incoming frontend request URL. */
    const incomingUrl = new URL(context.request.url);

    /* Builds the destination URL while preserving the API path and query string. */
    const workerUrl = new URL(
        `https://cookbookworld-api.harmonyharmony184.workers.dev${incomingUrl.pathname}${incomingUrl.search}`
    );

    /* Creates a new request using the original method, headers, cookies and body. */
    const workerRequest = new Request(workerUrl.toString(), context.request);

    /* Sends the request to the deployed backend and returns its response. */
    return fetch(workerRequest);
}
