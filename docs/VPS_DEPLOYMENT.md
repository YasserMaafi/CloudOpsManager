<<<<<<< HEAD
# VPS Deployment Guide

This guide prepares the project for deployment; it does not claim that an external VPS is currently deployed.

## Prerequisites

- Ubuntu 22.04/24.04 or an equivalent supported Linux distribution
- 2 vCPU, 4 GB RAM, and 20 GB disk minimum (recommendation)
- Git and a firewall
- Docker Engine and Docker Compose v2

## Install Docker

Use Docker's official Linux installation instructions for the distribution. Verify:

```sh
docker --version
docker compose version
```

## Deploy

```sh
git clone https://github.com/YasserMaafi/CloudOpsManager.git
cd CloudOpsManager
cp .env.example .env
chmod 600 .env
```

Generate separate strong values for database and JWT secrets:

```sh
openssl rand -hex 32
```

Set `DB_PASSWORD`, `JWT_SECRET`, `FRONTEND_URL`, and `FRONTEND_HOST_PORT` in `.env`. Never commit `.env`.

```sh
docker compose up -d --build
docker compose ps
docker compose logs migrate
curl --fail http://127.0.0.1:3000/api/health
```

Do not publish PostgreSQL or the backend port. Allow only SSH and the configured public frontend port unless a reverse proxy is used.

## HTTPS

For a public domain, put Caddy or Nginx in front of `127.0.0.1:3000` or add the platform's managed HTTPS proxy. Set `FRONTEND_URL` to the public HTTPS origin and rebuild/restart after configuration changes.

## Operations

```sh
docker compose ps
docker compose logs -f frontend backend
docker compose logs migrate
docker compose run --rm migrate
docker compose restart backend frontend
docker compose down
docker compose up -d --build
```

Use PostgreSQL backups before upgrades:

```sh
mkdir -p backups
docker compose exec -T database sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > backups/cloudops.sql
```

Restore only with a controlled maintenance window:

```sh
docker compose exec -T database sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"' < backups/cloudops.sql
```

Ordinary `docker compose down` preserves the named volume. `docker compose down -v` permanently deletes PostgreSQL data and must not be used routinely.
=======
# VPS Deployment Guide

This guide prepares the project for deployment; it does not claim that an external VPS is currently deployed.

## Prerequisites

- Ubuntu 22.04/24.04 or an equivalent supported Linux distribution
- 2 vCPU, 4 GB RAM, and 20 GB disk minimum (recommendation)
- Git and a firewall
- Docker Engine and Docker Compose v2

## Install Docker

Use Docker's official Linux installation instructions for the distribution. Verify:

```sh
docker --version
docker compose version
```

## Deploy

```sh
git clone https://github.com/YasserMaafi/CloudOpsManager.git
cd CloudOpsManager
cp .env.example .env
chmod 600 .env
```

Generate separate strong values for database and JWT secrets:

```sh
openssl rand -hex 32
```

Set `DB_PASSWORD`, `JWT_SECRET`, `FRONTEND_URL`, and `FRONTEND_HOST_PORT` in `.env`. Never commit `.env`.

```sh
docker compose up -d --build
docker compose ps
docker compose logs migrate
curl --fail http://127.0.0.1:3000/api/health
```

Do not publish PostgreSQL or the backend port. Allow only SSH and the configured public frontend port unless a reverse proxy is used.

## HTTPS

For a public domain, put Caddy or Nginx in front of `127.0.0.1:3000` or add the platform's managed HTTPS proxy. Set `FRONTEND_URL` to the public HTTPS origin and rebuild/restart after configuration changes.

## Operations

```sh
docker compose ps
docker compose logs -f frontend backend
docker compose logs migrate
docker compose run --rm migrate
docker compose restart backend frontend
docker compose down
docker compose up -d --build
```

Use PostgreSQL backups before upgrades:

```sh
mkdir -p backups
docker compose exec -T database sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > backups/cloudops.sql
```

Restore only with a controlled maintenance window:

```sh
docker compose exec -T database sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"' < backups/cloudops.sql
```

Ordinary `docker compose down` preserves the named volume. `docker compose down -v` permanently deletes PostgreSQL data and must not be used routinely.
>>>>>>> origin/main
