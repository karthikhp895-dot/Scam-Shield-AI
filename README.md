# ScamShield-AI

ScamShield-AI is a full-stack MERN web application that helps users evaluate suspicious SMS messages, emails, job offers, and URLs before clicking or replying. Using a transparent, rule-based detection engine (with zero external AI APIs), it calculates a 0–100 risk score, assigns a risk level (`Low`, `Medium`, `High`), identifies the scam category, lists weighted detection reasons, and provides actionable safety tips.

## Features

- **JWT Authentication & Protected Routes**: Register, login, logout, and persistent session verification via `/api/auth/me`.
- **Message & URL Analyzer**: Submit suspicious text, a URL, or both to inspect scam patterns, weighted rules, and 3–5 tailored safety recommendations.
- **Rule-Based Detection Engine**:
  - **Text Analysis**: Urgency and threat phrases, money/prize/lottery lures, job advance-fee patterns, requests for OTP/PIN/password/card/Aadhaar details, and bank, courier, or government impersonation.
  - **URL Analysis**: Raw IP hosts, URL shorteners, missing HTTPS (`http://`), excessive subdomains, lookalike brand domains, risky TLDs, and `@` credential/redirect obfuscation.
- **Scan History**: Paginated list of past checks with risk-level filtering (`Low`, `Medium`, `High`), expandable details, and delete actions.
- **Confirmed Scam Reporting**: Mark any saved analysis as a confirmed scam with an optional note.
- **Security Dashboard**: Summary metrics, risk-level breakdown chart, and top scam categories powered by a MongoDB `$facet` aggregation pipeline.
- **Defensive UX & Security**: Client and server validation, loading spinners, empty states, friendly error alerts, `helmet`, `cors`, and `express-rate-limit`.

## Technologies

- **Backend**: Node.js (ES Modules), Express.js, MongoDB, Mongoose, `bcryptjs`, `jsonwebtoken`, `express-validator`, `helmet`, `cors`, `express-rate-limit`
- **Frontend**: React 18, Vite, React Router, Axios, plain responsive CSS
- **Testing**: Jest, Supertest, `mongodb-memory-server`, Vitest, React Testing Library, `@testing-library/user-event`

## Architecture

```text
ScamShield-AI/
├── server/
│   ├── src/
│   │   ├── config/          # Environment variables and MongoDB connection
│   │   ├── models/          # Mongoose schemas (User, Analysis)
│   │   ├── middleware/      # Auth guard, express-validator rules, error handler
│   │   ├── services/        # Business logic, rules.js, urlAnalyzer.js, detectionEngine.js
│   │   ├── controllers/     # Thin HTTP request/response handlers
│   │   ├── routes/          # Express route definitions
│   │   ├── utils/           # AppError, asyncHandler, JWT token helpers
│   │   ├── app.js           # Express app setup and middleware wiring
│   │   └── server.js        # Database connection and HTTP server entry point
│   ├── tests/               # Unit tests (detectionEngine) and API tests (Supertest)
│   └── .env.example
├── client/
│   ├── src/
│   │   ├── api/             # Axios instance and endpoint wrappers
│   │   ├── components/      # Reusable UI components and React tests
│   │   ├── context/         # AuthContext for session state
│   │   ├── hooks/           # useAuth hook
│   │   ├── pages/           # Login, Register, Analyze, History, Dashboard
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env.example
└── README.md
```

### Request Flow

1. **Client** validates form inputs and sends requests through Axios (`client/src/api/client.js`), attaching the JWT `Bearer` token automatically.
2. **Routes & Validators** check authentication (`protect`) and validate payloads (`express-validator`).
3. **Controllers** (`asyncHandler`) pass validated inputs to **Services**.
4. **Detection Engine** (`detectionEngine.js` + `urlAnalyzer.js` + `rules.js`) computes deterministic scores and **Mongoose Models** persist/aggregate records in MongoDB.
5. **Centralized Error Handler** (`errorMiddleware.js`) normalizes operational, validation, JWT, and Mongoose errors into consistent JSON responses.

### API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create a user account and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Bearer | Get current authenticated user |
| `POST` | `/api/analyze` | Bearer | Analyze text/URL and save result |
| `GET` | `/api/analyses` | Bearer | List user history (`?page=&limit=&risk=`) |
| `GET` | `/api/analyses/:id` | Bearer | Fetch single analysis by ID |
| `DELETE` | `/api/analyses/:id` | Bearer | Delete an analysis by ID |
| `PATCH` | `/api/analyses/:id/report` | Bearer | Mark analysis as confirmed scam with note |
| `GET` | `/api/stats` | Bearer | Aggregated user stats, risk breakdown, top categories |

## Setup

### Prerequisites

- Node.js v18+ (tested on Node v26)
- MongoDB running locally or a MongoDB Atlas connection string

### 1. Configure Backend

```powershell
cd server
copy .env.example .env
npm install
```

Update `server/.env` with your `MONGO_URI` and a strong `JWT_SECRET`.

### 2. Configure Frontend

```powershell
cd client
copy .env.example .env
npm install
```

## Run Instructions

### Development Mode

Start the backend in one terminal:

```powershell
cd server
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd client
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://localhost:5000`.

### Production Frontend Build

```powershell
cd client
npm run build
```

### Run Tests

Backend unit and API integration tests (uses `mongodb-memory-server`):

```powershell
cd server
npm test
```

Frontend React component tests:

```powershell
cd client
npm test
```

## Screenshots
## Screenshots

### Login
![Login](docs/screenshots/login.png)

### Analyze
![Analyze](docs/screenshots/analyze.png)

### History
![History](docs/screenshots/history.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)
## Known Limitations

1. **Rule-Based Detection**: Scam scoring relies on explicit regex patterns and URL heuristics rather than contextual language understanding, so novel scam phrasing outside configured rules may score lower.
2. **English-Focused Patterns**: Text rules primarily target English keywords and Indian/global banking and courier terminology; scams written in other languages or disguised with heavy leetspeak may be missed.
3. **False Positives**: Legitimate messages that contain urgent wording, banking brand names, OTP warnings, or shortened links (such as marketing SMS) can trigger medium or high scores.
4. **No Real-Time URL Reputation**: The URL analyzer inspects link structure offline and does not query live threat intelligence feeds, SSL certificate status, or domain WHOIS age.

## AI Development Experience

Document your hands-on workflow with **Code0** across 3 to 5 tasks below:

### Code0 Task 1: [Placeholder — Project Scaffolding & Auth API Setup]
- **Goal**: _Describe the prompt/task given to Code0 (e.g., setting up Express, Mongoose User model, JWT middleware, and centralized error handling)._
- **What Worked Well**: _Note what Code0 generated accurately on the first pass._
- **Refinements Made**: _Note any manual adjustments or follow-up prompts you needed._

### Code0 Task 2: [Placeholder — Rule-Based Detection Engine & URL Analyzer]
- **Goal**: _Describe how you used Code0 to separate `rules.js`, `urlAnalyzer.js`, and `detectionEngine.js`._
- **What Worked Well**: _Note how modular rule weights or URL checks were structured._
- **Refinements Made**: _Note any weight tuning or false-positive fixes you applied._

### Code0 Task 3: [Placeholder — MongoDB Aggregation Pipeline & History APIs]
- **Goal**: _Describe building paginated history filtering, scam reporting, and the `/api/stats` `$facet` pipeline._
- **What Worked Well**: _Note clean service/controller separation or validation checks._
- **Refinements Made**: _Note any edge-case fixes (e.g., empty stats or ownership checks)._

### Code0 Task 4: [Placeholder — React UI & Automated Test Suite]
-## AI Development Experience

I built this project with the Code0 VS Code extension, working phase by phase from a master prompt.

### Task 1: Project setup and authentication
- **Prompt:** Set up the MERN structure, environment configs, MongoDB connection, User model, and register/login APIs with JWT.
- **Result:** Code0 generated the server and client folders, the User model, and the auth routes.
- **Learned:** Environment variables must each be on their own line. A joined `MONGO_URI` and `JWT_SECRET` line caused a write concern error on registration.

### Task 2: Scam analysis engine
- **Prompt:** Build an Analyze API that scores SMS, emails, and links, and returns a risk score, reasons, and safety tips.
- **Result:** Code0 generated the scoring logic and the Analyze page with a score bar.
- **Learned:** Testing with both a phishing sample and a safe message shows whether the scoring is balanced.

### Task 3: History, reporting, and filters
- **Prompt:** Add a History page with High/Medium/Low filters, pagination, delete, and a way to mark a check as a confirmed scam with a note.
- **Result:** Code0 generated the History APIs and the page.
- **Learned:** Pagination and filters need to be handled on the server so large histories stay fast.

### Task 4: Dashboard and debugging
- **Prompt:** Add a dashboard with total checks, average score, a risk breakdown chart, and top categories.
- **Result:** Code0 generated the stats API and the dashboard charts.
- **Learned:** I moved from local MongoDB to MongoDB Atlas, fixed Atlas IP access, and found that the Vite proxy returns a 500 when the backend is not running. Running the server with `node src/server.js` avoided restart loops caused by OneDrive syncing `node_modules`.
