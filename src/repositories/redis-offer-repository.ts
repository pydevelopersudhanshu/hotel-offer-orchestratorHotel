import { createClient, type RedisClientType } from "redis";
import type { HotelOffer } from "../types/hotel.js";
import { config } from "../config.js";

export class RedisOfferRepository {
  private readonly client: RedisClientType;

  constructor() {
    this.client = createClient({ url: config.redisUrl });
    this.client.on("error", (error) => {
      console.error("Redis client error", error);
    });
  }

  async connect(): Promise<void> {
    if (!this.client.isOpen) {
      await this.client.connect();
    }
  }

  async save(city: string, offers: HotelOffer[]): Promise<void> {
    const key = this.key(city);
    const transaction = this.client.multi().del(key);
    if (offers.length > 0) {
      transaction.zAdd(
        key,
        offers.map((offer) => ({
          score: offer.price,
          value: JSON.stringify(offer),
        })),
      );
      transaction.expire(key, 60 * 60);
    }
    await transaction.exec();
  }

  async filter(
    city: string,
    minPrice?: number,
    maxPrice?: number,
  ): Promise<HotelOffer[]> {
    const values = await this.client.zRangeByScore(
      this.key(city),
      minPrice ?? "-inf",
      maxPrice ?? "+inf",
    );
    return values.map((value) => JSON.parse(value) as HotelOffer);
  }

  async ping(): Promise<void> {
    await this.client.ping();
  }

  async close(): Promise<void> {
    if (this.client.isOpen) {
      await this.client.quit();
    }
  }

  private key(city: string): string {
    return `hotel-offers:${city.toLowerCase()}`;
  }
}
