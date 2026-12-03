# Life OS Build Iterations

This is the project history and interview-preparation log. Append a new iteration whenever a feature, file, or meaningful code change is added. Keep completed entries factual: include the problem, the decision, the implementation, how it was verified, and a STAR story that can be refined before an interview.

## Iteration 1.a - Backend package and API stabilization

**Status:** Completed  
**Date:** 2026-12-03

### Goal

Make the job, interview-feedback, and learning API classes compile and be discoverable by Spring Boot.

### What changed

- Aligned Java package declarations in the `job` and `learnings` packages with their source folders and the application's `com.ruchi.lifeos` base package.
- Kept the API resources separate: `/api/jobs`, `/api/interview-feedback`, and `/api/learnings`.
- Used port `8081` for the local Spring API because another Java process was already using `8080`.

### Problem and decision

Some package declarations included `main.java` even though `src/main/java` is the source root. The learning controller also declared a package different from its model and repository. This caused compilation errors; even imports alone would not have made those packages descendants of Spring Boot's default component-scan package. The package declarations were corrected rather than broadening component scanning.

### Verification

- `.\mvnw.cmd package` completed successfully; the existing Spring context test passed (1 test).
- GET requests to all three API resources returned HTTP 200.
- POST followed by GET succeeded for each resource.
- The database is configured as in-memory H2, so the API smoke-test records are temporary and disappear when the application stops.

### STAR interview draft

- **Situation:** The Spring project had controllers and JPA classes for several personal-tracking features, but Maven could not compile the learning controller because Java package declarations did not match the source layout.
- **Task:** Make the API modules compile and ensure Spring Boot could discover their controllers and repositories.
- **Action:** Matched package declarations to `com.ruchi.lifeos.job` and `com.ruchi.lifeos.learnings`, kept each API on a distinct route, built the project, and exercised GET and POST requests against the running service.
- **Result:** The package compiled, the context test passed, and all three API resources responded successfully to create/read smoke tests.

### Interview topics to review

- How Java package names relate to the `src/main/java` source root.
- How Spring Boot's default component scanning follows the application's base package.
- Why separate REST resources need distinct request mappings.
- Why an H2 `mem` database loses data when the application restarts.

## Iteration 2 - Separate React frontend

**Status:** Implemented; build verified; browser verification still needed  
**Date:** 2026-12-03

### Goal

Create a standalone React app that can run on a different port from Spring Boot and help practice React hooks and Recoil while using the existing APIs.

### What changed

- Added the React/TypeScript/Vite application under `frontend/`; it runs on port `5173` and calls the Spring API on port `8081`.
- Added a typed API client for the three GET/POST resources.
- Added Recoil atoms for job applications, interview feedback, and learning topics.
- Added `useLifeOsData`, which uses React hooks to load, refresh, and update shared data.
- Added an overview dashboard, searchable lists, and create forms for the three API areas, with loading and error feedback.
- Configured the API base URL through `VITE_API_BASE_URL`, defaulting to `http://localhost:8081`.

### Problem and decision

The frontend is a separate app in the same repository, not a Maven module. Its source, `node_modules`, and Vite `dist` output are not included in the Spring JAR by default. For local development, run Spring and Vite in separate terminals. For deployment, build and host `frontend/dist` separately from the Spring API.

The first Vite version had audit findings. It was upgraded to Vite `6.4.6`; the subsequent dependency audit reported zero vulnerabilities. Vite reports that Node `21.1.0` is outside its supported engine range, even though the build succeeded. Use a supported Node LTS version for a reliable development/deployment environment.

### Verification

- `npm install` completed.
- `npm run build` passed TypeScript checking and produced the Vite production bundle.
- `npm audit` reported zero vulnerabilities after the Vite update.
- The bundle was approximately 236 KB JavaScript (74.5 KB gzipped) and 17.9 KB CSS (4.9 KB gzipped).
- A full browser run-through was not completed; the dev-server start was interrupted.

### STAR interview draft

- **Situation:** The Spring APIs worked, but there was no UI for entering and reviewing job applications, interview reflections, or learning topics.
- **Task:** Build a separate frontend that talks to the existing backend while keeping the frontend and API independently runnable.
- **Action:** Created a React/TypeScript app with Vite, used React hooks for async API loading and form state, used Recoil for shared feature data, and added typed API calls, search, create forms, loading/error states, and a build-time API URL.
- **Result:** The frontend type-checked and built successfully, and its production bundle is small enough to host separately. Browser-level verification remains a follow-up.

### Interview topics to review

- Why keep a React frontend independently deployable from a Spring Boot API?
- How `useEffect` and `useCallback` are used in the data hook.
- When shared Recoil state is useful versus local component state.
- How `VITE_API_BASE_URL` is embedded at build time.
- How browser CORS applies when the UI and API use different origins.

## Iteration 3 - OpenAPI and Swagger UI

**Status:** Completed  
**Date:** 2026-12-03

### Goal

Make the existing REST endpoints discoverable and interactive through a free, generated API specification and Swagger UI.

### What changed

- Added the `springdoc-openapi-starter-webmvc-ui` dependency (`3.2.1`), which supports Spring Boot 4.
- Added API title, version, and description through `OpenApiConfiguration`.
- Added tags and operation summaries for the job, interview-feedback, and learning resources.
- Configured the Swagger UI path as `/swagger-ui.html`.
- Added an integration test that checks the generated OpenAPI document contains all three API resources.

### Problem and decision

The project uses Spring MVC and Spring Boot 4.2.0. The springdoc 3.x line supports Spring Boot 4; springdoc generates the OpenAPI document from the controller mappings and models, while Swagger UI provides the interactive browser. No custom API server or paid Swagger subscription is needed for local development.

### Verification

- `.\mvnw.cmd test` passed: 3 tests, 0 failures, 0 errors.
- The integration test verified `/v3/api-docs` returns the Life OS metadata and all three API resources.
- The integration test verified `/swagger-ui.html` resolves successfully.
- Restarted Spring Boot and verified Swagger UI returned HTTP 200; `/v3/api-docs` returned the Life OS title and all three API paths.
- Local endpoints:
  - Swagger UI: `http://localhost:8081/swagger-ui.html`
  - OpenAPI JSON: `http://localhost:8081/v3/api-docs`

### STAR interview draft

- **Situation:** The Life OS REST endpoints worked, but their routes and request/response models were not easy to discover or try.
- **Task:** Add interactive API documentation without hand-maintaining a separate API specification.
- **Action:** Integrated springdoc with Spring MVC, added API metadata and operation descriptions, and added a test for the generated OpenAPI document.
- **Result:** The test suite verifies that the OpenAPI JSON and Swagger UI are available and that the generated specification lists the three existing resources.

### Interview topics to review

- OpenAPI is the machine-readable API contract; Swagger UI renders and exercises that contract.
- How springdoc discovers Spring MVC mappings and Java model types.
- Why API documentation should be checked alongside controller changes.
- Swagger UI is not authentication or authorization; secure its endpoints when Spring Security is introduced.

## Iteration 4 - Production readiness (planned)

**Status:** Not implemented

Before calling the app production-ready:

- Replace in-memory H2 with a persistent database and schema migrations.
- Restrict Spring CORS to the actual frontend origin instead of wildcard origins.
- Decide and implement authentication before storing personal job-search or interview data.
- Use a supported Node LTS version and record the required runtime versions.
- Add automated API and frontend tests, then run a browser smoke test for loading, creating, and refreshing records.
- Configure production frontend and API URLs, HTTPS, and deployment-specific secrets.

This is a plan only; do not describe these items as completed work in an interview.

## Iteration 5 - Clickable job posting link

**Status:** Completed  
**Date:** 2026-12-03

### Goal

Save a job posting URL with each job application and make it directly accessible from the React UI.

### What changed

- Added optional `jobUrl` to the job application API model, with a 2048-character limit and server-side HTTP(S) URL validation.
- Enabled request validation on job creation and documented the invalid-URL `400` response in OpenAPI.
- Added a URL input to the React job form and included the value in create requests.
- Added an “Open job posting” link to job cards. Links are limited to HTTP(S), open in a new tab, and use `noopener noreferrer`.
- H2's schema update adds the `job_url` column automatically. A schema migration will be needed when moving to a persistent database.

### Problem and decision

Job applications previously had no way to retain the original listing, making it harder to return to the posting. The URL is optional so existing application flows remain valid. The backend rejects unsupported schemes, and the UI independently verifies the scheme before rendering an external link to avoid turning stored data into an unsafe link.

### Verification

- `.\mvnw.cmd test` passed: 5 tests, 0 failures, 0 errors. Added API checks that a valid HTTPS URL is saved and a `javascript:` URL receives HTTP 400.
- `npm run build` passed TypeScript checking and produced the Vite production bundle.
- Browser-level interaction was not exercised in this iteration.

### STAR interview draft

- **Situation:** Job applications could be tracked in Life OS, but the original job listing URL was not saved, so users had to find postings again manually.
- **Task:** Add a clickable posting link without allowing unsafe schemes or breaking existing job records.
- **Action:** Added the optional `jobUrl` field to the Spring/JPA model, applied request validation, exposed it through the API/OpenAPI contract, added it to the React form, and rendered only HTTP(S) links with safe new-tab attributes.
- **Result:** The backend integration tests verify valid links are persisted and unsupported schemes are rejected; the frontend type-checks and builds successfully.

### Interview topics to review

- How Jakarta Bean Validation is activated for Spring MVC request bodies with `@Valid`.
- Why URL validation should happen on the server even when the browser uses `type="url"`.
- Why external links opened with `target="_blank"` should include `rel="noopener noreferrer"`.
- How ORM schema updates differ from versioned database migrations.

## Iteration 6 - PostgreSQL persistence

**Status:** Backend configured; local PostgreSQL connection smoke test pending
**Date:** 2026-12-03
**Builds on:** Iteration 1.a (API persistence), Iteration 5 (job posting field)

### Goal

Replace the runtime in-memory H2 database with the locally installed PostgreSQL database so application data survives Spring restarts.

### What changed

- Added the PostgreSQL JDBC driver for runtime use and limited H2 to the test scope.
- Configured the application to use `jdbc:postgresql://localhost:5432/lifeos` and the `lifeos_app` database role by default.
- Read the app database password from the required `LIFE_OS_DB_PASSWORD` environment variable rather than storing credentials in source.
- Added test-only H2 configuration so the integration tests remain isolated from a developer's local PostgreSQL instance.
- Kept Hibernate schema updates enabled for this initial local setup; add versioned migrations before relying on schema changes in production.

### Problem and decision

The previous `jdbc:h2:mem:lifeosdb` database existed only in process memory and was lost on application restart. PostgreSQL is now the runtime database, while test cases use an isolated in-memory H2 database for repeatable test runs. The application-specific PostgreSQL role keeps the API from using the `postgres` administrator account.

### Verification

- `.\mvnw.cmd test` passed: 5 tests, 0 failures, 0 errors, using test-only H2.
- Local PostgreSQL 17.12 and the `lifeos_app` role/database were created by the developer.
- Starting Spring against the local PostgreSQL instance and exercising the API remains to be verified.

### STAR interview draft

- **Situation:** Life OS used in-memory H2, so job, interview, and learning records disappeared whenever the API restarted.
- **Task:** Move runtime persistence to PostgreSQL without making automated tests depend on an external local database.
- **Action:** Added the PostgreSQL JDBC driver, configured environment-based credentials and an application-specific DB role, and retained H2 only in test scope with a dedicated test configuration.
- **Result:** The backend integration suite still passes independently. The final local PostgreSQL connection and API persistence smoke test is the next verification step.

### Interview topics to review

- Why local/test databases may differ from the production database, and the compatibility risks of that choice.
- Why an application should connect with a least-privilege database role rather than a database superuser.
- Why passwords belong in environment-specific secret storage rather than source control.
- Why Hibernate `ddl-auto=update` is convenient locally but versioned migrations are more reliable for shared deployments.

## Iteration 7 - SQL practice and frontend organization

**Status:** Implemented; builds verified
**Date:** 2026-12-03
**Builds on:** Iteration 2 (React frontend), Iteration 6 (PostgreSQL)

### Goal

Make it easier to understand the frontend, create records through its UI, and inspect/practice queries against the PostgreSQL schema.

### What changed

- Split the single large React app view into page components under `frontend/src/pages/`.
- Moved shared icons and record UI elements into `frontend/src/components/`, and date/text/URL helpers into `frontend/src/utils/`.
- Added `docs/queries.sql` with `psql` navigation commands, table/column/constraint/index inspection, and SQL interview exercises including top-two queries and `ROW_NUMBER`.
- Updated the frontend README with PostgreSQL-backed startup steps, UI data-entry walkthroughs, and the revised frontend folder map.

### Problem and decision

The original `App.tsx` combined navigation, filtering, shared UI elements, and four page views, making it harder to find and change a specific feature. The refactor keeps the existing visual design and behavior while separating page-specific rendering and reusable UI/utilities. SQL examples use the actual PostgreSQL table/column names and focus on job data already represented by the schema.

### Verification

- `npm run build` passed TypeScript checking and generated the production bundle.
- `.\mvnw.cmd test` passed: 5 tests, 0 failures, 0 errors.
- GET requests to `/api/jobs`, `/api/interview-feedback`, and `/api/learnings` all succeeded against the running PostgreSQL-backed API.
- The developer confirmed the UI loaded data from PostgreSQL. A visual browser review was not performed in this change.

### STAR interview draft

- **Situation:** The Life OS frontend worked, but its main component mixed multiple pages and shared controls, while database exploration required remembering table details and SQL syntax.
- **Task:** Improve code navigation, explain how to enter records through the UI, and provide practical SQL learning examples against the real schema.
- **Action:** Extracted page views, reusable components, and pure formatting/URL helpers; documented the UI create flows; and added `psql` inspection commands and ranking/search queries.
- **Result:** The frontend still builds, backend tests pass, all three APIs respond against PostgreSQL, and the project now has a reusable SQL practice reference.

### Interview topics to review

- How component boundaries improve React maintainability without changing the user-facing behavior.
- Why pure formatting and URL validation functions belong outside page rendering.
- How `information_schema` and `pg_indexes` expose PostgreSQL schema metadata.
- How `LIMIT`, `ILIKE`, `ROW_NUMBER()`, and `PARTITION BY` solve different top-N query problems.

## Template for the next iteration

Copy this section when adding the next meaningful feature:

```markdown
## Iteration N - Short feature name

**Status:** In progress / Completed
**Date:** YYYY-MM-DD

### Goal
What user or technical problem is being solved?

### What changed
- Files, APIs, UI, or behavior added/changed.

### Problem and decision
What issue came up, what options were considered, and why was this approach chosen?

### Verification
- Commands/tests run and actual results.

### STAR interview draft
- **Situation:**
- **Task:**
- **Action:**
- **Result:**

### Interview topics to review
- Concepts or trade-offs to explain.
```

## Documentation history and change policy

This log is append-only. Do not silently replace completed iteration details. Each new iteration should include a `Builds on` reference when it extends earlier work. For corrections or status changes, append an amendment that records the previous value, the new value, the date, and why it changed.

### Amendment A1 - 2026-12-03 - Iteration numbering

- **Previous heading:** `Iteration 3 - Production readiness (planned)`.
- **Current heading:** `Iteration 4 - Production readiness (planned)`.
- **Why:** OpenAPI/Swagger was added as Iteration 3, so the existing production-readiness plan moved to the next number. Its planned work was retained.

### Amendment A2 - 2026-12-03 - Swagger verification status

- **Previous status:** Swagger verification was pending.
- **Current status:** Completed after `.\mvnw.cmd test` passed with 3 tests and the restarted app returned HTTP 200 for Swagger UI and OpenAPI JSON.
- **Why:** The status was updated after the implementation was verified. The earlier pending state is retained here for history.

### Rule for future changes

- **New feature or file:** Append a numbered iteration and reference the prior iteration it builds on; do not rewrite older iteration sections.
- **Correction or changed result:** Append an amendment with the old value, new value, date, and reason. Keep the earlier text available as history.
- **Interview story:** Update the current iteration's STAR draft only by appending an amendment or a clearly dated refinement; do not erase the earlier draft.

### Amendment A3 - 2026-12-03 - PostgreSQL connection verification

- **Previous status:** Iteration 6 stated that the local PostgreSQL connection and API smoke test were pending.
- **Updated result:** Spring startup logs reported PostgreSQL 17.12 through HikariCP; POST and GET for a job succeeded; GET requests for jobs, interview feedback, and learnings all returned successfully; the developer confirmed the UI loaded PostgreSQL-backed data.
- **Still to verify:** Restarting Spring and confirming the same saved row remains afterward.
- **Why:** The local runtime checks completed after the original iteration entry was written; this amendment preserves its earlier pending status while recording the new evidence.
