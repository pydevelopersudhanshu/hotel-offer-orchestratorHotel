import { MongoClient, type Collection, type Db } from "mongodb";
import type { HotelOffer } from "../types/hotel.js";
import { config } from "../config.js";

interface OfferSnapshot {
  city: string;
  offers: HotelOffer[];
  refreshedAt: Date;
}

export class MongoOfferRepository {
  private readonly client = new MongoClient(config.mongoUri);
  private database?: Db;
  private snapshots?: Collection<OfferSnapshot>;

  async connect(): Promise<void> {
    await this.client.connect();
    this.database = this.client.db(config.mongoDatabase);
    this.snapshots = this.database.collection<OfferSnapshot>("offer_snapshots");
    await this.snapshots.createIndex({ city: 1 }, { unique: true });
  }

  async save(city: string, offers: HotelOffer[]): Promise<void> {
    if (!this.snapshots) {
      throw new Error("MongoDB repository is not connected");
    }
    await this.snapshots.replaceOne(
      { city: city.toLowerCase() },
      { city: city.toLowerCase(), offers, refreshedAt: new Date() },
      { upsert: true },
    );
  }

  async ping(): Promise<void> {
    if (!this.database) {
      throw new Error("MongoDB repository is not connected");
    }
    await this.database.command({ ping: 1 });
  }

  async close(): Promise<void> {
    await this.client.close();
  }
}
