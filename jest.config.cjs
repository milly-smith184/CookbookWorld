/* Configures Jest for testing the CookbookWorld backend */
module.exports = {
    /* Uses Node.js rather than a browser environment */
    testEnvironment: 'node',

    /* Looks for files ending in .test.js inside the project */
    testMatch: ['**/?(*.)+(test).js'],

    /* Clears mock data between tests */
    clearMocks: true
};
