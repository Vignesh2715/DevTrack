# DevTrack – Developer Task Management System

DevTrack is a MERN-stack web application that helps developers create, organize, track, and manage their development tasks through a centralized dashboard.

The application provides secure user authentication, task management, search and filtering, and dashboard statistics.

## Live Demo

- **Application:** https://devtrack-web.onrender.com
- **API health check:** https://devtrack-api-pqpg.onrender.com/api/health

The app runs on Render's free plan, so the first visit may take about a minute to load.

## Features

### Authentication

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- JWT stored in HTTP-only cookies.
- Protected routes and authenticated API endpoints.
- Logout functionality.
- Current authenticated user retrieval.

### Task Management

- Create, view, update, and delete tasks.
- Set task titles and descriptions.
- Assign priorities: Low, Medium, High.
- Track task statuses: To Do, In Progress, Completed.
- Set optional due dates.
- Restrict task access to their respective owners.

### Search and Filtering

- Search tasks by title.
- Filter tasks by status.
- Filter tasks by priority.
- Combine multiple filters.

### Dashboard

- View total task count.
- View To Do tasks.
- View In Progress tasks.
- View Completed tasks.
- View High Priority tasks.

### Validation and Error Handling

- Request validation using express-validator.
- Server-side validation through Mongoose schemas.
- Centralized error-handling middleware.
- Consistent JSON error responses.
- Authentication and authorization checks.

## Technology Stack

| Layer          | Technologies                           |
| -------------- | -------------------------------------- |
| Frontend       | React, Vite, React Router              |
| Backend        | Node.js, Express.js                    |
| Database       | MongoDB Atlas, Mongoose                |
| Authentication | JWT, HTTP-only cookies, bcrypt         |
| Validation     | express-validator                      |
| Security       | Helmet, CORS                           |
| Testing        | Jest, Supertest, MongoDB Memory Server |
| Development    | Git, GitHub, VS Code                   |

## Application Architecture

DevTrack follows a client-server architecture.

```mermaid
flowchart TD
    A[React Frontend] -->|HTTP Requests| B[Express API]
    B --> C[Authentication Middleware]
    C --> D[Route Validation]
    D --> E[Task Controllers]
    E --> F[Mongoose Models]
    F --> G[(MongoDB Atlas)]
    E --> H[Centralized Error Handler]
    B --> I[Authentication Controllers]
    I --> F
```

### Request Flow

1. The React frontend sends HTTP requests to the Express backend.
2. Authentication middleware verifies the JWT cookie for protected endpoints.
3. Express-validator checks incoming request data.
4. Controllers execute application logic.
5. Mongoose communicates with MongoDB.
6. The backend returns JSON responses to the frontend.

## Project Structure

```text
DevTrack/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   │
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── asyncHandler.js
│   │   ├── errorHandler.js
│   │   └── validate.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   │
│   ├── tests/
│   │   ├── setup.js
│   │   ├── auth.test.js
│   │   └── tasks.test.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   └── jwt.js
│   │
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── app.js
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── index.html
│
├── screenshots/
├── .gitignore
└── README.md
```

## Database Design

DevTrack uses two primary MongoDB collections.

### User Collection

| Field        | Type   | Description            |
| ------------ | ------ | ---------------------- |
| name         | String | User's name            |
| email        | String | Unique email address   |
| passwordHash | String | Bcrypt-hashed password |
| createdAt    | Date   | Creation timestamp     |
| updatedAt    | Date   | Last update timestamp  |

### Task Collection

| Field       | Type     | Description                  |
| ----------- | -------- | ---------------------------- |
| title       | String   | Task title                   |
| description | String   | Task description             |
| priority    | String   | low, medium, high            |
| status      | String   | todo, in-progress, completed |
| user        | ObjectId | Reference to task owner      |
| dueDate     | Date     | Optional due date            |
| createdAt   | Date     | Creation timestamp           |
| updatedAt   | Date     | Last update timestamp        |

The Task schema includes an index on `{ user: 1, createdAt: -1 }` to support user-scoped task retrieval and sorting.

## Authentication and Security

- Passwords are hashed using bcrypt before storage.
- JWT tokens are signed using an environment-provided secret.
- Authentication tokens are stored in HTTP-only cookies.
- Cookies use `SameSite=Lax` in development. In production they use `SameSite=None` with `Secure`, so the separately hosted frontend can send them.
- Protected task routes require authentication.
- Task database queries include the authenticated user's ID to enforce ownership.
- Helmet provides HTTP security headers.
- CORS is configured using the frontend origin.
- Input validation is applied before controller execution.

## Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Vignesh2715/DevTrack.git
cd DevTrack
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory.

Use the following configuration as a template:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_strong_random_secret
JWT_EXPIRES_IN=1h

CLIENT_URL=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with your own values.

Never commit your actual `.env` file or production secrets.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

Health-check endpoint:

`http://localhost:5000/api/health`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

Open the frontend URL in your browser to register and start using DevTrack.

## API Endpoints

Base URL:

`http://localhost:5000/api`

### Authentication APIs

| Method | Endpoint         | Description                 | Access    |
| ------ | ---------------- | --------------------------- | --------- |
| POST   | `/auth/register` | Register a new user         | Public    |
| POST   | `/auth/login`    | Authenticate a user         | Public    |
| POST   | `/auth/logout`   | Clear authentication cookie | Public    |
| GET    | `/auth/me`       | Retrieve current user       | Protected |

### Task APIs

| Method | Endpoint       | Description                   | Access    |
| ------ | -------------- | ----------------------------- | --------- |
| POST   | `/tasks`       | Create a task                 | Protected |
| GET    | `/tasks`       | Retrieve user's tasks         | Protected |
| GET    | `/tasks/stats` | Retrieve dashboard statistics | Protected |
| GET    | `/tasks/:id`   | Retrieve a specific task      | Protected |
| PUT    | `/tasks/:id`   | Update a task                 | Protected |
| DELETE | `/tasks/:id`   | Delete a task                 | Protected |

### Supported Task Filters

The task retrieval endpoint supports:

```text
GET /api/tasks?status=todo
GET /api/tasks?priority=high
GET /api/tasks?search=internship
GET /api/tasks?status=in-progress&priority=medium
```

Search is performed against task titles and is case-insensitive.

## Testing

DevTrack uses Jest, Supertest, and MongoDB Memory Server for automated backend testing.

### Running the tests

From the backend directory:

```bash
npm test
```

### Automated Test Results

The automated test suite was executed successfully.

| Metric             |        Result |
| ------------------ | ------------: |
| Test Suites Passed |             2 |
| Total Test Suites  |             2 |
| Tests Passed       |            13 |
| Failed Tests       |             0 |
| Execution Time     | 8.481 seconds |

### Testing Coverage

The automated tests cover:

- User registration and authentication.
- Task creation.
- Task retrieval.
- Task updates.
- Task deletion.
- Status filtering.
- Task title search.
- Dashboard statistics.
- Unauthenticated access rejection.

MongoDB Memory Server provides a temporary MongoDB instance for automated tests. Test data is cleared between test cases to maintain isolation.

Manual API testing was also performed using Postman to verify CRUD operations, authentication, validation errors, invalid task IDs, and task filtering.

**Testing note:** The automated suite verifies the implemented core API workflows. Additional tests for cross-user task access, validation edge cases, and other security scenarios would further improve coverage.

## Code0 AI-Assisted Development

Code0 was used as a development assistant during the implementation and review of DevTrack.

The objective was to use AI for code understanding, analysis, and identifying potential improvements while independently checking the generated explanations against the actual source code.

### Development Activities

**1. React Component Analysis – TaskForm.jsx**

- Used Code0 to analyze React state management, controlled inputs, form validation, API requests, loading states, and error handling.
- Independently compared the findings with the frontend API service, dashboard component, and backend Task model.
- Identified potential improvements and corrected an inaccurate observation about the priority default.

**2. Backend API Analysis – taskController.js**

- Used Code0 to explain task creation, retrieval, updates, deletion, ownership enforcement, search, filtering, and dashboard statistics.
- Independently reviewed the Mongoose queries, authentication middleware, route validation, and centralized error handling.
- Verified that task operations use authenticated user IDs to enforce ownership.

**3. Automated Testing Analysis – tasks.test.js**

- Used Code0 to understand Jest, Supertest, MongoDB Memory Server, authentication cookies, test isolation, and test coverage.
- Reviewed missing test scenarios and potential improvements.
- Independently executed the test suite and verified that both suites and all 13 tests passed.

**4. Security and Code Quality Review**

- Used Code0 to review JWT authentication, cookie configuration, password hashing, CORS, validation, environment variables, and application security.
- Independently inspected the backend middleware, routes, authentication utilities, controllers, and React components.
- Corrected inaccurate findings and identified practical improvements, including rate limiting and environment-variable validation.

AI-generated suggestions were reviewed before being accepted. Code0 was used as an assistance tool rather than as a replacement for understanding or verifying the implementation.

## Deployment (Render)

DevTrack deploys as two Render services: a Node web service for the API and a static site for the React frontend. A `render.yaml` Blueprint is included at the repository root.

### 1. MongoDB Atlas

- Create a cluster and a database user.
- Under **Network Access**, allow connections from `0.0.0.0/0`, because Render's outbound IP addresses change.
- Copy the connection string for `MONGODB_URI`.

### 2. Backend (Web Service)

| Setting        | Value               |
| -------------- | ------------------- |
| Root Directory | `backend`           |
| Build Command  | `npm ci --omit=dev` |
| Start Command  | `npm start`         |
| Health Check   | `/api/health`       |

Environment variables:

| Key              | Value                                                                             |
| ---------------- | --------------------------------------------------------------------------------- |
| `NODE_ENV`       | `production`                                                                      |
| `MONGODB_URI`    | Your MongoDB Atlas connection string                                              |
| `JWT_SECRET`     | A long random string (the Blueprint generates one)                                |
| `JWT_EXPIRES_IN` | `1h`                                                                              |
| `CLIENT_URL`     | Frontend URL, for example `https://devtrack-web.onrender.com` (no trailing slash) |

`PORT` is provided by Render automatically. The server exits at startup with a clear message if `MONGODB_URI`, `JWT_SECRET`, or `CLIENT_URL` is missing.

### 3. Frontend (Static Site)

| Setting           | Value                     |
| ----------------- | ------------------------- |
| Root Directory    | `frontend`                |
| Build Command     | `npm ci && npm run build` |
| Publish Directory | `dist`                    |

Environment variable (set before building, because Vite embeds it at build time):

| Key            | Value                                                                |
| -------------- | -------------------------------------------------------------------- |
| `VITE_API_URL` | Backend API URL, for example `https://devtrack-api.onrender.com/api` |

Client-side routes such as `/dashboard` are handled by `frontend/public/_redirects`, which rewrites all paths to `index.html`. If a refresh on `/dashboard` returns a 404, add a rewrite rule `/*` to `/index.html` (status 200) in the static site's Redirects/Rewrites settings.

### 4. Order of setup

1. Deploy the backend first and note its URL.
2. Deploy the frontend with `VITE_API_URL` set to the backend URL.
3. Set the backend's `CLIENT_URL` to the frontend URL, then redeploy the backend.

### Cross-site cookie note

The frontend and API use separate `onrender.com` subdomains, which browsers treat as different sites. Authentication depends on a cookie sent across sites, and some browsers block third-party cookies. For the most reliable setup, serve both under one domain using custom domains (for example `app.example.com` and `api.example.com`) and set `CLIENT_URL` and `VITE_API_URL` to match.

## Current Limitations and Future Improvements

Potential improvements for future versions include:

- Pagination for large task collections.
- Rate limiting for authentication and API endpoints.
- Additional automated tests for validation failures and cross-user authorization.
- Stronger production environment-variable validation.
- Improved production logging and monitoring.
- Additional UI and end-to-end testing.
- Refresh-token support if longer-lived sessions are required.

## Screenshots

### 1. Registration Page

![Registration Page](screenshots/Register.png)

### 2. Login Page

![Login Page](screenshots/Login.png)

### 3. Dashboard

![Dashboard](screenshots/Dashboard.png)

### 4. Task Creation

![Task Creation](screenshots/Create%20Tasks.png)

## Author

**M. Vigneswara Reddy**

GitHub: [Vignesh2715](https://github.com/Vignesh2715)

Project Repository: [DevTrack](https://github.com/Vignesh2715/DevTrack)

---

Built as a practical MERN-stack application to demonstrate full-stack development, REST API design, authentication, database operations, testing, and AI-assisted software development.
