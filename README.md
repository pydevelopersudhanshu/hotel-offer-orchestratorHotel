# Hotel Offer Orchestrator

Express and TypeScript API that fetches two supplier listings through Temporal, deduplicates hotels by name using the lowest price, writes the result to Redis and MongoDB, and uses Redis sorted sets for price-range filtering.

## Run the full stack

The default development command starts the API, Temporal worker, Redis, MongoDB, and Temporal:

```sh
npm run dev
```

The API is available at `http://localhost:3000`; Temporal's development UI is at `http://localhost:8233`.
Stop the stack with `Ctrl+C`; run `docker compose down` to remove its containers.

## Endpoints

- `GET /api/hotels?city=delhi` — orchestrates both supplier calls and returns the lowest-priced offer per hotel.
- `GET /api/hotels?city=delhi&minPrice=5300&maxPrice=6000` — refreshes offers, then applies the inclusive price range in Redis.
- `GET /supplierA/hotels?city=delhi` and `GET /supplierB/hotels?city=delhi` — mock supplier APIs.
- `GET /health` — reports supplier, Redis, and MongoDB availability.

Price bounds are optional, non-negative numbers. If only one bound is provided, the other side of the range is unbounded. Invalid ranges return `400`.

## Local development

For live TypeScript watch mode instead of the full containerized app, start the infrastructure, then run the API and worker in separate terminals. Copy `.env.example` to `.env` first if you need custom settings:

```sh
npm install
npm run infra:up
npm run dev:api
npm run dev:worker
```

The Postman collection is in `postman/Hotel-Offer-Orchestrator.postman_collection.json`.

## Structure

- `routes/` — HTTP request handling and validation
- `services/` — offer filtering and aggregation logic
- `repositories/` — Redis and MongoDB persistence adapters
- `workflows/` and `activities/` — Temporal orchestration and I/O activities
- `suppliers/` — deterministic supplier fixtures
