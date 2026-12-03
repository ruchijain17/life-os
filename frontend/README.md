# Life OS React frontend

This is a separate React application. It runs independently from the Spring Boot API and uses React hooks plus Recoil to load and share API data.

## Run locally

1. Start Spring Boot from the `life-os` directory:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

   The API uses `http://localhost:8081` by default.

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

## Build and deploy

Build the static frontend bundle:

```powershell
npm run build
```

The output is in `dist/`. Host that folder on a static web host and run/deploy Spring Boot separately as the API service. Set `VITE_API_BASE_URL` to the public Spring API origin **before building** (for example, `https://api.example.com`). Because Vite embeds environment values at build time, changing the server environment after the build does not rewrite the bundle.

For production, configure Spring CORS to allow only the deployed frontend origin instead of the current wildcard `@CrossOrigin(origins = "*")`.

## Learning the code

- `src/hooks/useLifeOsData.ts` uses `useEffect`, `useCallback`, and Recoil state to fetch and update data.
- `src/state.ts` defines the shared Recoil atoms.
- `src/lib/api.ts` contains the typed HTTP calls to the Spring controllers.
- `src/components/EntryDialog.tsx` demonstrates controlled UI flow around forms, async saves, and error state.
