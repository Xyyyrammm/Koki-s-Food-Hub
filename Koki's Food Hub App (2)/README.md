
  # Koki's Food Hub App

  This is a code bundle for Koki's Food Hub App. The original project is available at https://www.figma.com/design/ODO3pIIS3F9pRtFqsGzqdu/Koki-s-Food-Hub-App.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
  
## Windows Quickstart — PHP backend

Follow these steps to run the bundled PHP backend locally on Windows (development only).

1. Import the database seed (requires MySQL):

```powershell
cd 'D:\Database\Koki''s Food Hub App (2)\backend\koki-api'
# Prompt for MySQL password
mysql -u root -p < .\seed.sql
```

If you use XAMPP, run (adjust path if necessary):

```powershell
& 'C:\xampp\mysql\bin\mysql.exe' -u root -p < .\seed.sql
```

2. Update database credentials:

Open `backend/koki-api/config/database.php` and set `username` and `password` to your MySQL credentials.

3. Start the PHP built-in server (from `backend/koki-api`):

```powershell
cd 'D:\Database\Koki''s Food Hub App (2)\backend\koki-api'
.\start-api.ps1
# Or start in foreground to see PHP logs:
.\start-api.ps1 -Foreground
```

4. Ensure the frontend points to the API:

Open `.env` in the project root and confirm `VITE_API_URL` is:

```
VITE_API_URL=http://127.0.0.1:8000
```

5. Start the frontend and verify:

```powershell
cd 'D:\Database\Koki''s Food Hub App (2)'
npm install
npm run dev
# In another terminal, test endpoints:
Invoke-RestMethod http://127.0.0.1:8000/menu-items.php
```

Notes:
- The API scripts include permissive CORS headers for local development. Tighten them for production.
- If `php` is not on your PATH, update `start-api.ps1` to point to your `php.exe` (XAMPP: `C:\xampp\php\php.exe`).

## Authentication (development JWT skeleton)

This project includes a minimal JWT-based auth skeleton for protecting write endpoints.

- Get a token by calling the auth endpoint (defaults to `admin`/`password`).

PowerShell example:
```powershell
$body = @{ username = 'admin'; password = 'password' } | ConvertTo-Json
Invoke-RestMethod -Uri http://127.0.0.1:8000/auth.php -Method POST -Body $body -ContentType 'application/json'
```

Response will be JSON like:
```json
{ "success": true, "token": "<JWT>" }
```

- Use the token for protected requests by adding an `Authorization: Bearer <JWT>` header.

curl example to create a menu item:
```bash
curl -X POST http://127.0.0.1:8000/menu-items.php \
  -H "Authorization: Bearer <JWT>" \
  -H "Content-Type: application/json" \
  -d '{"name":"New Item","category":"Main","price":9.99}'
```

Notes:
- This JWT implementation is intentionally minimal and has NO production hardening. Replace the secret in `backend/koki-api/config/jwt.php` and integrate a proper user store and password hashing before using in production.

### Managing users (create/reset admin)

You can create additional users or change passwords using the included CLI helper `manage_user.php`.

Examples (PowerShell, run from `backend/koki-api`):

Create a new user:
```powershell
cd 'D:\Database\Koki''s Food Hub App (2)\backend\koki-api'
php manage_user.php create alice S3cretP@ss user
```

Change a user's password:
```powershell
php manage_user.php passwd admin NewStrongPassword
```

Delete a user:
```powershell
php manage_user.php delete alice
```

If you prefer SQL, here's an example to create a user with a pre-hashed password (use `php -r "echo password_hash('yourpass', PASSWORD_DEFAULT);"` to generate the hash):

```sql
INSERT INTO `users` (`id`, `username`, `password`, `role`) VALUES
(UUID(), 'alice', '<pre-hashed-password-here>', 'user');
```

Security reminder: Always use strong unique passwords and rotate credentials if they may be exposed.

