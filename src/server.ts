import express from "express";
import { config } from "./config.js";
import { errorHandler } from "./middleware/error-handler.js";
import { MongoOfferRepository } from "./repositories/mongo-offer-repository.js";
import { RedisOfferRepository } from "./repositories/redis-offer-repository.js";
import { createHotelRouter } from "./routes/hotel-routes.js";
import { HotelService } from "./services/hotel-service.js";
import { getSupplierHotels } from "./suppliers/mock-suppliers.js";

const app = express();
const redisOffers = new RedisOfferRepository();
const mongoOffers = new MongoOfferRepository();

app.use(express.json());
app.get("/supplierA/health", (_request, response) => response.json({ status: "ok" }));
app.get("/supplierB/health", (_request, response) => response.json({ status: "ok" }));
app.get("/supplierA/hotels", (request, response) => {
  response.json(getSupplierHotels("Supplier A", String(request.query.city ?? "")));
});
app.get("/supplierB/hotels", (request, response) => {
  response.json(getSupplierHotels("Supplier B", String(request.query.city ?? "")));
});
app.get("/health", async (_request, response) => {
  const [supplierA, supplierB, redis, mongo] = await Promise.all([
    checkHealth(`${config.supplierAUrl}/supplierA/health`),
    checkHealth(`${config.supplierBUrl}/supplierB/health`),
    checkDependency(() => redisOffers.ping()),
    checkDependency(() => mongoOffers.ping()),
  ]);
  const healthy = supplierA && supplierB && redis && mongo;
  response.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    suppliers: { supplierA: state(supplierA), supplierB: state(supplierB) },
    dependencies: { redis: state(redis), mongodb: state(mongo) },
  });
});
app.use("/api/hotels", createHotelRouter(new HotelService(redisOffers)));
app.use(errorHandler);

async function checkHealth(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2_000) });
    return response.ok;
  } catch (error) {
    console.error(`Health check failed for ${url}`, error);
    return false;
  }
}

async function checkDependency(check: () => Promise<unknown>): Promise<boolean> {
  try {
    await check();
    return true;
  } catch (error) {
    console.error("Dependency health check failed", error);
    return false;
  }
}

function state(healthy: boolean): "ok" | "unavailable" {
  return healthy ? "ok" : "unavailable";
}

async function start(): Promise<void> {
  await Promise.all([redisOffers.connect(), mongoOffers.connect()]);
  const server = app.listen(config.port, () => {
    console.log(`Hotel Offer Orchestrator listening on port ${config.port}`);
  });

  const shutdown = async (): Promise<void> => {
    server.close();
    await Promise.all([redisOffers.close(), mongoOffers.close()]);
  };
  process.once("SIGINT", () => void shutdown());
  process.once("SIGTERM", () => void shutdown());
}

start().catch((error: unknown) => {
  console.error("Failed to start API server", error);
  process.exitCode = 1;
});
