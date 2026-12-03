# Life OS React frontend

This is a separate React application. It runs independently from the Spring Boot API and uses React hooks plus Recoil to load and share API data.

## Run locally

1. Start PostgreSQL and then Spring Boot from the `life-os` directory. The API reads the password for the `lifeos_app` database role from `LIFE_OS_DB_PASSWORD`; this PowerShell prompt keeps the password out of the command history:

   ```powershell
   $securePassword = Read-Host "Enter the lifeos_app password" -AsSecureString
   $env:LIFE_OS_DB_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password
   .\mvnw.cmd spring-boot:run
   ```

   The API uses PostgreSQL at `localhost:5432` and serves HTTP on `http://localhost:8081` by default.

2. In a second terminal, move into `life-os/frontend` and install the frontend dependencies once:

   ```powershell
   npm install
   ```

3. Start the React development server:

   ```powershell
   npm run dev
   ```

4. Open `http://localhost:5173`.

The browser UI and Spring API run on different ports. The frontend calls the API base URL from `VITE_API_BASE_URL`; it defaults to `http://localhost:8081`. The Spring controllers currently allow cross-origin requests for development.

## Add records from the UI

- **Job application:** Choose **Job search** in the sidebar, select **Add application**, enter the company (required), fill any optional fields, and choose **Save record**. A valid HTTP(S) job link can be opened from the saved job card.
- **Interview notes:** Choose **Interview notes**, select **Add notes**, add the company and reflection fields, then save.
- **Learning topic:** Choose **Learning tracker**, select **Add topic**, enter a topic, and save. Mark items **REVISE** or **WEAK** to include them in the overview's revisit count.

After a successful save, the UI updates its Recoil state and the API stores the record in PostgreSQL. Refresh the browser or call the corresponding GET endpoint to load it again.

## Build and deploy

Build the static frontend bundle:

```powershell
npm run build
```

The output is in `dist/`. Host that folder on a static web host and run/deploy Spring Boot separately as the API service. Set `VITE_API_BASE_URL` to the public Spring API origin **before building** (for example, `https://api.example.com`). Because Vite embeds environment values at build time, changing the server environment after the build does not rewrite the bundle.

For production, configure Spring CORS to allow only the deployed frontend origin instead of the current wildcard `@CrossOrigin(origins = "*")`.

## Learning the code

- `src/App.tsx` owns app navigation, shared UI state, and page composition.
- `src/pages/` contains the separate overview, jobs, interviews, and learnings views.
- `src/components/` contains shared icons and record UI; `EntryDialog.tsx` owns create-form submission.
- `src/utils/` contains formatting and safe URL helpers.
- `src/hooks/useLifeOsData.ts` uses `useEffect`, `useCallback`, and Recoil state to fetch and update data.
- `src/state.ts` defines the shared Recoil atoms.
- `src/lib/api.ts` contains the typed HTTP calls to the Spring controllers.
- `../docs/queries.sql` contains common `psql` commands and SQL practice queries.
