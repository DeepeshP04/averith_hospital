# Averith Hospital

A React and Node.js hospital website with separate frontend and backend applications.

## Project structure

```text
frontend/
  public/
  src/
    components/
    data/
    pages/
    styles/
  index.html
  package.json

backend/
  database/
  src/
    config/
    controllers/
    middleware/
    routes/
  .env.example
  package.json
```

## Frontend

```powershell
npm --prefix frontend install
npm --prefix frontend run dev
npm --prefix frontend run build
```

The frontend is available at `http://localhost:5173`.

## Backend

```powershell
npm --prefix backend install
Copy-Item backend/.env.example backend/.env
```

Create the MySQL database schema:

```powershell
mysql -u root -p < backend/database/schema.sql
```

Update `backend/.env` with the MySQL credentials, then start the API:

```powershell
npm --prefix backend run dev
```

The API is available at `http://localhost:5000`; health check: `http://localhost:5000/api/health`.

## Authentication and database setup

Run the database migration and create one initial administrator:

```powershell
npm --prefix backend run migrate
npm --prefix backend run create-admin -- "Hospital Administrator" admin@averithhospital.com "replace-with-a-long-password"
```

Create `backend/.env` from `.env.example` and set `JWT_SECRET` to a strong random value. The patient-facing site does not include demo credentials or hardcoded accounts.

When MySQL credentials are unavailable, the API can start but database-backed endpoints require a valid `backend/.env`.

## Demo data

To seed local MySQL with demo departments, doctors, schedules, patients, and appointments:

```powershell
npm --prefix backend run seed
```

Demo seed credentials:

- Administrator: `admin.demo@averithhospital.com` / `DemoAdmin123!`
- Doctor accounts use their demo email from the seed and password `DemoDoctor123!`

Use these accounts only in local development.
