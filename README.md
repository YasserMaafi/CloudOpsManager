<<<<<<< HEAD
# CloudOps Manager

CloudOps Manager is a full-stack platform for managing cloud infrastructure,
teams, projects, environments, servers, applications, monitoring metrics,
alert rules, and incidents.

The application includes authentication, infrastructure management, simulated
monitoring, alert incident management, and a cross-module analytics dashboard.
Docker Compose runs the production frontend, backend, and PostgreSQL services.
Additional documentation is in `docs/FINAL_AUDIT.md`,
`docs/DATABASE_DESIGN.md`, `docs/ROLE_PERMISSIONS.md`,
`docs/PROFESSOR_DEMO.md`, and `docs/VPS_DEPLOYMENT.md`.

## Technology stack

- Frontend: Next.js, TypeScript, App Router, Tailwind CSS
- Backend: NestJS, TypeScript, REST API
- Database: PostgreSQL
- ORM: TypeORM
- Infrastructure: Docker and Docker Compose

## Project structure

```text
cloudops manager/
├── frontend/
│   ├── app/
│   ├── src/
│   │   ├── components/
│   │   └── lib/
│   ├── Dockerfile
│   └── .env.example
├── backend/
│   ├── src/
│   │   ├── common/
│   │   ├── config/
│   │   └── health/
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
└── .env.example
```

## Docker deployment (Linux VM or VPS)

### Prerequisites and VM readiness

- A Linux VM/VPS with a starting allocation of 2 vCPUs, 4 GB RAM, and 20 GB
  disk; adjust for the number of users, metrics, and retention period.
- Docker Engine with the Docker Compose v2 plugin, Git, and outbound access to
  pull the Node.js and PostgreSQL images.
- Allow SSH (TCP 22, preferably restricted to administrator IPs) and the
  configured frontend port (TCP 3000 by default) in the VM firewall. Do not
  open backend port 3001 or PostgreSQL port 5432.

Install Docker Engine and its Compose plugin using the official instructions
for the VM's Linux distribution. Confirm `docker --version` and
`docker compose version` before deployment.

### First deployment

1. Clone the repository and enter its root directory:

   ```sh
   git clone https://github.com/YasserMaafi/CloudOpsManager.git cloudops-manager
   cd cloudops-manager
   ```

2. Create the deployment environment file and generate unique secrets:

   ```sh
   cp .env.example .env
   openssl rand -hex 32
   ```

   Put separate generated values into `DB_PASSWORD` and `JWT_SECRET` in `.env`.
   Keep the file private (`chmod 600 .env`), change `FRONTEND_URL` to the
   browser-visible origin, and set `FRONTEND_HOST_PORT` if port 3000 is already
   occupied. Do not paste secrets into shell commands, source control, or
   support logs. The example secret strings are placeholders and are rejected
   by production startup validation.

3. Build and start the application:

   ```sh
   docker compose up -d --build
   ```

   Compose starts PostgreSQL, waits for its readiness check, runs the
   single-instance migration job, waits for the backend health check, and then
   starts the frontend.

4. Verify container health and the frontend-to-backend path:

   ```sh
   docker compose ps
   curl --fail http://localhost:3000/api/health
   ```

   The frontend is available at `http://<server-address>:<FRONTEND_HOST_PORT>`
   (port 3000 by default). Register an initial account through the app and use
   the login page. Backend logs are available with the commands below.

The browser calls the same-origin `/api` path. Next.js forwards those requests
to `http://backend:3001` on the private Compose network. The backend and
database are not published to host ports, and the frontend build does not
embed a host-specific or `localhost` backend URL. `NEXT_PUBLIC_API_URL` should
remain `/api`; if the internal backend address or port changes, keep
`BACKEND_INTERNAL_URL` aligned and rebuild the frontend.

### Deployment environment

The root `.env.example` documents the variables used by Compose:

| Variable | Purpose |
| --- | --- |
| `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL database and credentials; password must be a generated secret |
| `DB_HOST`, `DB_PORT` | Database address for the deployment; Compose overrides these for app containers to `database:5432` |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | JWT signing secret and token lifetime |
| `PORT` | Backend container listen port (3001 by default) |
| `FRONTEND_URL` | Browser-visible origin allowed by backend CORS |
| `FRONTEND_HOST_PORT` | Host port published for the frontend (3000 by default) |
| `NEXT_PUBLIC_API_URL` | Frontend API base path; keep `/api` for same-origin proxying |
| `BACKEND_INTERNAL_URL` | Backend service URL used by the Next.js API rewrite (`http://backend:3001` by default) |
| `MONITORING_INTERVAL_SECONDS` | Simulator interval |
| `METRIC_RETENTION_DAYS` | Persisted metric retention period |

`NODE_ENV=production` enables strict backend validation for required variables,
secret length/placeholders, ports, and monitoring settings. The example file
contains no usable production secrets. `.env`, `.env.*` deployment files, and
database backup files are ignored by Git.

### Operations and migrations

```sh
# Status, health, and logs
docker compose ps
docker compose logs -f frontend
docker compose logs -f backend
docker compose logs -f database
docker compose logs migrate
docker compose exec database sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

# Start, stop, and rebuild
docker compose up -d
docker compose stop
docker compose up -d --build

# Migration status and manual apply (the normal `up` runs migrations first)
docker compose run --rm --entrypoint ./node_modules/.bin/typeorm migrate migration:show -d dist/config/typeorm.config.js
docker compose run --rm migrate

# Inspect the persistent database volume
docker volume ls
docker volume inspect cloudops-manager_postgres_data
```

Migrations use the existing TypeORM files compiled into `backend/dist/migrations`
and run in a one-shot `migrate` service before the backend starts. `synchronize`
remains disabled. The backend service does not run migrations itself, so scaling
backend replicas will not launch concurrent migration jobs. A failed migration
leaves the migration service failed and prevents the backend from starting;
inspect `docker compose logs migrate`, fix the cause, then rerun the migration
service.

Back up and restore PostgreSQL using the database container's own credentials:

```sh
mkdir -p backups
docker compose exec -T database sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > "backups/cloudops-$(date +%F-%H%M%S).sql"
docker compose exec -T database sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"' < backups/cloudops-backup.sql
```

Restore into an appropriate empty database after stopping application writes.
Keep backups encrypted and outside the VM as well as locally; the repository
ignores the `backups/` directory.

To update after a Git pull:

```sh
git pull
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 backend migrate
```

PostgreSQL data is stored in the named `cloudops-manager_postgres_data` volume
and survives ordinary container restarts and `docker compose down`. **Warning:
`docker compose down -v` permanently deletes the PostgreSQL volume and all
persistent database data. Do not use it as routine cleanup.**

Only the frontend host port is exposed. Use a managed firewall and restrict
SSH. HTTPS termination and a reverse proxy are optional deployment additions;
they are not bundled into this Compose setup. This repository has been
validated locally with Docker Compose; no VPS deployment is claimed.

## Local development

For running Next.js and NestJS directly on the host, use Node.js 24 LTS and npm.
Copy `backend/.env.example` to `backend/.env` and
`frontend/.env.example` to `frontend/.env.local`; set the backend database host
and port to a PostgreSQL instance reachable from the host, and replace the
development secret placeholders. Then install and run each project:

```sh
cd backend
npm ci
npm run migration:run
npm run start:dev
```

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

The API listens at `http://localhost:3001/api`, and the frontend at
`http://localhost:3000`. The local frontend's `/api` rewrite defaults to
`http://localhost:3001`; no container service name is used by the browser.

## Authentication foundation

The backend includes public registration and login endpoints, JWT validation,
password hashing, a `GET /api/auth/me` profile route, and role guards for
`ADMIN`, `DEVOPS`, and `VIEWER`.

Register a default `VIEWER` user:

```powershell
$body = @{ email = "viewer@example.com"; password = "Password123!" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/auth/register" -ContentType "application/json" -Body $body
```

Log in:

```powershell
$body = @{ email = "viewer@example.com"; password = "Password123!" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/auth/login" -ContentType "application/json" -Body $body
```

Open the frontend login page at `http://localhost:3000/login`.

## Teams, projects, and environments

The backend provides authenticated REST endpoints under:

- `GET, POST /api/teams`
- `GET, PATCH, DELETE /api/teams/:id`
- `GET /api/teams/:id/members`
- `POST, DELETE /api/teams/:id/members/:userId`
- `GET, POST /api/projects`
- `GET, PATCH, DELETE /api/projects/:id`
- `GET /api/projects/:id/environments`
- `GET, POST /api/environments`
- `GET, PATCH, DELETE /api/environments/:id`

Only `ADMIN` users can create, update, or delete teams, projects, and
environments, or manage team memberships. `DEVOPS` and `VIEWER` users can read
these resources.

## Server management

The Server module provides authenticated inventory APIs under:

- `GET, POST /api/servers`
- `GET, PATCH, DELETE /api/servers/:id`
- `GET /api/servers/:id/details`
- `GET /api/projects/:projectId/servers`

The server list supports `projectId`, `provider`, `status`, `region`, `search`,
`page`, and `limit` filters. `ADMIN` and `DEVOPS` users can manage servers;
`VIEWER` users have read-only access.

The management interface is available at
`http://localhost:3000/dashboard/servers`.

## Application management

The Application module provides authenticated APIs under:

- `GET, POST /api/applications`
- `GET, PATCH, DELETE /api/applications/:id`
- `GET /api/servers/:serverId/applications`
- `GET /api/environments/:environmentId/applications`

Application listings support `serverId`, `environmentId`, `projectId`,
`status`, `name`, `page`, and `limit` filters. Server and environment
associations are required to belong to the same project. `ADMIN` and `DEVOPS`
users can manage applications; `VIEWER` users have read-only access.

The management interface is available at
`http://localhost:3000/dashboard/applications`.

## Server monitoring

The Monitoring module stores timestamped CPU usage, RAM usage, and availability
measurements in PostgreSQL. A single NestJS simulator task queries registered
servers every `MONITORING_INTERVAL_SECONDS` (10 seconds by default) and writes
measurements independently of frontend polling. CPU and RAM values fluctuate
around each server's previous measurement. Stopped and error-status servers
are recorded as unavailable with zero usage.

Metrics are retained for `METRIC_RETENTION_DAYS` (30 days by default). The
simulator periodically removes older measurements. Metrics are read-only via
the API, and server deletion is restricted while monitoring history exists.

Authenticated monitoring endpoints:

- `GET /api/monitoring/overview`
- `GET /api/monitoring/servers/:serverId/latest`
- `GET /api/monitoring/servers/:serverId/history?from=&to=&page=&limit=`
- `GET /api/monitoring/servers/:serverId/summary`

The monitoring overview is at
`http://localhost:3000/dashboard/monitoring`; select a server for its history
at `/dashboard/monitoring/:serverId`.

## Alert rules and incidents

`AlertRule` records belong to one server and define a CPU or RAM percentage
threshold, severity, and enabled state. `Alert` records snapshot the rule name,
severity, measured value, threshold, server, and triggering metric. Alert
history is retained after an incident is resolved. If a metric is removed by
monitoring retention, the incident remains and its metric relation becomes
nullable; deleting a rule likewise preserves the incident and its rule-name
snapshot.

After each successfully stored, available metric, the monitoring simulator
compares CPU and RAM values against enabled rules for that server. A value must
be greater than its threshold to trigger an incident. Unavailable measurements
do not trigger CPU/RAM alerts. A partial unique database index and an active
alert lookup prevent a second incident for the same server and rule while an
incident is ACTIVE or ACKNOWLEDGED. After resolution, a later threshold
violation may create a new incident.

Incident lifecycle transitions are `ACTIVE -> ACKNOWLEDGED -> RESOLVED`, or
`ACTIVE -> RESOLVED`. Resolved incidents cannot be changed again.

Authenticated alert-rule endpoints:

- `GET /api/alert-rules?serverId=&enabled=&page=&limit=`
- `GET /api/alert-rules/:id`
- `POST /api/alert-rules`
- `PATCH /api/alert-rules/:id`
- `DELETE /api/alert-rules/:id`

Authenticated incident endpoints:

- `GET /api/alerts?status=&severity=&serverId=&from=&to=&page=&limit=`
- `GET /api/alerts/:id`
- `GET /api/alerts/overview`
- `GET /api/alerts/history` (accepts the same filters and pagination)
- `PATCH /api/alerts/:id/acknowledge`
- `PATCH /api/alerts/:id/resolve`

`ADMIN` and `DEVOPS` can create, update, and delete rules and can acknowledge
or resolve incidents. `VIEWER` can read rules, alerts, overview, and history
but cannot change rules or incident states. All endpoints require a JWT.

Manage incidents at
`http://localhost:3000/dashboard/alerts` and rules at
`http://localhost:3000/dashboard/alert-rules`.

To verify automatic generation locally, create an enabled rule on a test
server with a threshold below its current simulated CPU or RAM value, then
wait at least one `MONITORING_INTERVAL_SECONDS` interval and query the
server-filtered alert list. Verify deduplication over another interval, resolve
the incident to test re-triggering, and remove temporary test records afterward.
The alert tables are created by migration `CreateAlerts1700000005000`.

## Dashboard analytics

The authenticated `/dashboard` page summarizes projects, servers,
applications, monitoring, alerts, and recent activity. Its data comes from:

- `GET /api/dashboard/overview`
- `GET /api/dashboard/monitoring?range=1h|6h|24h|7d`
- `GET /api/dashboard/activity`

The overview returns project/server/application totals, server availability
counts, application status counts (including deploying), alert counts by
status and severity, and project counts with/without servers. A server is
online only when its latest metric reports availability and its registered
status is `RUNNING`; servers with `ERROR` status are counted as errors, and
other servers (including servers without a metric yet) count as offline.

Dashboard CPU/RAM averages use available metric records from the most recent
15 minutes. Averages and the latest metric timestamp are `null` when no
available measurement exists in that window. Chart averages use available
measurements across the selected chart period. Time-series records are
aggregated into one-minute, five-minute, 15-minute, or one-hour buckets for
`1h`, `6h`, `24h`, or `7d`, respectively, to bound response size.

Activity is built only from stored creation, acknowledgement, and resolution
timestamps for alerts, and creation timestamps for servers, applications, and
projects. It is sorted newest first and limited to 20 events. The application
does not store the actor for these changes, so event descriptions do not
attribute an action to a user.

All three endpoints require JWT authentication. Existing APIs authorize reads
for all authenticated roles and protect writes by role, but the project has no
per-user project/team data scoping yet; therefore dashboard data is global for
ADMIN, DEVOPS, and VIEWER. This phase preserves that existing access model.

## Database migrations

TypeORM synchronization is disabled. Migration commands are prepared in the
backend package:

```powershell
cd backend
npm run migration:generate -- src/migrations/InitialMigration
npm run migration:run
npm run migration:revert
```
=======
# CloudOps Manager

CloudOps Manager is a full-stack platform for managing cloud infrastructure,
teams, projects, environments, servers, applications, monitoring metrics,
alert rules, and incidents.

The application includes authentication, infrastructure management, simulated
monitoring, alert incident management, and a cross-module analytics dashboard.
Docker Compose runs the production frontend, backend, and PostgreSQL services.
Additional documentation is in `docs/FINAL_AUDIT.md`,
`docs/DATABASE_DESIGN.md`, `docs/ROLE_PERMISSIONS.md`,
`docs/PROFESSOR_DEMO.md`, and `docs/VPS_DEPLOYMENT.md`.

## Technology stack

- Frontend: Next.js, TypeScript, App Router, Tailwind CSS
- Backend: NestJS, TypeScript, REST API
- Database: PostgreSQL
- ORM: TypeORM
- Infrastructure: Docker and Docker Compose

## Project structure

```text
cloudops manager/
├── frontend/
│   ├── app/
│   ├── src/
│   │   ├── components/
│   │   └── lib/
│   ├── Dockerfile
│   └── .env.example
├── backend/
│   ├── src/
│   │   ├── common/
│   │   ├── config/
│   │   └── health/
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
└── .env.example
```

## Docker deployment (Linux VM or VPS)

### Prerequisites and VM readiness

- A Linux VM/VPS with a starting allocation of 2 vCPUs, 4 GB RAM, and 20 GB
  disk; adjust for the number of users, metrics, and retention period.
- Docker Engine with the Docker Compose v2 plugin, Git, and outbound access to
  pull the Node.js and PostgreSQL images.
- Allow SSH (TCP 22, preferably restricted to administrator IPs) and the
  configured frontend port (TCP 3000 by default) in the VM firewall. Do not
  open backend port 3001 or PostgreSQL port 5432.

Install Docker Engine and its Compose plugin using the official instructions
for the VM's Linux distribution. Confirm `docker --version` and
`docker compose version` before deployment.

### First deployment

1. Clone the repository and enter its root directory:

   ```sh
   git clone https://github.com/YasserMaafi/CloudOpsManager.git cloudops-manager
   cd cloudops-manager
   ```

2. Create the deployment environment file and generate unique secrets:

   ```sh
   cp .env.example .env
   openssl rand -hex 32
   ```

   Put separate generated values into `DB_PASSWORD` and `JWT_SECRET` in `.env`.
   Keep the file private (`chmod 600 .env`), change `FRONTEND_URL` to the
   browser-visible origin, and set `FRONTEND_HOST_PORT` if port 3000 is already
   occupied. Do not paste secrets into shell commands, source control, or
   support logs. The example secret strings are placeholders and are rejected
   by production startup validation.

3. Build and start the application:

   ```sh
   docker compose up -d --build
   ```

   Compose starts PostgreSQL, waits for its readiness check, runs the
   single-instance migration job, waits for the backend health check, and then
   starts the frontend.

4. Verify container health and the frontend-to-backend path:

   ```sh
   docker compose ps
   curl --fail http://localhost:3000/api/health
   ```

   The frontend is available at `http://<server-address>:<FRONTEND_HOST_PORT>`
   (port 3000 by default). Register an initial account through the app and use
   the login page. Backend logs are available with the commands below.

The browser calls the same-origin `/api` path. Next.js forwards those requests
to `http://backend:3001` on the private Compose network. The backend and
database are not published to host ports, and the frontend build does not
embed a host-specific or `localhost` backend URL. `NEXT_PUBLIC_API_URL` should
remain `/api`; if the internal backend address or port changes, keep
`BACKEND_INTERNAL_URL` aligned and rebuild the frontend.

### Deployment environment

The root `.env.example` documents the variables used by Compose:

| Variable | Purpose |
| --- | --- |
| `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL database and credentials; password must be a generated secret |
| `DB_HOST`, `DB_PORT` | Database address for the deployment; Compose overrides these for app containers to `database:5432` |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | JWT signing secret and token lifetime |
| `PORT` | Backend container listen port (3001 by default) |
| `FRONTEND_URL` | Browser-visible origin allowed by backend CORS |
| `FRONTEND_HOST_PORT` | Host port published for the frontend (3000 by default) |
| `NEXT_PUBLIC_API_URL` | Frontend API base path; keep `/api` for same-origin proxying |
| `BACKEND_INTERNAL_URL` | Backend service URL used by the Next.js API rewrite (`http://backend:3001` by default) |
| `MONITORING_INTERVAL_SECONDS` | Simulator interval |
| `METRIC_RETENTION_DAYS` | Persisted metric retention period |

`NODE_ENV=production` enables strict backend validation for required variables,
secret length/placeholders, ports, and monitoring settings. The example file
contains no usable production secrets. `.env`, `.env.*` deployment files, and
database backup files are ignored by Git.

### Operations and migrations

```sh
# Status, health, and logs
docker compose ps
docker compose logs -f frontend
docker compose logs -f backend
docker compose logs -f database
docker compose logs migrate
docker compose exec database sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'

# Start, stop, and rebuild
docker compose up -d
docker compose stop
docker compose up -d --build

# Migration status and manual apply (the normal `up` runs migrations first)
docker compose run --rm --entrypoint ./node_modules/.bin/typeorm migrate migration:show -d dist/config/typeorm.config.js
docker compose run --rm migrate

# Inspect the persistent database volume
docker volume ls
docker volume inspect cloudops-manager_postgres_data
```

Migrations use the existing TypeORM files compiled into `backend/dist/migrations`
and run in a one-shot `migrate` service before the backend starts. `synchronize`
remains disabled. The backend service does not run migrations itself, so scaling
backend replicas will not launch concurrent migration jobs. A failed migration
leaves the migration service failed and prevents the backend from starting;
inspect `docker compose logs migrate`, fix the cause, then rerun the migration
service.

Back up and restore PostgreSQL using the database container's own credentials:

```sh
mkdir -p backups
docker compose exec -T database sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > "backups/cloudops-$(date +%F-%H%M%S).sql"
docker compose exec -T database sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"' < backups/cloudops-backup.sql
```

Restore into an appropriate empty database after stopping application writes.
Keep backups encrypted and outside the VM as well as locally; the repository
ignores the `backups/` directory.

To update after a Git pull:

```sh
git pull
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 backend migrate
```

PostgreSQL data is stored in the named `cloudops-manager_postgres_data` volume
and survives ordinary container restarts and `docker compose down`. **Warning:
`docker compose down -v` permanently deletes the PostgreSQL volume and all
persistent database data. Do not use it as routine cleanup.**

Only the frontend host port is exposed. Use a managed firewall and restrict
SSH. HTTPS termination and a reverse proxy are optional deployment additions;
they are not bundled into this Compose setup. This repository has been
validated locally with Docker Compose; no VPS deployment is claimed.

## Local development

For running Next.js and NestJS directly on the host, use Node.js 24 LTS and npm.
Copy `backend/.env.example` to `backend/.env` and
`frontend/.env.example` to `frontend/.env.local`; set the backend database host
and port to a PostgreSQL instance reachable from the host, and replace the
development secret placeholders. Then install and run each project:

```sh
cd backend
npm ci
npm run migration:run
npm run start:dev
```

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

The API listens at `http://localhost:3001/api`, and the frontend at
`http://localhost:3000`. The local frontend's `/api` rewrite defaults to
`http://localhost:3001`; no container service name is used by the browser.

## Authentication foundation

The backend includes public registration and login endpoints, JWT validation,
password hashing, a `GET /api/auth/me` profile route, and role guards for
`ADMIN`, `DEVOPS`, and `VIEWER`.

Register a default `VIEWER` user:

```powershell
$body = @{ email = "viewer@example.com"; password = "Password123!" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/auth/register" -ContentType "application/json" -Body $body
```

Log in:

```powershell
$body = @{ email = "viewer@example.com"; password = "Password123!" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/auth/login" -ContentType "application/json" -Body $body
```

Open the frontend login page at `http://localhost:3000/login`.

## Teams, projects, and environments

The backend provides authenticated REST endpoints under:

- `GET, POST /api/teams`
- `GET, PATCH, DELETE /api/teams/:id`
- `GET /api/teams/:id/members`
- `POST, DELETE /api/teams/:id/members/:userId`
- `GET, POST /api/projects`
- `GET, PATCH, DELETE /api/projects/:id`
- `GET /api/projects/:id/environments`
- `GET, POST /api/environments`
- `GET, PATCH, DELETE /api/environments/:id`

Only `ADMIN` users can create, update, or delete teams, projects, and
environments, or manage team memberships. `DEVOPS` and `VIEWER` users can read
these resources.

## Server management

The Server module provides authenticated inventory APIs under:

- `GET, POST /api/servers`
- `GET, PATCH, DELETE /api/servers/:id`
- `GET /api/servers/:id/details`
- `GET /api/projects/:projectId/servers`

The server list supports `projectId`, `provider`, `status`, `region`, `search`,
`page`, and `limit` filters. `ADMIN` and `DEVOPS` users can manage servers;
`VIEWER` users have read-only access.

The management interface is available at
`http://localhost:3000/dashboard/servers`.

## Application management

The Application module provides authenticated APIs under:

- `GET, POST /api/applications`
- `GET, PATCH, DELETE /api/applications/:id`
- `GET /api/servers/:serverId/applications`
- `GET /api/environments/:environmentId/applications`

Application listings support `serverId`, `environmentId`, `projectId`,
`status`, `name`, `page`, and `limit` filters. Server and environment
associations are required to belong to the same project. `ADMIN` and `DEVOPS`
users can manage applications; `VIEWER` users have read-only access.

The management interface is available at
`http://localhost:3000/dashboard/applications`.

## Server monitoring

The Monitoring module stores timestamped CPU usage, RAM usage, and availability
measurements in PostgreSQL. A single NestJS simulator task queries registered
servers every `MONITORING_INTERVAL_SECONDS` (10 seconds by default) and writes
measurements independently of frontend polling. CPU and RAM values fluctuate
around each server's previous measurement. Stopped and error-status servers
are recorded as unavailable with zero usage.

Metrics are retained for `METRIC_RETENTION_DAYS` (30 days by default). The
simulator periodically removes older measurements. Metrics are read-only via
the API, and server deletion is restricted while monitoring history exists.

Authenticated monitoring endpoints:

- `GET /api/monitoring/overview`
- `GET /api/monitoring/servers/:serverId/latest`
- `GET /api/monitoring/servers/:serverId/history?from=&to=&page=&limit=`
- `GET /api/monitoring/servers/:serverId/summary`

The monitoring overview is at
`http://localhost:3000/dashboard/monitoring`; select a server for its history
at `/dashboard/monitoring/:serverId`.

## Alert rules and incidents

`AlertRule` records belong to one server and define a CPU or RAM percentage
threshold, severity, and enabled state. `Alert` records snapshot the rule name,
severity, measured value, threshold, server, and triggering metric. Alert
history is retained after an incident is resolved. If a metric is removed by
monitoring retention, the incident remains and its metric relation becomes
nullable; deleting a rule likewise preserves the incident and its rule-name
snapshot.

After each successfully stored, available metric, the monitoring simulator
compares CPU and RAM values against enabled rules for that server. A value must
be greater than its threshold to trigger an incident. Unavailable measurements
do not trigger CPU/RAM alerts. A partial unique database index and an active
alert lookup prevent a second incident for the same server and rule while an
incident is ACTIVE or ACKNOWLEDGED. After resolution, a later threshold
violation may create a new incident.

Incident lifecycle transitions are `ACTIVE -> ACKNOWLEDGED -> RESOLVED`, or
`ACTIVE -> RESOLVED`. Resolved incidents cannot be changed again.

Authenticated alert-rule endpoints:

- `GET /api/alert-rules?serverId=&enabled=&page=&limit=`
- `GET /api/alert-rules/:id`
- `POST /api/alert-rules`
- `PATCH /api/alert-rules/:id`
- `DELETE /api/alert-rules/:id`

Authenticated incident endpoints:

- `GET /api/alerts?status=&severity=&serverId=&from=&to=&page=&limit=`
- `GET /api/alerts/:id`
- `GET /api/alerts/overview`
- `GET /api/alerts/history` (accepts the same filters and pagination)
- `PATCH /api/alerts/:id/acknowledge`
- `PATCH /api/alerts/:id/resolve`

`ADMIN` and `DEVOPS` can create, update, and delete rules and can acknowledge
or resolve incidents. `VIEWER` can read rules, alerts, overview, and history
but cannot change rules or incident states. All endpoints require a JWT.

Manage incidents at
`http://localhost:3000/dashboard/alerts` and rules at
`http://localhost:3000/dashboard/alert-rules`.

To verify automatic generation locally, create an enabled rule on a test
server with a threshold below its current simulated CPU or RAM value, then
wait at least one `MONITORING_INTERVAL_SECONDS` interval and query the
server-filtered alert list. Verify deduplication over another interval, resolve
the incident to test re-triggering, and remove temporary test records afterward.
The alert tables are created by migration `CreateAlerts1700000005000`.

## Dashboard analytics

The authenticated `/dashboard` page summarizes projects, servers,
applications, monitoring, alerts, and recent activity. Its data comes from:

- `GET /api/dashboard/overview`
- `GET /api/dashboard/monitoring?range=1h|6h|24h|7d`
- `GET /api/dashboard/activity`

The overview returns project/server/application totals, server availability
counts, application status counts (including deploying), alert counts by
status and severity, and project counts with/without servers. A server is
online only when its latest metric reports availability and its registered
status is `RUNNING`; servers with `ERROR` status are counted as errors, and
other servers (including servers without a metric yet) count as offline.

Dashboard CPU/RAM averages use available metric records from the most recent
15 minutes. Averages and the latest metric timestamp are `null` when no
available measurement exists in that window. Chart averages use available
measurements across the selected chart period. Time-series records are
aggregated into one-minute, five-minute, 15-minute, or one-hour buckets for
`1h`, `6h`, `24h`, or `7d`, respectively, to bound response size.

Activity is built only from stored creation, acknowledgement, and resolution
timestamps for alerts, and creation timestamps for servers, applications, and
projects. It is sorted newest first and limited to 20 events. The application
does not store the actor for these changes, so event descriptions do not
attribute an action to a user.

All three endpoints require JWT authentication. Existing APIs authorize reads
for all authenticated roles and protect writes by role, but the project has no
per-user project/team data scoping yet; therefore dashboard data is global for
ADMIN, DEVOPS, and VIEWER. This phase preserves that existing access model.

## Database migrations

TypeORM synchronization is disabled. Migration commands are prepared in the
backend package:

```powershell
cd backend
npm run migration:generate -- src/migrations/InitialMigration
npm run migration:run
npm run migration:revert
```
>>>>>>> origin/main
