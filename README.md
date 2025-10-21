# Employee Management Backend

## How to run

Create a `.env` file (optional) to override defaults:

```
MONGO_URI=mongodb://127.0.0.1:27017/employee_db
PORT=5000
```

Install dependencies and start in dev mode:

```
npm install
npm run dev
```

Start in production mode:

```
npm start
```

### Local testing endpoints
- GET `/health` — basic liveness
- GET `/ready` — readiness check (verifies DB connection)
- GET `/api/employees` — list with `page`, `limit`, `sort`, `q`, `position`, `includeDeleted`
- GET `/api/employees/:id`
- POST `/api/employees` — create one or array of employees
- PUT `/api/employees/:id`
- DELETE `/api/employees/:id` — soft delete
- POST `/api/employees/:id/restore` — restore soft-deleted employee
- DELETE `/api/employees/:id/hard` — permanently delete
- GET `/api/employees/stats/positions` — counts per position