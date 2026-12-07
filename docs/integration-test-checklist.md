# Frontend Integration Test Checklist

Scope: verify that the React frontend is operating against the existing deployed API gateway. Do not modify backend services.

## Readiness Baseline

| Check | Expected |
| --- | --- |
| Node | 22.23.3 or any version satisfying `>=20.19.0` |
| Build | `npm run build` passes |
| Lint | `npm run lint` passes |
| API smoke | `npm run check:api` passes |
| Backend changes | None |

Run:

```bash
npm run build
npm run lint
npm run check:api
```

## Executable API E2E

The repository includes a credential-gated API integration runner:

```bash
E2E_EMAIL=admin@hospital.com \
E2E_PASSWORD='password' \
npm run e2e:api
```

It performs the dependency-ordered backend-connected flow:

```text
1. HEALTH
2. LOGIN
3. CURRENT USER
4. CREATE DEPARTMENT
5. CREATE PATIENT
6. CREATE DOCTOR
7. CREATE BED
8. CREATE APPOINTMENT
9. CREATE ARRIVAL
10. CREATE QUEUE ENTRY
11. VERIFY DASHBOARD
12. VERIFY DEPARTMENT FORECAST
13. VERIFY ALERTS
14. VERIFY RECOMMENDATIONS
15. VERIFY READ OPERATIONS
16. LOGOUT
```

By default it does NOT cleanup so it preserves records for testing. To delete E2E records after execution:

```bash
E2E_CLEANUP=true E2E_EMAIL=... E2E_PASSWORD=... npm run e2e:api
```

Optional STAFF RBAC verification:

```bash
E2E_EMAIL=... \
E2E_PASSWORD=... \
E2E_STAFF_EMAIL=... \
E2E_STAFF_PASSWORD=... \
npm run e2e:api
```

The runner mutates data only after credentials are supplied. It does not modify backend code.

## API Target

Default:

```text
https://hospital-optimization-backend-api-gateway.onrender.com
```

Override for local backend:

```bash
VITE_API_BASE_URL=http://localhost:3000 npm run dev
```

## Browser Test Order

Run these from the frontend dev server, commonly:

```text
http://localhost:5174/login
```

### 1. Authentication

- Log in with a real backend account.
- Verify `POST /api/v1/auth/login` returns `200`.
- Verify the token is stored client-side.
- Refresh the browser.
- Verify `GET /api/v1/auth/me` restores the session.
- Log out.
- Verify protected pages redirect to `/login`.

### 2. Empty Data State

If tables show no rows, verify Network responses before treating it as a UI defect.

Expected valid empty responses include:

```json
{ "data": [] }
```

Do not hard-code fake frontend data to make the dashboard look populated.

### 3. Department

- Create one department.
- Verify `POST /api/v1/departments`.
- Verify it appears after `GET /api/v1/departments`.
- Refresh and confirm persistence.

### 4. Patient

- Create at least one patient.
- Verify `POST /api/v1/patients`.
- Verify it appears after `GET /api/v1/patients`.

### 5. Doctor

- Create at least one doctor tied to the department.
- Verify `POST /api/v1/doctors`.
- Verify returned `department_id` maps to the displayed department.

### 6. Bed

- Create beds for the department.
- Verify `POST /api/v1/beds`.
- Change one bed status.
- Verify `PUT /api/v1/beds/:id`.
- Confirm dashboard bed occupancy changes after reload.

### 7. Appointment

Prerequisites:

- Department exists.
- Patient exists.
- Doctor exists.

Test:

- Create an appointment.
- Verify `POST /api/v1/appointments`.
- Update appointment status.
- Verify `PUT /api/v1/appointments/:id`.
- Confirm appointment appears on dashboard.

### 8. Queue And Arrivals

- Log an arrival.
- Verify `POST /api/v1/arrivals`.
- Log queue length.
- Verify `POST /api/v1/queue`.
- Confirm dashboard current queue changes after reload.

### 9. Alerts

- Open Alerts.
- Verify `GET /api/v1/alerts`.
- If alerts exist, acknowledge one.
- Verify `POST /api/v1/alerts/:id/acknowledge`.

No rows means no backend alerts returned; it is not automatically a frontend defect.

### 10. Recommendations

- Open Recommendations.
- Click Run as ADMIN.
- Verify `POST /api/v1/recommendations/run`.
- If pending recommendations exist, apply or dismiss one.
- Verify `POST /api/v1/recommendations/:id/apply` or `/dismiss`.

Do not infer optimization success from the button click alone. Verify the response.

### 11. Role Restrictions

With an ADMIN account:

- Structural create/delete operations should be enabled.

With a STAFF account:

- ADMIN-only operations should be disabled in the UI or rejected by the backend with `403`.

## Minimum Demonstration Dataset

Use real backend records:

```text
1 department
2 doctors
5 patients
5 beds
2 appointments
several arrivals
queue logs
```

Then return to Dashboard and verify backend-derived aggregate changes:

```text
Patients
Current Queue
Bed Occupancy
Doctors
Active Alerts
Pending Recs
```

## Completion Criterion

The frontend is functionally integrated when each screen demonstrates:

```text
UI action
  -> frontend API client
  -> correct HTTP method
  -> correct endpoint
  -> correct request body
  -> backend response
  -> frontend state update
  -> persisted result after refresh
```
