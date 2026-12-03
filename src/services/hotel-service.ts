import type { HotelOffer } from "../types/hotel.js";
import { RedisOfferRepository } from "../repositories/redis-offer-repository.js";

export class HotelService {
  constructor(private readonly redisOffers: RedisOfferRepository) {}

  filterByPrice(
    city: string,
    minPrice?: number,
    maxPrice?: number,
  ): Promise<HotelOffer[]> {
    return this.redisOffers.filter(city, minPrice, maxPrice);
  }
}
