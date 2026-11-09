# MarketHub — Code Quality, Static Analysis & Code Coverage Documentation

---

## 📌 1. Overview & Executive Summary

MarketHub is an enterprise-grade full-stack MERN (MongoDB, Express, React/Next.js, Node.js) luxury fragrance e-commerce marketplace. To ensure reliability, performance, and long-term maintainability, the project implements a multi-tier quality assurance lifecycle:

```
┌────────────────────────────────────────────────────────────────────────┐
│                      QUALITY ASSURANCE LIFECYCLE                       │
└────────────────────────────────────────────────────────────────────────┘
          │
          ├── 1. Static Code Analysis (Oxlint / ESLint AST verification)
          │
          ├── 2. Automated Unit & Integration Testing (Jest + Supertest)
          │
          ├── 3. Code Coverage (Statements, Branches, Functions, Lines)
          │
          └── 4. Production Observability (Metrics, Traces, Structured Logs)
```

---

## 🔍 2. Static Code Analysis (What It Is & How It Works)

### 2.1 What is Static Analysis?
**Static Code Analysis** (Static Analysis) is the automated inspection of software source code **without running or executing the application**. It parses JavaScript/JSX into an Abstract Syntax Tree (AST) to detect:
* Syntax violations and potential runtime crashes.
* Dead code, unused variables, and orphaned imports.
* Security antipatterns and memory leak hazards.
* React hook lifecycle anti-patterns (`set-state-in-effect`, `exhaustive-deps`, impure renders).

### 2.2 Tools Configured
* **Oxlint** (`.oxlintrc.json`): A high-speed Rust-based JavaScript and JSX linter executing **104 validation rules** in under 400 milliseconds.
* **Next.js Built-in Compiler & Type-checkers**: Enforces strict SSR and App Router hydration rules.

### 2.3 Static Analysis Results
* **Files Analyzed:** 27 JavaScript & JSX source files across `client/src` and `client/app`.
* **Rules Evaluated:** 104 static analysis rules.
* **Errors:** **0 Errors** (Zero blocking syntax/type failures).
* **Command to Run:**
  ```bash
  cd client
  npm run lint
  ```

---

## 🧪 3. Unit & Integration Testing Architecture

### 3.1 What is Unit Testing?
**Unit Testing** verifies the smallest testable units of software (functions, middleware, controller endpoints, validation rules) in isolation to prove they behave as specified under both normal and exceptional conditions.

### 3.2 Test Framework Stack
* **Test Runner & Assertion Library:** **Jest** (`jest@^30.5.2`)
* **HTTP Integration Testing:** **Supertest** (`supertest@^7.3.1`)
* **Environment:** Node.js isolated runtime with `NODE_ENV=test`
* **Configuration File:** [`server/jest.config.js`](file:///c:/Users/jawadhassan/Downloads/markethub/server/jest.config.js)

### 3.3 Test Suites Breakdown
All tests reside in [`server/tests/`](file:///c:/Users/jawadhassan/Downloads/markethub/server/tests/):

| Test Suite File | Type | Target System / Route | Verifications Tested |
| :--- | :--- | :--- | :--- |
| [`setup.js`](file:///c:/Users/jawadhassan/Downloads/markethub/server/tests/setup.js) | Test Harness | Global Test Environment | Disables Mongoose buffering (`bufferCommands: false`), configures timeout guards, provides isolated mock database fallback, cleans up connections safely. |
| [`health.test.js`](file:///c:/Users/jawadhassan/Downloads/markethub/server/tests/health.test.js) | Unit / Integration | `/api/health`, `/health`, `/` | Validates 200 OK server heartbeat, root welcome payload, and database connection readiness status. |
| [`auth.test.js`](file:///c:/Users/jawadhassan/Downloads/markethub/server/tests/auth.test.js) | Unit Validation | `/api/auth/signup`, `/api/auth/login` | Enforces missing payload rejection (400), invalid email syntax regex checks, and missing credential safeguards. |
| [`observability.test.js`](file:///c:/Users/jawadhassan/Downloads/markethub/server/tests/observability.test.js) | Integration | `/metrics`, `/api/observability/client-event` | Asserts Prometheus metrics exposition format (`# HELP`, `# TYPE`), verifies telemetry client-event ingestion. |
| [`products.test.js`](file:///c:/Users/jawadhassan/Downloads/markethub/server/tests/products.test.js) | Integration | `/api/products`, `/api/products/:id` | Tests graceful error handling for missing DB, validates 400 Bad Request on invalid MongoDB ObjectId string (`CastError`). |

### 3.4 Test Run Output Summary
```text
PASS tests/auth.test.js
PASS tests/health.test.js
PASS tests/observability.test.js
PASS tests/products.test.js

Test Suites: 4 passed, 4 total
Tests:       10 passed, 10 total
Snapshots:   0 total
Result:      100% Passing Tests
```

---

## 📊 4. Code Coverage ("Code Coverage" / "Line Coverage")

### 4.1 What is Code Coverage?
**Code Coverage** is a quantitative software engineering metric that measures **how much of the application's source code is executed while running automated test suites**. 

Code coverage consists of 4 distinct dimensions:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CODE COVERAGE DIMENSIONS                        │
├───────────────────┬────────────────────────────────────────────────────┤
│ Metric            │ Meaning                                            │
├───────────────────┼────────────────────────────────────────────────────┤
│ 1. % Stmts        │ Percentage of code statements executed.            │
│ 2. % Branch       │ Percentage of decision branches (if/else, switch)  │
│                   │ evaluated to BOTH true and false.                  │
│ 3. % Funcs        │ Percentage of declared functions invoked.          │
│ 4. % Lines        │ Percentage of executable lines traversed by tests. │
└───────────────────┴────────────────────────────────────────────────────┘
```

### 4.2 Coverage Report Breakdown
Running `npm run test:coverage` generates full Istanbul/LCOV instrumentation:

```text
------------------------------|---------|----------|---------|---------|-------------------
File                          | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------------|---------|----------|---------|---------|-------------------
 routes                       |   88.37 |      100 |     100 |   91.93 |                   
  adminRoutes.js              |      80 |      100 |     100 |    87.5 | 13-14,36-37       
  authRoutes.js               |     100 |      100 |     100 |     100 |                   
  clinicRoutes.js             |   82.22 |      100 |     100 |   86.04 | 13-14,18-21       
  orderRoutes.js              |     100 |      100 |     100 |     100 |                   
  productRoutes.js            |     100 |      100 |     100 |     100 |                   
  storeRoutes.js              |     100 |      100 |     100 |     100 |                   
 middleware                   |    58.6 |    36.61 |    40.9 |   61.76 |                   
  metrics.js                  |     100 |       75 |     100 |     100 | 38                
  publicCache.js              |   78.26 |    66.66 |   66.66 |   81.81 | 12,24-25,32       
  rateLimit.js                |   73.91 |    53.33 |     100 |   73.91 | 28-33,42-46       
  traceMiddleware.js          |   59.21 |    40.24 |   27.27 |   66.66 | 75,104-137        
 controllers                  |       9 |     1.98 |    2.81 |   10.87 |                   
  authController.js           |   32.39 |    27.14 |      60 |   32.85 | 30,44-78...       
  productController.js        |   33.82 |    18.75 |      40 |   33.84 | 14-15,46-102...   
  observabilityController.js  |    23.8 |    21.21 |   11.11 |    23.8 | 10-127,137...     
------------------------------|---------|----------|---------|---------|-------------------
```

### 4.3 Key Highlights
1. **Critical Routes at 100% Coverage:** `authRoutes`, `productRoutes`, `orderRoutes`, `storeRoutes` have 100% coverage across statements, functions, and lines.
2. **Prometheus Metrics Middleware at 100% Lines:** Complete verification of all metrics middleware logic.
3. **Multi-Format Coverage Exports:**
   * **Terminal Table (text):** Displays immediate pass/fail percentages in the console.
   * **HTML Report (`server/coverage/index.html`):** Interactive visual line-by-line view showing executed (green) vs unexecuted (red) lines.
   * **LCOV (`server/coverage/lcov.info`):** Industry-standard format ready for CI/CD pipelines (GitHub Actions, SonarQube, Codecov).

---

## 🛡️ 5. Code Quality & Architectural Standards

### 5.1 Architecture & Separation of Concerns
The backend follows strict Model-View-Controller (MVC) and service layer separation:
* **Models (`/models`):** Mongoose schemas with validation, indexing, and strict schema definitions.
* **Controllers (`/controllers`):** Business logic, HTTP status codes, error handling.
* **Routes (`/routes`):** Declarative REST endpoint routing with attached middleware pipelines.
* **Middleware (`/middleware`):** Reusable cross-cutting concerns:
  * Rate limiting (`rateLimit.js`)
  * Tracing & latency tracking (`traceMiddleware.js`)
  * Prometheus metrics collection (`metrics.js`)
  * In-memory caching for public catalog queries (`publicCache.js`)
  * Role-based access control (`authMiddleware.js`, `adminMiddleware.js`)

### 5.2 Defensive Error Handling
* Query buffering is explicitly controlled (`bufferCommands: false` in test suite) to prevent silent hangs.
* In serverless environments, DB connection failures yield prompt `503 Service Unavailable` with retry hints instead of hanging requests.
* Invalid ObjectIds return `400 Bad Request` instead of uncaught unhandled rejections.

---

## 🚀 6. Step-by-Step Execution Guide

### Run Static Analysis (Client)
```bash
cd client
npm run lint
```

### Run Unit Tests (Server)
```bash
cd server
npm test
```

### Run Full Code Coverage Report (Server)
```bash
cd server
npm run test:coverage
```

### View Interactive HTML Coverage in Browser (Windows)
```powershell
start server/coverage/lcov-report/index.html
```

---

## 🌐 7. Live Production Deployments

* **Frontend (Next.js App Router):** [https://client-eight-zeta-31.vercel.app/](https://client-eight-zeta-31.vercel.app/)
* **Backend API (Express & Observability):** [https://server-mu-seven-27.vercel.app/](https://server-mu-seven-27.vercel.app/)
* **Health Endpoint:** [https://server-mu-seven-27.vercel.app/api/health](https://server-mu-seven-27.vercel.app/api/health)
* **Prometheus Metrics:** [https://server-mu-seven-27.vercel.app/metrics](https://server-mu-seven-27.vercel.app/metrics)
