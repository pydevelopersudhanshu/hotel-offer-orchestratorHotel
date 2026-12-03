function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  temporalAddress: required("TEMPORAL_ADDRESS", "localhost:7233"),
  temporalNamespace: required("TEMPORAL_NAMESPACE", "default"),
  temporalTaskQueue: required("TEMPORAL_TASK_QUEUE", "hotel-offers"),
  redisUrl: required("REDIS_URL", "redis://localhost:6379"),
  mongoUri: required("MONGODB_URI", "mongodb://localhost:27017"),
  mongoDatabase: required("MONGODB_DATABASE", "hotel_offers"),
  supplierAUrl: required("SUPPLIER_A_URL", "http://localhost:3000"),
  supplierBUrl: required("SUPPLIER_B_URL", "http://localhost:3000"),
};
