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
- **Later change:** Iteration 11 replaces Hibernate's schema-update role with Liquibase; Hibernate remains the JPA implementation for application data.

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

## Iteration 8 - Long interview reflection fields

**Status:** Code and migration added; local PostgreSQL migration and regression test verification pending
**Date:** 2026-12-03
**Builds on:** Iteration 6 (PostgreSQL persistence), Iteration 7 (UI record entry)

### Goal

Allow interview questions and reflection notes longer than PostgreSQL's default 255-character `VARCHAR` limit.

### What changed

- Mapped `questionsAsked`, `whatIMissed`, `whatILearned`, and `nextAction` as PostgreSQL `TEXT` columns.
- Added a regression test that posts reflection strings longer than 255 characters.
- Added `docs/sql/2026-12-03-interview-feedback-text-columns.sql` to widen the existing table columns without deleting saved data.

### Problem and decision

The server reported `value too long for type character varying(255)` during an interview-feedback insert. JPA maps unannotated Java `String` fields to limited-length columns by default. Reflection fields are free-form text, so `TEXT` is appropriate; company, round, and short feeling/status values remain regular strings.

Changing the entity alone does not reliably alter existing PostgreSQL columns when Hibernate is configured with `ddl-auto=update`. The included SQL migration must be run against the existing `lifeos` database.

### Verification

- The Spring console error identifies the insert failure and PostgreSQL's 255-character limit.
- The regression test is added but could not be run in this environment: `.\mvnw.cmd test` returned `Access is denied` before Maven emitted build output.
- PostgreSQL column migration and a UI save with long text are pending.

### STAR interview draft

- **Situation:** Saving interview reflections through the UI failed with HTTP 500 when a free-form field exceeded the database column limit.
- **Task:** Preserve long interview notes and make sure existing PostgreSQL data stays intact.
- **Action:** Changed the long-form JPA fields to `TEXT`, added a regression test, and prepared an `ALTER TABLE` migration that widens only those columns.
- **Result:** The code and migration are ready; verification against the local PostgreSQL database and test suite remains pending.

### Interview topics to review

- Why `VARCHAR(255)` is a poor fit for long-form notes.
- How PostgreSQL `TEXT` differs from bounded `VARCHAR`.
- Why changing JPA annotations does not necessarily migrate an existing schema.
- How a safe type-widening migration preserves existing column values.

## Iteration 9 - Interview process and quick notes

**Status:** Implemented; database migration and builds pending verification
**Date:** 2026-12-04
**Builds on:** Iteration 7 (frontend organization), Iteration 8 (long interview text)

### Goal

Capture the interview process and a concise summary alongside existing interview feedback.

### What changed

- Added optional `interviewProcess` and `quickNotes` text fields to the interview-feedback entity and API model.
- Added both fields to the interview notes form and display them on saved interview cards.
- Added a regression assertion that both values survive an API create request, including values longer than 255 characters.
- Added `docs/sql/2026-12-04-interview-process-quick-notes.sql` to add both PostgreSQL columns while preserving existing rows.

### Problem and decision

Interview feedback previously recorded a round and detailed reflections but had no dedicated place to capture the overall stages/process or a short takeaway. Both fields are optional free-form text so users can describe processes that differ between companies and keep quick notes concise without imposing a fixed workflow.

The existing PostgreSQL table needs the included `ALTER TABLE` migration before the updated application can reliably use the new columns. `ddl-auto=update` is not relied on to evolve the shared local schema.

### Verification

- Regression test updated to create long `interviewProcess`, `quickNotes`, and reflection values.
- Apply the SQL migration, then run `.\mvnw.cmd test` and `npm run build`.
- Save an interview from the UI and confirm both new fields appear on the card and in `psql`.

### STAR interview draft

- **Situation:** Interview notes captured the round and detailed feedback, but there was no dedicated field for the full interview sequence or a short summary.
- **Task:** Add two optional fields and carry them consistently from UI entry through PostgreSQL persistence and display.
- **Action:** Extended the JPA/API model and TypeScript types, added the fields to the UI form and card, wrote a safe additive migration, and expanded the API regression test.
- **Result:** The implementation is in place; database and build verification remain pending.

### Interview topics to review

- How a nullable additive migration can extend a live table without rewriting old records.
- When a free-form process description is more flexible than a hard-coded stage enum.
- How API contract fields must stay aligned across persistence entities, TypeScript types, forms, and API responses.

### Amendment A4 - 2026-12-04 - Interview fields regression tests

- **Previous verification:** The backend regression test was pending because the assistant's Maven invocation was blocked by the sandbox.
- **Updated result:** The developer ran `.\mvnw.cmd test` locally and reported 6 tests passed.
- **Still to verify:** Apply both interview-feedback SQL migrations, restart the API, and save/read the new fields through the UI and PostgreSQL.
- **Why:** The local test result verifies the backend regression suite; database migration and UI persistence are separate runtime checks.

## Iteration 10 - Possible questions on learning topics

**Status:** Implemented; backend tests and frontend build passed
**Date:** 2026-12-04
**Builds on:** Iteration 7 (frontend organization), Iteration 9 (learning entry flow)

### Goal

Keep a study prompt list with each learning topic: what interview or revision questions might be asked about it?

### What changed

- Added the optional `possibleQuestions` property to the Java learning entity and TypeScript learning-topic model.
- Added a multiline input to the learning-entry form, show saved content on learning cards, and include it in learning search.
- The API accepts and returns the field as part of each learning topic.
- The database column is created by Liquibase; its schema-migration details are documented separately in Iteration 11.

### Problem and decision

A topic title and personal notes capture what was learned, but not how that knowledge may be tested. A single optional text field lets the learner record likely question areas in their own words, without requiring a fixed list or a separate question entity/table.

### Verification

- `.\mvnw.cmd clean test` passed: 7 tests, 0 failures, 0 errors; includes a create/read API round-trip for `possibleQuestions`.
- `npm run build` passed, including TypeScript checks.

### STAR interview draft

- **Situation:** The learning tracker stored topics and notes, but did not help turn a topic into interview or revision practice.
- **Task:** Add a simple way to capture likely questions alongside the topic and keep the data consistent through the UI, API, and database.
- **Action:** Added `possibleQuestions` to the learning model and form, displayed and searched it, and verified that the API round-trip preserves it. Liquibase owns the database-column migration.
- **Result:** Each topic can now include the question areas a learner should be ready to answer, without changing how existing learning records are read.

### Interview topics to review

- How an optional nullable field can be introduced while old records remain valid.
- How a field moves through the form, TypeScript model, JSON API, Java entity, and database.
- Why question prompts are stored as free-form text rather than a rigid question schema.

## Iteration 11 - Liquibase schema management

**Status:** Implemented; H2 backend tests and frontend build passed; local PostgreSQL verification pending
**Date:** 2026-12-04
**Builds on:** Iteration 6 (PostgreSQL persistence), Iterations 8-10 (database changes and learning entry flow)

### Goal

Replace automatic Hibernate schema updates and untracked hand-run SQL changes with explicit, ordered Liquibase migrations. Keep Hibernate for runtime persistence and explain how both tools work together.

### What changed

- Added the Spring Boot Liquibase starter and a master changelog at `src/main/resources/db/changelog/db.changelog-master.xml`.
- The changelog creates the three application tables on a new database, widens long interview fields, adds the interview process/quick-notes columns, and adds the learning `possible_questions` column.
- `possible_questions` is nullable `VARCHAR(10000)`; its changesets add it when missing and widen an existing shorter column without discarding its values.
- The PostgreSQL changelog uses `TEXT` for long interview fields; H2 gets a large `VARCHAR` equivalent because H2 reports `TEXT` as `CLOB`, which does not match Hibernate's `text` mapping during schema validation.
- Additive changesets check for existing tables or columns before creating them. This allows an existing Hibernate-managed database to be adopted without recreating tables or replaying duplicate `ADD COLUMN` statements.
- Set `spring.jpa.hibernate.ddl-auto=validate`: Liquibase owns schema changes; Hibernate checks that the database shape is compatible with the entity mappings.
- Kept the former Hibernate `update` and test `create-drop` settings commented as alternatives. The comments explain that Liquibase must be disabled before choosing Hibernate to manage a schema.
- Retained the older hand-run SQL files as historical documentation; do not run them in addition to the equivalent Liquibase changesets on the same database.

### Problem and decision

Hibernate is still used by this application, but its schema-update feature is no longer the schema-change workflow. Hibernate maps Java entities to SQL and performs runtime persistence; Liquibase versions and applies database schema changes. They complement one another.

`ddl-auto=update` is convenient while prototyping, but it does not provide a reviewed migration history or a reliable cross-environment deployment sequence. A shared application needs a repeatable account of which schema changes ran, where they ran, and in what order. Liquibase records that history in `DATABASECHANGELOG` and serializes concurrent migration attempts with `DATABASECHANGELOGLOCK`.

The changelog is additive and has no table-drop operation. On an existing database, table creation changesets are marked as already satisfied when their tables exist, and column-add changesets are marked satisfied when those columns already exist. Missing columns are added. Hibernate validation then checks the result against the Java mappings. This is designed to preserve existing rows; a production rollout should still take a backup and inspect the generated/current schema before deployment.

### Project files and configuration

**Why is the changelog under `src/main/resources`?**

`src/main/resources` is Maven's standard runtime-resource directory. Maven copies its contents to the application classpath (for example, `target/classes/db/changelog/...`); Spring Boot also packages them inside the executable JAR. That lets Liquibase load the versioned schema plan in local runs, tests, and packaged deployments without depending on a developer-specific filesystem path. Changelogs could instead be loaded from another classpath location or external location, but this project keeps the authoritative one in source control with the application.

`db.changelog-master.xml` is a conventional entry-point name, not a magic filename. The active configuration explicitly selects it with:

```properties
spring.liquibase.change-log=classpath:db/changelog/db.changelog-master.xml
```

The `classpath:` prefix means "load this resource from the application's runtime classpath." Without this property, Liquibase/Spring Boot looks for its default changelog path, which in this setup would not point at the XML file.

**Why is the master file XML, and what does it contain?**

The `<databaseChangeLog>` root is the Liquibase XML format and its schema declaration enables XML validation. Each `<changeSet>` is one identified migration step with an `id` and `author`; Liquibase records successful steps so the same database does not reapply them. This project currently keeps the steps in one master file; larger projects can split them into separate files and include them from the master.

| ChangeSet(s) | Purpose |
|---|---|
| `001`-`003` | Create `job_application`, `interview_feedback`, and `learning_topic` on a fresh database. Each has a table-exists precondition so an existing table is not recreated. |
| `004` / `005` | Widen long interview reflection columns on PostgreSQL / H2, respectively. PostgreSQL uses `TEXT`; H2 uses large `VARCHAR` columns so Hibernate's test-time validation sees the expected JDBC type. |
| `006` / `007` | Add `interview_process` on PostgreSQL / H2 when that column is missing. |
| `008` / `009` | Add `quick_notes` on PostgreSQL / H2 when that column is missing. |
| `010` / `011` | Normalize those two long interview columns to the correct PostgreSQL / H2 types, including databases where they existed already with a shorter type. |
| `012` | Add nullable `learning_topic.possible_questions` as `VARCHAR(10000)` if absent. |
| `013` | Widen `possible_questions` to `VARCHAR(10000)` if an earlier Hibernate run created it with a shorter length. Existing text is preserved by widening. |

`dbms="postgresql"` and `dbms="h2"` restrict database-specific changesets to the matching engine; PostgreSQL is the runtime DB and H2 is used by tests. The `not` + `tableExists` / `columnExists` preconditions make the baseline usable against either a fresh database or the existing Hibernate-managed schema. `onFail="MARK_RAN"` records a create/add step as satisfied when its table/column is already present instead of attempting a duplicate operation. This check is not a full schema-diff or a substitute for inspecting a production schema; Hibernate's `validate` is an additional mapping check.

**Why is Liquibase declared in `pom.xml`, and why did its dependency change?**

The Spring Boot parent remains at version `4.2.0`; this work did **not** change the Spring Boot version. Keeping the parent unchanged avoids an unrelated framework upgrade. It also manages compatible dependency versions for Spring Boot starters, including Liquibase.

The first implementation added `org.liquibase:liquibase-core` directly. That provides the Liquibase migration engine, but in this Boot 4 project it did not provide the Spring Boot auto-configuration needed to run it automatically at application startup. The first test run therefore reached Hibernate validation with no Liquibase-created tables. The dependency was changed to `org.springframework.boot:spring-boot-starter-liquibase`, which brings the Boot integration/auto-configuration together with Liquibase and uses Boot-managed dependency versions. The current POM contains the starter; it does not contain both alternatives.

**Why are there two `application.properties` files?**

There are two files, but neither is named `application.yml`:

- `src/main/resources/application.properties` is the application's normal configuration. It selects PostgreSQL, the runtime credentials/environment variables, the Liquibase XML changelog, and Hibernate `validate`.
- `src/test/resources/application.properties` is test-only configuration. On the test classpath it overrides the main configuration to use an isolated in-memory H2 database and explicitly selects the same changelog. It prevents tests from connecting to the developer's PostgreSQL database.

Keeping these files separate is a standard Spring Boot pattern: production/runtime defaults belong in `main`; test database overrides belong in `test`. The test file repeats the changelog path because it overrides the main `application.properties` when tests run.

### Verification

- `.\mvnw.cmd clean test` passed: 7 tests, 0 failures, 0 errors. Liquibase created the H2 schema, Hibernate validation succeeded, and the learning questions API round-trip passed.
- `npm run build` passed and verifies the learning field's frontend types and UI.
- Before relying on the local PostgreSQL database, start the API and inspect `DATABASECHANGELOG`, `DATABASECHANGELOGLOCK`, and the `learning_topic.possible_questions` column. Confirm existing job, interview, and learning row counts and sample values remain unchanged.

### STAR interview draft

- **Situation:** Life OS had persistent PostgreSQL, but schema changes were split between Hibernate's `ddl-auto=update` and hand-run SQL scripts. That made it difficult to tell which changes had run in each environment.
- **Task:** Make schema evolution ordered and repeatable without replacing Hibernate's existing runtime persistence or discarding existing records.
- **Action:** Added the Spring Boot Liquibase starter, wrote database-specific and preconditioned changesets, configured Liquibase as the schema owner, and set Hibernate to validate mappings after migrations. Kept the old Hibernate-only settings as commented alternatives.
- **Result:** A fresh test database is created from the changelog, each migration is tracked, and Hibernate verifies the resulting schema. The same setup can adopt the existing schema without recreating existing tables.

### Hibernate and JPA: what happens inside this application?

JPA is the Java persistence standard: it defines annotations and APIs such as `@Entity`, `EntityManager`, and `@Id`. Hibernate is the provider that implements those APIs and turns entity operations into SQL. Spring Data JPA supplies repository abstractions over the JPA `EntityManager`; Liquibase is separate from all three.

**Runtime read/write path**

```text
HTTP request
    |
    v
Controller -> Spring Data repository -> JPA EntityManager
                                           |
                                           v
                                  Hibernate Session
                                  (JPA implementation)
                                           |
                   +-----------------------+----------------------+
                   |                                              |
       Persistence Context / first-level cache         Entity mapping metadata
       - one managed instance per DB identity            - entity/table
       - original state snapshots                        - field/column
       - tracks changes (dirty checking)                  - id/type strategies
                   |                                              |
                   +-----------------------+----------------------+
                                           |
                                   flush / transaction commit
                                           |
                                   Hibernate generates SQL
                                           |
                          JDBC API -> PostgreSQL JDBC driver
                                           |
                                           v
                                  PostgreSQL transaction
```

1. Spring Data's repository delegates to the JPA `EntityManager`; Hibernate implements the underlying persistence operations.
2. Hibernate uses mapping metadata from `@Entity`, `@Id`, `@Column`, and related annotations to understand how Java objects correspond to tables and columns.
3. During a transaction, loaded or saved entities are managed in a persistence context. Hibernate tracks their state. If a managed object's field changes, dirty checking can produce an `UPDATE` at flush time; an explicit repository `save` is not the only way a managed change can be persisted.
4. Hibernate may delay SQL until flush, often at transaction commit. It generates parameterized SQL and passes it through JDBC; the PostgreSQL driver sends it to the database.
5. PostgreSQL executes the SQL inside the transaction. On reads, returned rows are mapped back to Java objects. The persistence context helps keep one managed object per entity identity within that context.

This explains **runtime persistence**, not schema migrations. Inserting a learning record uses Hibernate-generated `INSERT` SQL. Creating the `possible_questions` column is a schema operation owned by Liquibase in this setup.

**Application startup and schema flow**

```text
Spring Boot starts
    |
    +--> DataSource connects to PostgreSQL (or test H2)
    |
    +--> Liquibase reads db.changelog-master.xml
    |       |
    |       +--> obtains DATABASECHANGELOGLOCK
    |       +--> checks DATABASECHANGELOG for applied changeSet IDs/checksums
    |       +--> applies only pending changeSets in order
    |       +--> records successful changesets in DATABASECHANGELOG
    |       +--> releases the lock
    |
    +--> Hibernate reads entity mappings
            |
            +--> ddl-auto=validate compares expected mappings with DB metadata
            +--> application startup fails on a detected mismatch; Hibernate does not alter schema
```

`DATABASECHANGELOG` is the migration ledger; it records identifiers, authors, execution order, and checksums. `DATABASECHANGELOGLOCK` prevents two application instances from applying the same pending migration concurrently. Liquibase evaluates the changelog against the connected database; it does not infer a complete migration history from Java entities.

### Why use Hibernate, and what if we did not?

**Why Hibernate is useful here**

- Maps Java objects to relational rows, so application code can work with `LearningTopic` instead of manually mapping every result set.
- Generates common CRUD SQL and handles identifiers, type conversion, and entity state.
- Integrates with Spring transactions and Spring Data repositories, reducing repetitive JDBC code.
- Makes persistence operations consistent with the domain model and supports relationships, batching, caching, and query features as an application grows.

**Costs and trade-offs**

- Generated SQL and schema behavior can be less obvious than hand-written SQL; developers must understand query count, lazy loading, transaction boundaries, and N+1 query risks.
- ORM mappings do not eliminate the need to know SQL, indexes, constraints, or database-specific behavior.
- `ddl-auto=update` is not a migration history: it is not a reviewed, ordered deployment artifact, does not reliably express every data transformation, and does not provide a dependable rollback plan.
- Hibernate `create`/`create-drop` can drop/recreate schema and data. Those modes belong only in disposable environments, never a production database.

If Hibernate were removed, Liquibase could still manage the schema. The repository layer would need another runtime persistence mechanism: direct JDBC, Spring JDBC, jOOQ, or MyBatis, for example. Liquibase does **not** read/write application records and is not an ORM replacement. In this project, removing Hibernate alone would break JPA repositories and entity persistence.

### Liquibase compared with Hibernate schema modes

| Choice | What it does | Appropriate use |
|---|---|---|
| Hibernate `update` | Attempts to reconcile entity metadata with a database schema | Quick local prototype; not the production migration record |
| Hibernate `validate` | Checks mappings against the schema and fails on detected incompatibility; does not change schema | This project's active Hibernate setting alongside Liquibase |
| Hibernate `create` / `create-drop` | Creates schema, potentially dropping existing objects/data | Disposable test database only |
| Liquibase changelog | Applies explicit, ordered, reviewable schema/data changes and records them | Shared dev, staging, production, and repeatable fresh databases |

Use one schema-change owner. Here Liquibase applies changes first and Hibernate validates afterward. If choosing Hibernate-managed local experiments instead, disable Liquibase and switch the `ddl-auto` property; do not run both schema managers against the same database.

### Production application use case

Suppose version 1 of Life OS is already serving users on PostgreSQL, and version 2 adds a nullable `possible_questions` column:

1. A developer adds a new, uniquely identified Liquibase changeset to source control and tests it against a disposable database.
2. CI starts a fresh database, applies all changelogs in order, starts the app with Hibernate validation, and runs API tests.
3. During deployment, one application instance obtains the Liquibase lock and applies the pending additive change before serving requests. Other instances wait for migration completion.
4. PostgreSQL adds the nullable column without deleting or rewriting existing topic values. Old rows read `NULL`; new app versions can write the new value.
5. The deployment checks migration status, app health, and data. A backup and a rollback/forward-fix plan are prepared before production rollout.

For a larger or high-traffic system, use an expand/migrate/contract rollout: first add a backward-compatible nullable column; deploy code that can handle both old and new representations; backfill data in a controlled job if required; only later enforce constraints or remove old fields. Avoid combining a destructive schema change and application cutover into one unreviewed startup action.

Liquibase makes changes repeatable and auditable, but it does not make a bad migration safe by itself. Review SQL/types/locking cost, test against the production database engine/version, back up important data, and provide explicit rollback SQL or a forward-fix plan for changes that cannot be automatically reversed.

### Interview topics to review

- JPA is a specification; Hibernate is a JPA provider; Spring Data JPA builds repository abstractions over it.
- How a persistence context, identity map, dirty checking, flush, and transaction commit relate.
- The difference between ORM-generated CRUD SQL and DDL/schema evolution.
- How Liquibase's changelog, `DATABASECHANGELOG`, and `DATABASECHANGELOGLOCK` coordinate deployment.
- Why `validate` is useful with migrations, and why `update` is not a production migration strategy.
- How an expand/migrate/contract database rollout supports zero- or low-downtime deployments.
- Why Liquibase does not replace Hibernate/JDBC and what would need to replace the JPA repository layer.

## Iteration 12 - Edit jobs, interview notes, and learning topics

**Status:** Implemented; backend tests and frontend build passed; browser and local PostgreSQL verification pending
**Date:** 2026-12-04
**Builds on:** Iteration 11 (Liquibase schema ownership and service boundary), Iteration 10 (learning questions)

### Goal

Allow a user to correct or update any saved job application, interview reflection, or learning topic before adding Kafka-driven revisit events.

### What changed

- Added full-replacement `PUT /api/jobs/{id}`, `PUT /api/interview-feedback/{id}`, and `PUT /api/learnings/{id}` endpoints.
- Added one transactional service per domain. Controllers now delegate create/list/update operations to services; each update loads the existing row, copies editable fields, and keeps the URL's ID authoritative.
- Updates to unknown IDs return HTTP 404. Job updates continue to validate job posting URLs.
- Added Edit actions to the three record pages. Each opens the existing entry form prefilled with the selected record, submits a PUT, and replaces the updated item in client state.
- Added integration coverage for successful updates to all three record types and 404 responses for unknown records.

### Problem and decision

The create flow previously supported only POST requests; there was no way to correct a saved record. A full-replacement PUT suits the edit form because it submits every editable field. This is intentionally different from PATCH: API callers must send the complete editable representation, or omitted fields are cleared. The frontend form does so.

The service layer keeps request handling separate from persistence and gives future event/outbox logic an appropriate transaction boundary. Kafka is not added in this iteration.

### Verification

- `.\mvnw.cmd clean test` passed: 11 tests, 0 failures, 0 errors.
- `npm run build` passed.
- Browser interaction and running these update flows against the local PostgreSQL database remain to be verified.

### STAR interview draft

- **Situation:** Life OS could create and display records, but a user could not correct a saved job, interview reflection, or learning topic.
- **Task:** Add consistent update flows across all three domains while preserving record identity and reporting missing records clearly.
- **Action:** Added transactional services and PUT endpoints, preserved the URL ID while updating only editable fields, added 404 handling, connected prefilled React edit forms, and tested each update route.
- **Result:** Users can edit existing records across all three pages. The service boundary is also ready for future revisit-event logic, while Kafka remains a separate next step.

### Interview topics to review

- PUT full-replacement semantics versus PATCH partial updates.
- Why an update loads an existing entity and copies allowed fields instead of saving the request entity directly.
- How a service-layer transaction can later include an outbox row atomically with the record update.
- How to make a Kafka consumer react only to meaningful field changes rather than every update.

## Iteration 13 - Long-form learning notes

**Status:** Implemented and backend tests passed
**Date:** 2026-12-04
**Builds on:** Iteration 10 (learning topics), Iteration 11 (Liquibase migrations)

### Goal

Allow the My notes field to hold long-form learning material without the current 10,000-character database limit.

### What changed

- Mapped `LearningTopic.myNotes` to PostgreSQL `TEXT` instead of a bounded `VARCHAR`.
- Added Liquibase changesets `014` and `015`: PostgreSQL widens `learning_topic.my_notes` to `TEXT`; H2 tests use `VARCHAR(100000)` to remain compatible with Hibernate's text mapping.
- Added an API regression test that creates and reads back notes longer than 10,000 characters.

### Problem and decision

The notes field had an explicit length limit, so longer study notes could fail on save. PostgreSQL `TEXT` removes the application-defined 10,000-character cap and preserves existing text when the column is widened. It is not mathematically unlimited: PostgreSQL has a per-field limit of about 1 GB, which is far beyond ordinary study notes. `possibleQuestions` remains a separate bounded field.

### Verification

- `.\mvnw.cmd clean test` passed: 12 tests, including the long-notes API round-trip against the Liquibase-managed H2 schema.
- Local PostgreSQL startup/migration remains to be verified.

### STAR interview draft

- **Situation:** Long Kafka study notes exceeded the learning notes column's configured limit and could not be saved.
- **Task:** Support large free-form notes without losing existing content.
- **Action:** Changed the PostgreSQL mapping to `TEXT`, added a Liquibase type-widening changeset for existing databases, and added a regression test with notes longer than 10,000 characters.
- **Result:** The notes field no longer has the previous application-level 10,000-character limit; existing rows are preserved by the widening migration.

### Interview topics to review

- Difference between bounded `VARCHAR(n)` and PostgreSQL `TEXT`.
- Why changing a JPA annotation alone does not update a Liquibase-managed existing database.
- How a widening migration preserves old values and why database field sizes still have practical limits.

## Iteration 14 - Recruiter contact details for job applications

**Status:** Implemented; backend tests and frontend build passed
**Date:** 2026-12-04
**Builds on:** Iteration 12 (job application create/edit flows), Iteration 11 (Liquibase)

### Goal

Store recruiter name and phone number alongside a job application so the contact remains associated with the relevant role.

### What changed

- Added optional `recruiterName` and `recruiterPhone` fields to the job application API and persistence model.
- Added Liquibase changeset `016-add-job-recruiter-contact` to add nullable columns without removing or rewriting existing applications.
- Added both fields to the add/edit form and show them on job cards; job search also matches these contact fields.
- Added backend assertions covering create, update, and OpenAPI exposure.

### Problem and decision

Recruiter details were previously stored only as unstructured text in notes. Dedicated optional fields make them easier to find and edit. The phone number accepts a generous range of formats rather than imposing a country-specific validation rule; the UI and API cap it at 50 characters.

### Verification

- `.\mvnw.cmd clean test` passed: 13 tests, 0 failures, 0 errors.
- `npm run build` passed.
- Local PostgreSQL startup/migration remains to be verified.

## Iteration 15 - Defining revisit-item eligibility

**Status:** Requirements/design documented; revisit processing not implemented
**Date:** 2026-12-04
**Builds on:** Iteration 12 (editable records and service boundaries)

### Goal

Define which saved records should generate a revisit item before implementing an event producer, Kafka flow, or revisit UI.

### Eligibility rules

- **Learning topic:** eligible when its status is `REVISE` or `WEAK` (case-insensitive). The revisit points back to the learning topic rather than copying its notes.
- **Interview feedback:** eligible when `What I missed` contains non-whitespace text. The revisit points to that interview record and labels the reason as interview gaps to review.
- **Job application:** eligible only when an explicit follow-up date is set; that date is the revisit due date. A follow-up phrase in free-form notes alone does not create a scheduled item. The job model does not yet have a dedicated follow-up-date field, so that field is a prerequisite before implementing this trigger.

### Proposed revisit-item shape and lifecycle

- Keep a stable source reference: source type (`LEARNING`, `INTERVIEW`, or `JOB`), source record ID, and a reason (`WEAK_TOPIC`, `MISSED_INTERVIEW_CONTENT`, or `JOB_FOLLOW_UP`).
- Include a concise display label, optional due date, and lifecycle status (`PENDING`, `DONE`, or `CANCELLED`). Keep full notes in their source record; the revisit item should link to them.
- Enforce one active item per source record and reason. Repeated updates that leave a record eligible must update/reuse the item rather than create duplicates.
- Create or refresh an item when a record first becomes eligible; if it stops qualifying, cancel its active item instead of deleting history. A completed item stays completed unless a later edit makes it eligible again.
- Learning and interview items have no user-selected due date yet. Their default review timing and the morning notification schedule remain separate product decisions; a scheduler, not Kafka, should decide when to send reminders.

### Problem and decision

Not every record change should become a reminder. These explicit conditions allow future event consumers to react only to meaningful state transitions, while source references avoid duplicating potentially large notes. A transactional outbox can later publish eligibility changes reliably; it should be added only with the revisit feature, not as part of this requirements entry. Kafka and notifications are not implemented here.

### Verification

- Documentation/design only; no application behavior changed in this iteration.
- Before implementing job follow-ups, add a dedicated optional follow-up date to the job form, API, entity, and Liquibase schema.

## Iteration 16 - Store job descriptions as text or documents

**Status:** Implemented; backend tests and frontend build passed
**Date:** 2026-12-04
**Builds on:** Iteration 14 (job application contact fields), Iteration 11 (Liquibase)

### Goal

Attach the job description to its application, either as pasted text or as an uploaded source document.

### What changed

- Added an optional long-form job description text field.
- Added upload and download endpoints for one source document per job application. Any file format is accepted, with a 10 MB maximum.
- Store document bytes in PostgreSQL as Base64 text, alongside the original filename. The API returns the filename but never includes the encoded bytes in job-list JSON; downloads are sent as attachments.
- Added PostgreSQL and H2 Liquibase schema changesets and a round-trip API test for binary document content.
- Added a text area, file picker, and download links in the job form and job cards.

### Problem and decision

Some job descriptions are easiest to save as copied text; others need their original formatting or document file retained. Both options are supported independently, and an uploaded document can be replaced by uploading another. Files remain in the database, making them part of the database backup, but Base64 encoding adds roughly one-third storage overhead. The 10 MB upload limit bounds request and database growth. Uploaded content is not parsed or executed by Life OS.

### Verification

- `.\mvnw.cmd clean test` passed: 13 tests, 0 failures, 0 errors, including the uploaded-document round trip.
- `npm run build` passed.
- Local PostgreSQL startup/migration remains to be verified.

## Iteration 17 - Kafka outbox and revisit workflow

**Status:** Implemented; final full-suite verification pending
**Date:** 2026-12-04
**Builds on:** Iteration 15 (revisit eligibility rules), Iteration 12 (transactional service boundaries), Iteration 11 (Liquibase)

### Goal

Turn eligible learning, interview, and job records into durable revisit items using Kafka, while preserving the original records as the source of truth.

### Technology and topology

- Spring Boot 4.2 uses `spring-boot-starter-kafka` and Spring for Apache Kafka (`KafkaTemplate` and `@KafkaListener`).
- Local broker target: Apache Kafka 4.4.0 in KRaft mode, started directly on Windows with Kafka's `.bat` scripts. Docker, WSL, and ZooKeeper are not required.
- Topic: `lifeos.revisit-events.v1`, one partition and replication factor one for local learning.
- Consumer group: `lifeos-revisit-processor`.
- PostgreSQL stores the domain records, outbox, and revisit items; Liquibase owns the schema.

### End-to-end flow

1. A create/update request enters the existing `LearningTopicService`, `InterviewFeedbackService`, or `JobApplicationService`.
2. The service compares the old and new eligibility state. A learning topic qualifies when status is `REVISE`/`WEAK`; interview feedback qualifies when `What I missed` is nonblank; a job qualifies when `followUpDate` is set.
3. If eligibility or relevant display/due-date data changes, the service saves a versioned `UPSERT` or `CANCEL` event into `outbox_event` within the same transaction as the domain record.
4. `OutboxEventPublisher` polls unpublished rows, sends them to Kafka using a stable key (`sourceType:sourceId:reason`), and marks them published only after Kafka acknowledges the send.
5. `RevisitEventConsumer` reads the topic and calls `RevisitItemService` to upsert/cancel the PostgreSQL revisit item. A unique constraint on source type, source ID, and reason prevents duplicate deliveries from creating duplicate items.
6. `GET /api/revisits` returns pending and completed items; `PUT /api/revisits/{id}/complete` marks a pending item complete. The frontend's Revisit page reads through the API and can open the original record.

### Files and migrations

- Added `com.ruchi.lifeos.events.OutboxEvent`, `OutboxEventRepository`, `OutboxEventWriter`, and `OutboxEventPublisher`.
- Added `com.ruchi.lifeos.revisits.RevisitEvent`, `RevisitEligibilityRecorder`, `RevisitEventConsumer`, `RevisitItem`, `RevisitItemRepository`, `RevisitItemService`, and `RevisitItemController`.
- Updated the three domain services to write outbox events as part of their existing transactions.
- Added optional `followUpDate` to `JobApplication` and the job create/edit form.
- Added Liquibase changeset `019` for the job follow-up date, `020`/`021` for PostgreSQL/H2 outbox tables, and `022` for revisit items and their unique source/reason constraint.
- Added the revisit API to `frontend/src/lib/api.ts` and data hook/state, the Revisit page, navigation, and open-source/complete actions.
- Added Spring Kafka dependencies and broker/topic/group properties to `pom.xml` and `application.properties`. Test configuration disables the external listener/publisher; a separate embedded-Kafka test verifies the real pipeline without Docker.
- Updated `interestingFacts.md` to distinguish ZooKeeper-era Kafka from KRaft and correct the consumer-group delivery note.

### Reliability decisions and limits

- The outbox avoids the database/Kafka dual-write loss case. A process can still crash after Kafka accepts a message but before `published_at` commits, so the publisher may send it again; the consumer's upsert is idempotent.
- Events carry a short display summary and a reference to the source record, not full notes.
- Becoming ineligible emits `CANCEL`; completed items remain completed unless they later become eligible again.
- Kafka is asynchronous: a revisit may appear shortly after the original record saves.
- The local one-broker/one-partition setup is for learning only. Production would need broker/controller redundancy, partition and replication planning, monitoring, retention/cleanup, and a deliberate dead-letter/retry policy. Email/WhatsApp scheduling is not implemented.

### Start Kafka locally on Windows without Docker

1. Download and extract the Kafka 4.4.0 binary distribution, `kafka_2.13-4.4.0.tgz`, from the [Apache Kafka quickstart](https://kafka.apache.org/quickstart/). Choose the binary archive, not the source archive; Java 17+ is required and this development machine has Java 21.
2. In PowerShell, from the extracted Kafka folder, format its KRaft storage **once** and start the broker:

   ```powershell
   $clusterId = .\bin\windows\kafka-storage.bat random-uuid
   .\bin\windows\kafka-storage.bat format --standalone -t $clusterId -c .\config\server.properties
   .\bin\windows\kafka-server-start.bat .\config\server.properties
   ```

   Keep this terminal running. Do not format the storage again after the first setup.
3. In a second Kafka-folder terminal, create the topic once:

   ```powershell
   .\bin\windows\kafka-topics.bat --create --topic lifeos.revisit-events.v1 --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1
   ```

4. Start PostgreSQL, then start the Life OS API and frontend as usual. The API connects to `localhost:9092`; `LIFE_OS_KAFKA_BOOTSTRAP_SERVERS` can override it.

### Verification

- `KafkaOutboxIntegrationTests` uses an in-process KRaft broker and verifies a weak learning topic flows from the Liquibase-managed H2 outbox through Kafka into a revisit item, without Docker.
- `LifeosApplicationTests` covers learning eligibility/cancellation/idempotency and interview/job triggers against Liquibase-managed H2.
- Full backend suite and frontend build results are recorded after final verification.
- Running the application against the manually started Windows Kafka broker and local PostgreSQL remains a separate runtime smoke test.

## Template for the next iteration

Copy this section when adding the next meaningful feature:

```markdown
## Iteration N - Short feature name

**Status:** In progress / Completed
**Date/time:** YYYY-MM-DD HH:mm:ss (Asia/Kolkata)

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

### Amendment A5 - 2026-12-04 - Separate learning field and migration-system entries

- **Previous heading:** Iteration 10 combined the learning questions feature and Liquibase schema-management work.
- **Updated structure:** Iteration 10 now documents the user-facing learning questions field; Iteration 11 documents Liquibase adoption, configuration, changelog contents, Hibernate internals, and production use.
- **Why:** The feature and the schema-migration infrastructure are related but distinct pieces of work and are clearer as separate interview/project-history entries.

### Amendment A6 - 2026-12-04 - Kafka backend test verification

- **Previous status:** Iteration 17's full backend test-suite verification was pending.
- **Updated result:** The developer ran the full backend suite and reported 17 tests passed.
- **Still to verify:** Run Life OS against the manually started Windows Kafka broker and local PostgreSQL, then confirm eligible records appear in Revisit.
- **Why:** The automated suite is now verified; the separate local-broker smoke test exercises the runtime configuration and is still outstanding.

### Amendment A7 - 2026-12-04 - Kafka runtime smoke test

- **Previous status:** The local-broker smoke test was pending.
- **Updated result:** The developer started Kafka 4.4.0 in KRaft mode on Windows, confirmed `lifeos.revisit-events.v1` has one partition and replication factor one, then ran Life OS and confirmed both a `WEAK` learning topic and a job with a follow-up date appeared in Revisit.
- **Still to verify:** Optionally exercise the interview `What I missed` trigger against the local broker; automated tests cover the interview trigger.
- **Why:** This confirms the live outbox → Kafka → consumer → database/API/UI path for two eligible source types.

### Amendment A8 - 2026-12-04 18:37:01 IST - Add precise iteration timestamps

- **Previous convention:** Iteration and amendment headings recorded only the calendar date.
- **Updated convention:** New iteration entries use `Date/time` in `YYYY-MM-DD HH:mm:ss (Asia/Kolkata)` format; older entries retain their original date-only records because their exact times are unknown.
- **Runtime verification time:** The developer confirmed both Kafka-generated revisit items appeared at 2026-12-04 18:35:33 IST.
- **Why:** Multiple project updates can happen on the same day, so the timestamp distinguishes their sequence.

### Amendment A9 - 2026-12-04 18:39:21 IST - Clarify embedded Kafka test database

- **Previous description:** The verification bullet described `KafkaOutboxIntegrationTests` as using PostgreSQL.
- **Corrected description:** The test's `src/test/resources/application.properties` configures in-memory H2; the test verifies the H2 outbox → embedded Kafka → H2 revisit path. The separate manual runtime smoke test exercised the local Kafka broker and running Life OS database.
- **Why:** Keep automated-test evidence distinct from the separate local PostgreSQL smoke test.
