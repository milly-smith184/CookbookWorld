/* Imports the Node.js process module. */
import process from "node:process";

/* Imports Jest testing functions and mocking tools. */
import { describe, test, expect, jest } from "@jest/globals";

/* Imports Supertest for sending requests to the Express application. */
import request from "supertest";

/* Imports bcrypt to generate a password hash for login testing. */
import bcrypt from "bcrypt";

/* Provides a session secret specifically for automated tests. */
process.env.SESSION_SECRET = "test-session-secret";

/* Creates reusable database mocks for the automated tests. */
const mockQuery = jest.fn(async () => [[], []]);
const mockExecute = jest.fn(async () => [[], []]);

/* Prevents automated tests from accessing the real database. */
jest.unstable_mockModule("../server/config/db.js", () => ({
    default: {
        query: mockQuery,
        execute: mockExecute
    }
}));

/* Imports the mocked database connection. */
const { default: db } = await import("../server/config/db.js");

/* Imports the Express application factory. */
const { default: createApp } = await import("../server/app.js");

/* Creates the Express application with the test dependencies. */
const app = createApp({
    db,
    bcrypt,
    sessionSecret: process.env.SESSION_SECRET
});

/* Groups the authentication tests together. */
describe("Authentication Tests", () => {

    /* Tests access to account information without logging in. */
    test("GET /api/auth/me should return 401 when the user is not logged in", async () => {

        // Sends a GET request to the account information route.
        const response = await request(app).get("/api/auth/me");

        // Checks that the server responds with an unauthorized status.
        expect(response.status).toBe(401);

        // Checks that the correct error message is returned.
        expect(response.body.message).toBe("Not logged in.");
    });


    /* Tests login when the email and password are missing. */
    test("POST /api/auth/login should return 400 when credentials are missing", async () => {

        // Sends a login request without providing any credentials.
        const response = await request(app)
            .post("/api/auth/login")
            .send({});

        // Checks that the server returns a bad request status.
        expect(response.status).toBe(400);

        // Checks the error message returned by the server.
        expect(response.body.message).toBe("Please enter your email and password.");
    });


    /* Tests login using an email address that does not exist. */
    test("POST /api/auth/login should return 401 for an unknown email", async () => {

        // Sends login details using an email that is not in the database.
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: "Password123"
            });

        // Checks that the server rejects the login attempt.
        expect(response.status).toBe(401);

        // Checks the error message returned by the server.
        expect(response.body.message).toBe("Invalid email or password.");
    });


     /* Tests login using an incorrect password. */
    test("POST /api/auth/login should return 401 for an incorrect password", async () => {

        // Creates a hash for the user's actual password.
        const passwordHash = await bcrypt.hash("CorrectPassword123", 12);

        // Simulates an existing user in the database.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 103,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: passwordHash
            }
        ], []]);

        // Attempts to log in using the wrong password.
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "WrongPassword123"
            });

        // Checks that the login attempt is rejected.
        expect(response.status).toBe(401);

        // Checks the error message.
        expect(response.body.message).toBe("Invalid email or password.");
    });


    /* Tests successful login using correct credentials. */
    test("POST /api/auth/login should return 200 with valid credentials", async () => {

        // Creates a hashed version of the test user's password.
        const passwordHash = await bcrypt.hash("Password123", 12);

        // Simulates an existing user returned by the database.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 102,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: passwordHash
            }
        ], []]);

        // Sends the correct login credentials to the server.
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123",
                rememberMe: true
            });

        // Checks that the login is successful.
        expect(response.status).toBe(200);

        // Checks the success message.
        expect(response.body.message).toBe("Login successful!");

        // Checks that the correct user information is returned.
        expect(response.body.user).toMatchObject({
            user_id: 102,
            first_name: "Test",
            last_name: "User",
            email: "testuser@example.com"
        });
    });


    /* Tests registration when required information is missing. */
    test("POST /api/auth/register should return 400 when fields are missing", async () => {

        // Sends a registration request without providing the required information.
        const response = await request(app)
            .post("/api/auth/register")
            .send({});

        // Checks that the server rejects the incomplete registration.
        expect(response.status).toBe(400);

        // Checks the error message returned by the server.
        expect(response.body.message).toBe("Please complete all fields.");
    });


    /* Tests registration with a password that is too short. */
    test("POST /api/auth/register should return 400 for a password shorter than 8 characters", async () => {

        // Sends registration details with a password that is too short.
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "test@example.com",
                password: "Pass12",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "Test School"
            });

        // Checks that the server rejects the short password.
        expect(response.status).toBe(400);

        // Checks the error message returned by the server.
        expect(response.body.message).toBe("Password must contain at least 8 characters.");
    });


        /* Tests registration using an email address that already exists. */
    test("POST /api/auth/register should return 409 for an existing email", async () => {

        // Simulates finding an existing user in the database.
        mockExecute.mockResolvedValueOnce([[{ user_id: 1 }], []]);

        // Sends registration details using an existing email address.
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "existing@example.com",
                password: "Password123",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "Test School"
            });

        // Checks that the server rejects the duplicate email.
        expect(response.status).toBe(409);

        // Checks the error message returned by the server.
        expect(response.body.message).toBe("An account with this email already exists.");
    });


    /* Tests successful registration using valid information. */
    test("POST /api/auth/register should create an account successfully", async () => {

        // Simulates an email address that is not already registered.
        mockExecute.mockResolvedValueOnce([[], []]);

        // Simulates successfully inserting the new user into the database.
        mockExecute.mockResolvedValueOnce([{ insertId: 101 }, []]);

        // Sends valid registration details to the server.
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "newuser@example.com",
                password: "Password123",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "Test School"
            });

        // Checks that the server confirms successful registration.
        expect(response.status).toBe(201);

        // Checks the success message.
        expect(response.body.message).toBe("Account created successfully!");

        // Checks that the new user's information is returned.
        expect(response.body.user).toMatchObject({
            user_id: 101,
            first_name: "Test",
            last_name: "User",
            email: "newuser@example.com"
        });
    });


    /* Tests accessing account information after successfully logging in. */
    test("GET /api/auth/me should return user information when logged in", async () => {

        // Creates a password hash for the test user.
        const passwordHash = await bcrypt.hash("Password123", 12);

        // Simulates the user being retrieved from the database.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 104,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: passwordHash
            }
        ], []]);

        // Creates a Supertest agent that maintains the user's session cookie.
        const agent = request.agent(app);

        // Logs in using the correct credentials.
        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that login was successful.
        expect(loginResponse.status).toBe(200);

        // Requests the current user's account information.
        const response = await agent.get("/api/auth/me");

        // Checks that the server returns a successful response.
        expect(response.status).toBe(200);

        // Checks that the correct user information is returned.
        expect(response.body.user).toMatchObject({
            user_id: 104,
            first_name: "Test",
            last_name: "User",
            email: "testuser@example.com"
        });
    });


    /* Tests successful logout and session destruction. */
    test("POST /api/auth/logout should destroy the user's session", async () => {

        // Creates a password hash for the test user.
        const passwordHash = await bcrypt.hash("Password123", 12);

        // Simulates an existing user in the database.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 105,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: passwordHash
            }
        ], []]);

        // Creates an agent that maintains the user's session cookie.
        const agent = request.agent(app);

        // Logs in using the correct credentials.
        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that login was successful.
        expect(loginResponse.status).toBe(200);

        // Logs out the authenticated user.
        const logoutResponse = await agent.post("/api/auth/logout");

        // Checks that logout was successful.
        expect(logoutResponse.status).toBe(200);
        expect(logoutResponse.body.message).toBe("Logged out successfully.");

        // Attempts to access the account after logging out.
        const profileResponse = await agent.get("/api/auth/me");

        // Confirms that the destroyed session no longer provides access.
        expect(profileResponse.status).toBe(401);
        expect(profileResponse.body.message).toBe("Not logged in.");
    });

 
    /* Tests retrieving a registered user's security question. */
    test("POST /api/auth/forgot-password/security-question should return the security question", async () => {
        // Simulates finding a user's security question in the database.
        mockExecute.mockResolvedValueOnce([[
            {
                security_question: "What was the name of your first school?"
            }
        ], []]);

        // Requests the security question using the registered email.
        const response = await request(app)
            .post("/api/auth/forgot-password/security-question")
            .send({
                email: "testuser@example.com"
            });

        // Checks that the request is successful.
        expect(response.status).toBe(200);

        // Checks that the correct security question is returned.
        expect(response.body.securityQuestion).toBe(
            "What was the name of your first school?"
        );
    });


    /* Tests successful verification of a user's security answer. */
    test("POST /api/auth/forgot-password/verify-answer should verify the correct answer", async () => {
        // Hashes the security answer in lowercase to match the route's normalization.
        const answerHash = await bcrypt.hash("test school", 12);

        // Simulates finding the user's hashed security answer in the database.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 106,
                security_answer_hash: answerHash
            }
        ], []]);

        // Sends the correct security answer for verification.
        const response = await request(app)
            .post("/api/auth/forgot-password/verify-answer")
            .send({
                email: "testuser@example.com",
                securityAnswer: "Test School"
            });

        // Checks that the answer was successfully verified.
        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            "Security answer verified successfully!"
        );

        // Checks that a reset token was generated.
        expect(response.body.resetToken).toHaveLength(64);
    });


    /* Tests successfully resetting a user's password. */
    test("POST /api/auth/forgot-password/reset-password should reset the password successfully", async () => {
        // Creates a hashed version of the correct security answer.
        const answerHash = await bcrypt.hash("test school", 12);

        // Simulates finding the user's security answer in the database.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 107,
                security_answer_hash: answerHash
            }
        ], []]);

        // Creates an agent to maintain the session between requests.
        const agent = request.agent(app);

        // Verifies the user's security answer and obtains a reset token.
        const verifyResponse = await agent
            .post("/api/auth/forgot-password/verify-answer")
            .send({
                email: "testuser@example.com",
                securityAnswer: "Test School"
            });

        // Checks that security answer verification succeeds.
        expect(verifyResponse.status).toBe(200);

        // Uses the reset token to submit a new password.
        const resetResponse = await agent
            .post("/api/auth/forgot-password/reset-password")
            .send({
                resetToken: verifyResponse.body.resetToken,
                newPassword: "NewPassword123",
                confirmPassword: "NewPassword123"
            });

        // Checks that the password reset succeeds.
        expect(resetResponse.status).toBe(200);
        expect(resetResponse.body.message).toBe(
            "Your password has been reset successfully."
        );
    });


    /* Tests that password reset is rejected when passwords do not match. */
    test("POST /api/auth/forgot-password/reset-password should reject mismatched passwords", async () => {
        // Creates an agent to maintain the user's session.
        const agent = request.agent(app);

        // Creates a valid reset session by verifying the security answer.
        const answerHash = await bcrypt.hash("test school", 12);

        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 108,
                security_answer_hash: answerHash
            }
        ], []]);

        const verifyResponse = await agent
            .post("/api/auth/forgot-password/verify-answer")
            .send({
                email: "testuser@example.com",
                securityAnswer: "Test School"
            });

        // Checks that security answer verification succeeds.
        expect(verifyResponse.status).toBe(200);

        // Attempts to reset the password using mismatched values.
        const resetResponse = await agent
            .post("/api/auth/forgot-password/reset-password")
            .send({
                resetToken: verifyResponse.body.resetToken,
                newPassword: "NewPassword123",
                confirmPassword: "DifferentPassword123"
            });

        // Checks that the server rejects the mismatched passwords.
        expect(resetResponse.status).toBe(400);
        expect(resetResponse.body.message).toBe(
            "The passwords do not match."
        );
    });


    /* Tests that password reset rejects passwords shorter than 8 characters. */
    test("POST /api/auth/forgot-password/reset-password should reject a short password", async () => {
        // Creates an agent to maintain the user's session.
        const agent = request.agent(app);

        // Creates a valid reset session by verifying the security answer.
        const answerHash = await bcrypt.hash("test school", 12);

        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 109,
                security_answer_hash: answerHash
            }
        ], []]);

        const verifyResponse = await agent
            .post("/api/auth/forgot-password/verify-answer")
            .send({
                email: "testuser@example.com",
                securityAnswer: "Test School"
            });

        // Checks that security answer verification succeeds.
        expect(verifyResponse.status).toBe(200);

        // Attempts to reset the password using a password that is too short.
        const resetResponse = await agent
            .post("/api/auth/forgot-password/reset-password")
            .send({
                resetToken: verifyResponse.body.resetToken,
                newPassword: "Pass12",
                confirmPassword: "Pass12"
            });

        // Checks that the server rejects the short password.
        expect(resetResponse.status).toBe(400);
        expect(resetResponse.body.message).toBe(
            "Your password must be at least 8 characters long."
        );
    });


    /* Tests that password reset rejects an invalid reset token. */
    test("POST /api/auth/forgot-password/reset-password should reject an invalid reset token", async () => {
        // Creates an agent to maintain the user's session.
        const agent = request.agent(app);

        // Creates a valid reset session by verifying the security answer.
        const answerHash = await bcrypt.hash("test school", 12);

        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 110,
                security_answer_hash: answerHash
            }
        ], []]);

        const verifyResponse = await agent
            .post("/api/auth/forgot-password/verify-answer")
            .send({
                email: "testuser@example.com",
                securityAnswer: "Test School"
            });

        // Checks that security answer verification succeeds.
        expect(verifyResponse.status).toBe(200);

        // Attempts to reset the password using an incorrect token.
        const resetResponse = await agent
            .post("/api/auth/forgot-password/reset-password")
            .send({
                resetToken: "invalid-reset-token",
                newPassword: "NewPassword123",
                confirmPassword: "NewPassword123"
            });

        // Checks that the server rejects the invalid token.
        expect(resetResponse.status).toBe(400);
        expect(resetResponse.body.message).toBe(
            "Invalid password reset session. Please start again."
        );
    });

    /* Tests that password reset requires an active reset session. */
    test("POST /api/auth/forgot-password/reset-password should reject a request without an active session", async () => {
        // Sends a password reset request without first verifying the security answer.
        const response = await request(app)
            .post("/api/auth/forgot-password/reset-password")
            .send({
                resetToken: "some-reset-token",
                newPassword: "NewPassword123",
                confirmPassword: "NewPassword123"
            });

        // Checks that the server rejects the request.
        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Your password reset session has expired. Please start again."
        );
    });


    /* Tests that an incorrect security answer is rejected. */
    test("POST /api/auth/forgot-password/verify-answer should reject an incorrect answer", async () => {
        // Creates a hash of the correct security answer.
        const answerHash = await bcrypt.hash("test school", 12);

        // Simulates finding the user's security answer in the database.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 111,
                security_answer_hash: answerHash
            }
        ], []]);

        // Submits an incorrect security answer.
        const response = await request(app)
            .post("/api/auth/forgot-password/verify-answer")
            .send({
                email: "testuser@example.com",
                securityAnswer: "Wrong School"
            });

        // Checks that the server rejects the incorrect answer.
        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Your security answer is incorrect."
        );
    });


    /* Tests that retrieving a security question requires an email address. */
    test("POST /api/auth/forgot-password/security-question should reject a missing email", async () => {
        // Sends a request without providing an email address.
        const response = await request(app)
            .post("/api/auth/forgot-password/security-question")
            .send({});

        // Checks that the server rejects the incomplete request.
        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Please enter your email address."
        );
    });

    /* Tests that security answer verification requires an answer. */
    test("POST /api/auth/forgot-password/verify-answer should reject a missing security answer", async () => {
        // Sends a request with an email but without a security answer.
        const response = await request(app)
            .post("/api/auth/forgot-password/verify-answer")
            .send({
                email: "testuser@example.com"
            });

        // Checks that the server rejects the incomplete request.
        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Please enter your security answer."
        );
    });  
});

/* Tests the CookbookWorld favourites functionality. */
describe("Favourites Tests", () => {

    /* Tests that users must sign in before viewing favourites. */
    test("GET /api/favourites should return 401 when the user is not logged in", async () => {
        // Sends a request without an authenticated user session.
        const response = await request(app)
            .get("/api/favourites");

        // Checks that access is denied.
        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            "Please sign in to view your favourites."
        );
    });


    /* Tests retrieving a logged-in user's favourite recipes. */
    test("GET /api/favourites should return the user's saved recipes", async () => {
        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Simulates a successful login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 201,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the user is logged in.
        expect(loginResponse.status).toBe(200);

        // Simulates retrieving the user's saved recipes.
        mockQuery.mockResolvedValueOnce([[
            {
                saved_recipe_id: 1,
                user_id: 201,
                spoonacular_recipe_id: 716429,
                recipe_title: "Pasta with Garlic",
                recipe_image: "pasta.jpg"
            },
            {
                saved_recipe_id: 2,
                user_id: 201,
                spoonacular_recipe_id: 715538,
                recipe_title: "Chicken Stir Fry",
                recipe_image: "chicken.jpg"
            }
        ], []]);

        // Requests the user's saved recipes.
        const response = await agent.get("/api/favourites");

        // Checks that the request succeeds.
        expect(response.status).toBe(200);

        // Checks that both saved recipes are returned.
        expect(response.body.recipes).toHaveLength(2);
        expect(response.body.recipes[0].recipe_title).toBe("Pasta with Garlic");
        expect(response.body.recipes[1].recipe_title).toBe("Chicken Stir Fry");
    });


    /* Tests successfully adding a recipe to favourites. */
    test("POST /api/favourites should save a recipe successfully", async () => {
        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Simulates a successful login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 202,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the user is logged in.
        expect(loginResponse.status).toBe(200);

        // Simulates successfully inserting the recipe into favourites.
        mockQuery.mockResolvedValueOnce([
            { affectedRows: 1 },
            []
        ]);

        // Simulates retrieving the newly saved recipe.
        mockQuery.mockResolvedValueOnce([[
            {
                saved_recipe_id: 3,
                user_id: 202,
                spoonacular_recipe_id: 716429,
                recipe_title: "Pasta with Garlic",
                recipe_image: "pasta.jpg"
            }
        ], []]);

        // Sends the recipe details to be saved.
        const response = await agent
            .post("/api/favourites")
            .send({
                spoonacular_recipe_id: 716429,
                recipe_title: "Pasta with Garlic",
                recipe_image: "pasta.jpg"
            });

        // Checks that the recipe was successfully saved.
        expect(response.status).toBe(201);
        expect(response.body.message).toBe("Recipe added to favourites.");
        expect(response.body.recipe.recipe_title).toBe("Pasta with Garlic");
    });


    /* Tests that duplicate favourite recipes are not saved. */
    test("POST /api/favourites should reject a duplicate recipe", async () => {
        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Simulates a successful login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 203,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the user is logged in.
        expect(loginResponse.status).toBe(200);

        // Simulates the database ignoring a duplicate recipe.
        mockQuery.mockResolvedValueOnce([
            { affectedRows: 0 },
            []
        ]);

        // Simulates retrieving the recipe that already exists.
        mockQuery.mockResolvedValueOnce([[
            {
                saved_recipe_id: 3,
                user_id: 203,
                spoonacular_recipe_id: 716429,
                recipe_title: "Pasta with Garlic",
                recipe_image: "pasta.jpg"
            }
        ], []]);

        // Attempts to save the same recipe again.
        const response = await agent
            .post("/api/favourites")
            .send({
                spoonacular_recipe_id: 716429,
                recipe_title: "Pasta with Garlic",
                recipe_image: "pasta.jpg"
            });

        // Checks that the duplicate is not inserted.
        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            "Recipe is already in your favourites."
        );
    });


    /* Tests that invalid recipe details are rejected. */
    test("POST /api/favourites should reject invalid recipe details", async () => {
        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Simulates a successful login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 204,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the user is logged in.
        expect(loginResponse.status).toBe(200);

        // Attempts to save a recipe with an invalid recipe ID.
        const response = await agent
            .post("/api/favourites")
            .send({
                spoonacular_recipe_id: -10,
                recipe_title: "Pasta with Garlic",
                recipe_image: "pasta.jpg"
            });

        // Checks that the server rejects the invalid recipe details.
        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Valid recipe details are required."
        );
    });


    /* Tests that unauthenticated users cannot save favourite recipes. */
    test("POST /api/favourites should return 401 when the user is not logged in", async () => {
        // Attempts to save a recipe without signing in.
        const response = await request(app)
            .post("/api/favourites")
            .send({
                spoonacular_recipe_id: 716429,
                recipe_title: "Pasta with Garlic",
                recipe_image: "pasta.jpg"
            });

        // Checks that access is denied.
        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            "Please sign in to save favourites."
        );
    });


    /* Tests that unauthenticated users cannot remove favourite recipes. */
    test("DELETE /api/favourites/:id should return 401 when the user is not logged in", async () => {
        // Attempts to delete a favourite without signing in.
        const response = await request(app)
            .delete("/api/favourites/1");

        // Checks that access is denied.
        expect(response.status).toBe(401);
        expect(response.body.message).toBe(
            "Please sign in to manage your favourites."
        );
    });


    /* Tests successfully removing a saved recipe. */
    test("DELETE /api/favourites/:id should remove a recipe successfully", async () => {
        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Simulates a successful login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 205,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the user is logged in.
        expect(loginResponse.status).toBe(200);

        // Simulates successfully deleting the saved recipe.
        mockQuery.mockResolvedValueOnce([
            { affectedRows: 1 },
            []
        ]);

        // Requests deletion of the saved recipe.
        const response = await agent.delete("/api/favourites/3");

        // Checks that the recipe was successfully removed.
        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            "Recipe removed from favourites."
        );
    });


    /* Tests that deleting a non-existent favourite returns 404. */
    test("DELETE /api/favourites/:id should return 404 when the recipe is not found", async () => {
        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Simulates a successful login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 206,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the user is logged in.
        expect(loginResponse.status).toBe(200);

        // Simulates the database finding no matching favourite.
        mockQuery.mockResolvedValueOnce([
            { affectedRows: 0 },
            []
        ]);

        // Attempts to delete a recipe that does not exist.
        const response = await agent.delete("/api/favourites/999");

        // Checks that the server returns a not-found response.
        expect(response.status).toBe(404);
        expect(response.body.message).toBe(
            "Favourite recipe not found."
        );
    });


    /* Tests that invalid favourite recipe IDs are rejected. */
    test("DELETE /api/favourites/:id should reject an invalid recipe ID", async () => {
        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Simulates a successful login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 207,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the user is logged in.
        expect(loginResponse.status).toBe(200);

        // Attempts to delete a recipe using an invalid ID.
        const response = await agent.delete("/api/favourites/abc");

        // Checks that the server rejects the invalid ID.
        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Invalid favourite recipe ID."
        );
    });
});


/* Tests the CookbookWorld newsletter functionality. */
describe("Newsletter Tests", () => {

    /* Tests successful newsletter subscription. */
    test("POST /api/newsletter/subscribe should subscribe successfully", async () => {
        // Simulates successfully saving the email address.
        mockExecute.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

        // Sends a valid email address to the newsletter route.
        const response = await request(app)
            .post("/api/newsletter/subscribe")
            .send({
                email: "newsletter@example.com"
            });

        // Checks that the subscription is successful.
        expect(response.status).toBe(201);
        expect(response.body.message).toBe(
            "Thank you for subscribing to our newsletter!"
        );
    });


    /* Tests that newsletter subscription requires an email address. */
    test("POST /api/newsletter/subscribe should reject a missing email", async () => {
        // Sends a subscription request without an email address.
        const response = await request(app)
            .post("/api/newsletter/subscribe")
            .send({});

        // Checks that the server rejects the incomplete request.
        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Please enter your email address."
        );
    });


    /* Tests that invalid email formats are rejected. */
    test("POST /api/newsletter/subscribe should reject an invalid email", async () => {
        // Sends an incorrectly formatted email address.
        const response = await request(app)
            .post("/api/newsletter/subscribe")
            .send({
                email: "invalid-email"
            });

        // Checks that the server rejects the invalid email.
        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Please enter a valid email address."
        );
    });


    /* Tests that an email address cannot subscribe more than once. */
    test("POST /api/newsletter/subscribe should reject duplicate subscriptions", async () => {
        // Simulates MySQL returning a duplicate entry error.
        const duplicateError = new Error("Duplicate entry");
        duplicateError.code = "ER_DUP_ENTRY";

        mockExecute.mockRejectedValueOnce(duplicateError);

        // Attempts to subscribe using an existing email address.
        const response = await request(app)
            .post("/api/newsletter/subscribe")
            .send({
                email: "newsletter@example.com"
            });

        // Checks that the duplicate subscription is rejected.
        expect(response.status).toBe(409);
        expect(response.body.message).toBe(
            "This email address is already subscribed."
        );
    });


    /* Tests how the newsletter route handles unexpected database errors. */
    test("POST /api/newsletter/subscribe should handle database errors", async () => {
        // Simulates an unexpected database error.
        mockExecute.mockRejectedValueOnce(
            new Error("Database connection failed")
        );

        // Attempts to subscribe using a valid email address.
        const response = await request(app)
            .post("/api/newsletter/subscribe")
            .send({
                email: "anotheruser@example.com"
            });

        // Checks that the server returns an internal server error.
        expect(response.status).toBe(500);
        expect(response.body.message).toBe(
            "Unable to process your subscription. Please try again."
        );
    });
});


/* Tests the CookbookWorld user profile functionality. */
describe("User Profile Tests", () => {

    /* Tests retrieving a logged-in user's profile. */
    test("GET /api/auth/profile should return the user's profile", async () => {
        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Simulates a successful login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 301,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the user is logged in.
        expect(loginResponse.status).toBe(200);

        // Simulates retrieving the user's profile information.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 301,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                contact_number: "8681234567",
                created_at: "2026-01-15"
            }
        ], []]);

        // Requests the user's profile.
        const response = await agent.get("/api/auth/profile");

        // Checks that the profile is successfully retrieved.
        expect(response.status).toBe(200);

        // Checks that the correct profile information is returned.
        expect(response.body.user).toMatchObject({
            user_id: 301,
            first_name: "Test",
            last_name: "User",
            email: "testuser@example.com",
            contact_number: "8681234567"
        });
    });


    /* Logs in a test user and maintains their session for profile testing. */
    const loginTestUser = async (agent, userId = 302) => {

        /* Simulates finding the user's account during login. */
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: userId,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        /* Sends the login request. */
        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        /* Confirms that the test user is logged in. */
        expect(loginResponse.status).toBe(200);
    }; 


    /* Tests successfully updating a user's profile information. */
    test("PUT /api/auth/profile should update the user's profile", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Simulates checking whether the updated email is already in use.
        mockExecute.mockResolvedValueOnce([[], []]);

        // Simulates successfully updating the user's information.
        mockExecute.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

        // Simulates retrieving the updated profile.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 302,
                first_name: "Jane",
                last_name: "Smith",
                email: "jane.smith@example.com",
                contact_number: "8687654321",
                created_at: "2026-01-15"
            }
        ], []]);

        // Sends updated profile information with extra spaces and uppercase email characters.
        const response = await agent
            .put("/api/auth/profile")
            .send({
                first_name: " Jane ",
                last_name: " Smith ",
                email: " Jane.Smith@Example.com ",
                contact_number: " 8687654321 "
            });

        // Confirms that the profile was updated successfully.
        expect(response.status).toBe(200);

        // Checks the success message.
        expect(response.body.message).toBe("Profile updated successfully!");

        // Confirms that the information was cleaned before being returned.
        expect(response.body.user).toMatchObject({
            user_id: 302,
            first_name: "Jane",
            last_name: "Smith",
            email: "jane.smith@example.com",
            contact_number: "8687654321"
        });
    });


    /* Tests that required profile information cannot be left blank. */
    test("PUT /api/auth/profile should reject missing required fields", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Sends an incomplete profile update request.
        const response = await agent
            .put("/api/auth/profile")
            .send({
                first_name: "Jane",
                last_name: "Smith"
            });

        // Confirms that the request is rejected.
        expect(response.status).toBe(400);

        // Checks the validation message.
        expect(response.body.message).toBe(
            "First name, last name and email are required."
        );
    });



    /* Tests that a user cannot update their profile using another user's email. */
    test("PUT /api/auth/profile should reject an email already in use", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Simulates finding another account using the requested email.
        mockExecute.mockResolvedValueOnce([[
            { user_id: 999 }
        ], []]);

        // Attempts to update the profile using the duplicate email.
        const response = await agent
            .put("/api/auth/profile")
            .send({
                first_name: "Jane",
                last_name: "Smith",
                email: "existing@example.com",
                contact_number: "8687654321"
            });

        // Confirms that the request is rejected.
        expect(response.status).toBe(409);

        // Checks the duplicate email message.
        expect(response.body.message).toBe(
            "This email address is already in use."
        );
    });


    /* Tests that unauthenticated users cannot update profile information. */
    test("PUT /api/auth/profile should reject unauthenticated users", async () => {

        // Sends a profile update request without logging in.
        const response = await request(app)
            .put("/api/auth/profile")
            .send({
                first_name: "Jane",
                last_name: "Smith",
                email: "jane.smith@example.com",
                contact_number: "8687654321"
            });

        // Confirms that access is denied.
        expect(response.status).toBe(401);

        // Checks the authentication message.
        expect(response.body.message).toBe(
            "Please log in to update your profile."
        );
    });


    /* Tests that profile fields cannot exceed their allowed character limits. */
    test("PUT /api/auth/profile should reject fields exceeding the allowed length", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Sends a profile update with a first name exceeding 60 characters.
        const response = await agent
            .put("/api/auth/profile")
            .send({
                first_name: "A".repeat(61),
                last_name: "Smith",
                email: "jane.smith@example.com",
                contact_number: "8687654321"
            });

        // Confirms that the request is rejected.
        expect(response.status).toBe(400);

        // Checks the validation message.
        expect(response.body.message).toBe(
            "One or more fields exceed the allowed length."
        );
    });


    /* Tests that unauthenticated users cannot retrieve profile information. */
    test("GET /api/auth/profile should reject unauthenticated users", async () => {

        // Requests profile information without logging in.
        const response = await request(app)
            .get("/api/auth/profile");

        // Confirms that access is denied.
        expect(response.status).toBe(401);

        // Checks the authentication message.
        expect(response.body.message).toBe(
            "Please log in to view your profile."
        );
    });


    /* Tests the response when the logged-in user's account cannot be found. */
    test("GET /api/auth/profile should return 404 when the account does not exist", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Simulates a database response where no profile is found.
        mockExecute.mockResolvedValueOnce([[], []]);

        // Requests the user's profile.
        const response = await agent.get("/api/auth/profile");

        // Confirms that the profile was not found.
        expect(response.status).toBe(404);

        // Checks the error message.
        expect(response.body.message).toBe("User account not found.");
    });


    /* Tests how the application handles a database error during profile retrieval. */
    test("GET /api/auth/profile should return 500 when a database error occurs", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Simulates a database error.
        mockExecute.mockRejectedValueOnce(
            new Error("Database connection failed")
        );

        // Requests the user's profile.
        const response = await agent.get("/api/auth/profile");

        // Confirms that the server returns an error response.
        expect(response.status).toBe(500);

        // Checks the error message.
        expect(response.body.message).toBe("Unable to retrieve profile.");  
    });


    /* Tests how the application handles a database error during profile updates. */
    test("PUT /api/auth/profile should return 500 when a database error occurs", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Simulates a successful email availability check.
        mockExecute.mockResolvedValueOnce([[], []]);

        // Simulates a database error during the profile update.
        mockExecute.mockRejectedValueOnce(
            new Error("Database update failed")
        );

        // Attempts to update the user's profile.
        const response = await agent
            .put("/api/auth/profile")
            .send({
                first_name: "Jane",
                last_name: "Smith",
                email: "jane.smith@example.com",
                contact_number: "8687654321"
            });

        // Confirms that the server returns an error response.
        expect(response.status).toBe(500);

        // Checks the error message.
        expect(response.body.message).toBe("Unable to update profile.");
    });
});



/* Tests the CookbookWorld security settings functionality. */
describe("Security Settings Tests", () => {

    /* Logs in a test user and maintains their session for security testing. */
    const loginTestUser = async (agent, userId = 302) => {

        // Simulates finding the user's account during login.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: userId,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: await bcrypt.hash("Password123", 12)
            }
        ], []]);

        // Sends the login request.
        const loginResponse = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the test user is logged in.
        expect(loginResponse.status).toBe(200);
    };


    /* Tests successfully updating a user's security question and answer. */
    test("PUT /api/auth/security-question should update security settings", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Creates a password hash for verifying the current password.
        const passwordHash = await bcrypt.hash("Password123", 12);

        // Simulates retrieving the user's current password hash.
        mockExecute.mockResolvedValueOnce([[
            { password_hash: passwordHash }
        ], []]);

        // Simulates successfully updating the security settings.
        mockExecute.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

        // Sends the updated security question and answer.
        const response = await agent
            .put("/api/auth/security-question")
            .send({
                currentPassword: "Password123",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "St Mary's Primary"
            });

        // Confirms that the security settings were updated.
        expect(response.status).toBe(200);

        // Checks the success message.
        expect(response.body.message).toBe(
            "Security settings updated successfully!"
        );
    });


    /* Tests rejecting an incorrect current password. */
    test("PUT /api/auth/security-question should reject an incorrect current password", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Creates the correct password hash.
        const passwordHash = await bcrypt.hash("Password123", 12);

        // Simulates retrieving the user's password hash.
        mockExecute.mockResolvedValueOnce([[
            { password_hash: passwordHash }
        ], []]);

        // Attempts to update security settings with an incorrect password.
        const response = await agent
            .put("/api/auth/security-question")
            .send({
                currentPassword: "WrongPassword123",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "St Mary's Primary"
            });

        // Confirms that the request is rejected.
        expect(response.status).toBe(401);

        // Checks the incorrect password message.
        expect(response.body.message).toBe(
            "Your current password is incorrect."
        );
    });


    /* Tests rejecting an invalid security question. */
    test("PUT /api/auth/security-question should reject an invalid security question", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Sends a security question that is not in the approved list.
        const response = await agent
            .put("/api/auth/security-question")
            .send({
                currentPassword: "Password123",
                securityQuestion: "What is your favourite colour?",
                securityAnswer: "Blue"
            });

        // Confirms that the request is rejected.
        expect(response.status).toBe(400);

        // Checks the validation message.
        expect(response.body.message).toBe(
            "Please select a valid security question."
        );
    });


    /* Tests rejecting missing security information. */
    test("PUT /api/auth/security-question should reject missing security fields", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Sends an incomplete security settings request.
        const response = await agent
            .put("/api/auth/security-question")
            .send({
                currentPassword: "Password123",
                securityQuestion: "What was the name of your first school?"
            });

        // Confirms that the request is rejected.
        expect(response.status).toBe(400);

        // Checks the validation message.
        expect(response.body.message).toBe(
            "Please complete all security fields."
        );
    });


    /* Tests rejecting security settings updates from unauthenticated users. */
    test("PUT /api/auth/security-question should reject unauthenticated users", async () => {

        // Sends a security settings request without logging in.
        const response = await request(app)
            .put("/api/auth/security-question")
            .send({
                currentPassword: "Password123",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "St Mary's Primary"
            });

        // Confirms that access is denied.
        expect(response.status).toBe(401);

        // Checks the authentication message.
        expect(response.body.message).toBe(
            "Please log in to update your security settings."
        );
    });


    /* Tests handling a user account that cannot be found. */
    test("PUT /api/auth/security-question should return 404 when the account does not exist", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Simulates a database response where the account cannot be found.
        mockExecute.mockResolvedValueOnce([[], []]);

        // Attempts to update the security settings.
        const response = await agent
            .put("/api/auth/security-question")
            .send({
                currentPassword: "Password123",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "St Mary's Primary"
            });

        // Confirms that the account was not found.
        expect(response.status).toBe(404);

        // Checks the error message.
        expect(response.body.message).toBe("User account not found.");
    });


    /* Tests handling a database error when retrieving the password hash. */
    test("PUT /api/auth/security-question should return 500 when a database error occurs", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Simulates a database error during password retrieval.
        mockExecute.mockRejectedValueOnce(
            new Error("Database connection failed")
        );

        // Attempts to update the security settings.
        const response = await agent
            .put("/api/auth/security-question")
            .send({
                currentPassword: "Password123",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "St Mary's Primary"
            });

        // Confirms that the server returns an error response.
        expect(response.status).toBe(500);

        // Checks the error message.
        expect(response.body.message).toBe(
            "Unable to update your security settings."
        );
    });


    /* Tests handling a database error when saving security settings. */
    test("PUT /api/auth/security-question should return 500 when updating the database fails", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in the test user.
        await loginTestUser(agent);

        // Creates a valid password hash.
        const passwordHash = await bcrypt.hash("Password123", 12);

        // Simulates retrieving the user's password hash.
        mockExecute.mockResolvedValueOnce([[
            { password_hash: passwordHash }
        ], []]);

        // Simulates a database error during the security settings update.
        mockExecute.mockRejectedValueOnce(
            new Error("Database update failed")
        );

        // Attempts to update the security settings.
        const response = await agent
            .put("/api/auth/security-question")
            .send({
                currentPassword: "Password123",
                securityQuestion: "What was the name of your first school?",
                securityAnswer: "St Mary's Primary"
            });

        // Confirms that the server returns an error response.
        expect(response.status).toBe(500);

        // Checks the error message.
        expect(response.body.message).toBe(
            "Unable to update your security settings."
        );
    });

});


/* Tests that users cannot access or modify another user's information. */
describe("User Account Security Tests", () => {

    /* Logs in a test user and maintains their authenticated session. */
    const loginTestUser = async (agent, userId) => {

        // Creates a password hash for the test account.
        const passwordHash = await bcrypt.hash("Password123", 12);

        // Simulates retrieving the specified user's account.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: userId,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                password_hash: passwordHash
            }
        ], []]);

        // Logs in the test user.
        const response = await agent
            .post("/api/auth/login")
            .send({
                email: "testuser@example.com",
                password: "Password123"
            });

        // Confirms that the login was successful.
        expect(response.status).toBe(200);
    };


    /* Tests that a user cannot retrieve another user's profile. */
    test("GET /api/auth/profile should only retrieve the logged-in user's profile", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in User 401.
        await loginTestUser(agent, 401);

        // Simulates retrieving User 401's profile.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 401,
                first_name: "Test",
                last_name: "User",
                email: "testuser@example.com",
                contact_number: "8681234567",
                created_at: "2026-01-15"
            }
        ], []]);

        // Attempts to request another user's profile using a query parameter.
        const response = await agent
            .get("/api/auth/profile?user_id=999");

        // Confirms that the logged-in user's profile is returned.
        expect(response.status).toBe(200);
        expect(response.body.user.user_id).toBe(401);

        // Confirms that the database query uses the session user's ID.
        expect(mockExecute.mock.calls.at(-1)[1]).toEqual([401]);

        // Confirms that another user's ID was not used.
        expect(response.body.user.user_id).not.toBe(999);
    });


    /* Tests that a user cannot update another user's profile. */
    test("PUT /api/auth/profile should only update the logged-in user's account", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in User 402.
        await loginTestUser(agent, 402);

        // Simulates that the updated email address is available.
        mockExecute.mockResolvedValueOnce([[], []]);

        // Simulates successfully updating the logged-in user's profile.
        mockExecute.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

        // Simulates retrieving the updated profile.
        mockExecute.mockResolvedValueOnce([[
            {
                user_id: 402,
                first_name: "Updated",
                last_name: "User",
                email: "updated@example.com",
                contact_number: "8687654321",
                created_at: "2026-01-15"
            }
        ], []]);

        // Attempts to update the profile while supplying another user's ID.
        const response = await agent
            .put("/api/auth/profile")
            .send({
                user_id: 999,
                first_name: "Updated",
                last_name: "User",
                email: "updated@example.com",
                contact_number: "8687654321"
            });

        // Confirms that the profile update succeeds for the logged-in user.
        expect(response.status).toBe(200);
        expect(response.body.user.user_id).toBe(402);

        // Checks that the database update uses User 402's ID.
        // The update is the second-last database call.
        expect(mockExecute.mock.calls.at(-2)[1]).toEqual([
            "Updated",
            "User",
            "updated@example.com",
            "8687654321",
            402
        ]);

        // Confirms that the supplied ID of another user was ignored.
        expect(response.body.user.user_id).not.toBe(999);
    });


    /* Tests that a user can only retrieve their own favourite recipes. */
    test("GET /api/favourites should only retrieve the logged-in user's favourites", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in User 403.
        await loginTestUser(agent, 403);

        // Simulates retrieving User 403's favourite recipes.
        mockQuery.mockResolvedValueOnce([[
            {
                saved_recipe_id: 10,
                user_id: 403,
                spoonacular_recipe_id: 716429,
                recipe_title: "Pasta with Garlic",
                recipe_image: "pasta.jpg"
            }
        ], []]);

        // Attempts to request another user's favourites.
        const response = await agent
            .get("/api/favourites?user_id=999");

        // Confirms that the favourites request succeeds.
        expect(response.status).toBe(200);

        // Confirms that only User 403's favourite is returned.
        expect(response.body.recipes).toHaveLength(1);
        expect(response.body.recipes[0].user_id).toBe(403);

        // Confirms that the database query uses the session user's ID.
        expect(mockQuery.mock.calls.at(-1)[1]).toEqual([403]);

        // Confirms that another user's ID was not used.
        expect(response.body.recipes[0].user_id).not.toBe(999);
    });


    /* Tests that a user cannot remove another user's favourite recipe. */
    test("DELETE /api/favourites/:id should not remove another user's favourite", async () => {

        // Creates an agent to maintain the user's login session.
        const agent = request.agent(app);

        // Logs in User 404.
        await loginTestUser(agent, 404);

        // Simulates that the requested favourite belongs to another user.
        // The database deletes no rows because the user IDs do not match.
        mockQuery.mockResolvedValueOnce([
            { affectedRows: 0 },
            []
        ]);

        // Attempts to remove a favourite using another user's saved recipe ID.
        const response = await agent.delete("/api/favourites/999");

        // Confirms that the favourite cannot be removed.
        expect(response.status).toBe(404);
        expect(response.body.message).toBe(
            "Favourite recipe not found."
        );

        // Confirms that the deletion checks both the recipe ID and session user ID.
        expect(mockQuery.mock.calls.at(-1)[1]).toEqual([999, 404]);
    });

});
