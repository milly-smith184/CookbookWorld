# CookbookWorld

CookbookWorld is a web-based recipe discovery application designed to help users explore recipes, access nutritional information, and manage their favourite meals.

The application integrates the Spoonacular API to retrieve external recipe and nutritional information, providing users with recipe search and filtering options.

## Technologies Used

- **Frontend:** React.js, HTML, CSS and JavaScript
- **Backend:** Node.js and Express.js
- **Local Database:** MySQL
- **Cloud Database:** TiDB Cloud Serverless
- **External API:** Spoonacular API
- **Frontend Hosting:** Cloudflare Pages
- **Backend Hosting:** Cloudflare Workers
- **Session Storage:** Cloudflare KV

## Main Features

- User registration and login
- User profile management
- Security questions and password recovery
- Recipe search and discovery
- Recipe filtering
- Recipe details and nutritional information
- Save and manage favourite recipes
- Newsletter subscriptions
- Responsive and mobile-friendly interface

## Project Structure

```text
CookbookWorld/
├── public/
├── src/
│   ├── components/
│   │   └── pages            # Application pages and components
│   ├── context/
│   │   ├── AuthContext.js
│   │   ├── AuthContext.jsx
│   │   └── useAuth.js
│   └── css/
│       └── ...              # Stylesheets
├── functions/
│   └── api/
│       └── [[path]].js
├── server/
│   ├── config/
│   │   ├── db.js
│   │   ├── test-db.js
│   │   ├── workerDb.js
│   │   └── workerSessionStore.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── favourites.js
│   │   └── newsletter.js
│   ├── app.js
│   ├── server.js
│   ├── test-db-error.js
│   ├── test-db.js
│   └── worker.js
├── tests/                   # Application testing files
├── jest.config.cjs
├── package.json
├── package-lock.json
├── vite.config.js
├── wrangler.jsonc
└── README.md

```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MySQL for local development
- Spoonacular API key

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd CookbookWorld
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a guide.

Configure the required environment variables, including:

- Database connection details
- Session secret
- Spoonacular API key

Never upload your actual .env file or expose sensitive credentials on GitHub.

### 4. Start the frontend

```bash
npm run dev
```

### 5. Start the backend

Open a separate terminal, navigate to the server directory and install its dependencies if it has its own `package.json`.

```bash
cd server
npm install
node server/server.js
```

The frontend and backend can now run locally for development and testing.

## Database Configuration

CookbookWorld uses two database environments:

- MySQL: Used for local development and testing.
- TiDB Cloud Serverless: Used as the cloud-based database after deployment.

TiDB Cloud Serverless provides persistent cloud database storage and is compatible with MySQL.

## API Integration

CookbookWorld uses the Spoonacular API to retrieve recipe information and nutritional data.

## Deployment Architecture

The application is deployed using Cloudflare services:

- Cloudflare Pages: Hosts the frontend application.
- Cloudflare Workers: Runs the backend API.
- Cloudflare KV: Stores user session information.
- TiDB Cloud Serverless: Provides the deployed database.

A Cloudflare Pages API proxy forwards frontend API requests to the deployed backend Worker.

## Running Automated Tests

To run the automated tests for CookbookWorld:

1. Open the project folder in Terminal.
2. Install the project dependencies if they have not already been installed:
   ```bash
   npm install
   ```
3. Run the test suite using the following commands:

- Backend tests:
   ```bash
   npm test
   ```

- Frontend tests: 
   ```bash
   npm run test:frontend
   ```

Jest runs the automated tests, while Supertest sends requests to the backend routes to check their responses.

## Academic Project

CookbookWorld is developed as an academic web application project.