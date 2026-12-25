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
