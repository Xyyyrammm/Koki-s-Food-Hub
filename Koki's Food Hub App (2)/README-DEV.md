# Development README — start-all workflow

Quick notes to start both backend (PHP) and frontend (Vite) together during development.

Prerequisites
- Node.js and npm installed
- PHP (CLI) installed or XAMPP available
- MySQL (or MariaDB) if you want to import the provided `seed.sql`

Start everything (recommended)
1. Open PowerShell in the `Koki's Food Hub App (2)` folder.
2. Run:

```powershell
npm install
npm run start-all -- -PhpPath 'C:\path\to\php.exe'
```

- The `-PhpPath` option is optional when `php` is on PATH. If omitted the script tries common XAMPP locations.
- This will start the backend (PHP built-in server on `127.0.0.1:8000`), start Vite (default `http://localhost:5173`), and open the browser.

Start backend only
```powershell
# from the subproject folder
cd backend\koki-api
.\start-api.ps1 -PhpPath 'C:\path\to\php.exe'   # or omit -PhpPath if php is on PATH
```

Start frontend only
```powershell
cd "$(Resolve-Path .)"
npm run dev
```

Environment variables
- `VITE_API_URL` — URL the frontend will use for API calls. Default is `http://127.0.0.1:8000`.
  - Add a `.env` file in the subproject root with `VITE_API_URL=<url>` to override.

Database
- Import `backend/koki-api/seed.sql` into your MySQL instance before running the app if you want sample data.

Stopping processes
- The `start-all` script prints PIDs for backend and frontend. Stop them with:

```powershell
Stop-Process -Id <backend-pid> -Force; Stop-Process -Id <frontend-pid> -Force
```

Troubleshooting
- If Vite complains about missing component imports, ensure `src/components` contains the referenced files — minimal `LoginForm.tsx` and `RegisterForm.tsx` were added.
- If `php` is not found, install PHP or pass `-PhpPath` to the scripts. Common XAMPP path: `C:\xampp\php\php.exe`.
- If API requests fail, confirm `VITE_API_URL` points at `http://127.0.0.1:8000` and the backend is running.

Security note
- The backend includes a simple JWT helper (`backend/koki-api/config/jwt.php`) intended for local development only. Rotate the secret and harden authentication before any production use.

Files of interest
- `backend/koki-api/start-api.ps1` — starts PHP built-in server and polls endpoints
- `backend/koki-api/config/database.php` — DB credentials (edit for your environment)
- `backend/koki-api/seed.sql` — schema + sample data
- `backend/koki-api/manage_user.php` — CLI helper to create/change users
- `start-all.ps1` — combined dev starter (project root of subproject)

If you want, I can fold this into the main `README.md` or expand with screenshots and sample requests.
