import type { HotelOffer, SupplierHotel, SupplierOffers } from "../types/hotel.js";
import { config } from "../config.js";
import { MongoOfferRepository } from "../repositories/mongo-offer-repository.js";
import { RedisOfferRepository } from "../repositories/redis-offer-repository.js";

const redisRepository = new RedisOfferRepository();
const mongoRepository = new MongoOfferRepository();
let connected = false;

async function ensureRepositoriesConnected(): Promise<void> {
  if (!connected) {
    await Promise.all([redisRepository.connect(), mongoRepository.connect()]);
    connected = true;
  }
}

export async function fetchSupplierOffers(
  supplier: "Supplier A" | "Supplier B",
  city: string,
): Promise<SupplierOffers> {
  const baseUrl = supplier === "Supplier A" ? config.supplierAUrl : config.supplierBUrl;
  const endpoint = supplier === "Supplier A" ? "supplierA" : "supplierB";
  const response = await fetch(
    `${baseUrl}/${endpoint}/hotels?city=${encodeURIComponent(city)}`,
    { signal: AbortSignal.timeout(10_000) },
  );
  if (!response.ok) {
    throw new Error(`${supplier} request failed with status ${response.status}`);
  }

  const hotels: unknown = await response.json();
  if (!Array.isArray(hotels)) {
    throw new Error(`${supplier} returned an invalid hotel listing`);
  }
  if (!hotels.every(isSupplierHotel)) {
    throw new Error(`${supplier} returned an invalid hotel record`);
  }

  return {
    supplier,
    hotels,
  };
}

export async function persistOffers(
  city: string,
  offers: HotelOffer[],
): Promise<void> {
  await ensureRepositoriesConnected();
  await Promise.all([
    redisRepository.save(city, offers),
    mongoRepository.save(city, offers),
  ]);
}

function isSupplierHotel(value: unknown): value is SupplierHotel {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const hotel = value as Record<string, unknown>;
  return (
    typeof hotel.hotelId === "string" &&
    typeof hotel.name === "string" &&
    hotel.name.trim().length > 0 &&
    typeof hotel.city === "string" &&
    typeof hotel.price === "number" &&
    Number.isFinite(hotel.price) &&
    hotel.price >= 0 &&
    typeof hotel.commissionPct === "number" &&
    Number.isFinite(hotel.commissionPct) &&
    hotel.commissionPct >= 0
  );
}
