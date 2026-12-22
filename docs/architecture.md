# Architecture and isolation

## Deployment topology

The initial deployment is a modular monolith with three isolated Compose services:

- `web`: Nginx serves the React application and proxies `/api/` to the API service.
- `api`: Fastify HTTP API.
- `database`: dedicated MariaDB 11.4 service for Market Structure Analyzer only.

## Database isolation guarantees

- Dedicated Compose service: `msa-mariadb`.
- Dedicated database: `market_structure_analyzer`.
- Dedicated application database user: `msa_app`.
- Dedicated named Docker volume: `msa_mariadb_data`.
- Dedicated Docker network: `msa_internal`.
- Host port defaults to `3307`, avoiding the common MariaDB host port `3306`.
- No existing application database, container, volume, or network is referenced by this Compose project.

Do not point this application at another application's database or reuse another application's data volume. Configure credentials through a local `.env` file; never commit real credentials.

## Local startup

1. Copy `.env.example` to `.env`.
2. Set strong, unique values for `DB_PASSWORD` and `DB_ROOT_PASSWORD`.
3. Run `docker compose up -d --build`.
4. Open the web application at `http://localhost:8080` by default.
5. MariaDB host port is `3307` by default.

The API health endpoint is `/api/health`.

## Structure engine boundary

Market-structure rules belong in a separately testable domain package. API routes and chart components must not implement their own interpretations of MH, ML, MB, MC, IDM, HIGH VALID, LOW VALID, BOS, or RC.

Unconfirmed rule behavior must be represented as unresolved requirements, not silently guessed by implementation.
