import { describe, expect, it } from "vitest";
import { selectBestOffers } from "./offer-aggregator.js";

describe("selectBestOffers", () => {
  it("keeps the lowest-priced offer for duplicate names regardless of case", () => {
    const offers = selectBestOffers([
      {
        supplier: "Supplier A",
        hotels: [
          { hotelId: "a1", name: "Holtin", price: 6000, city: "delhi", commissionPct: 10 },
          { hotelId: "a2", name: "Radison", price: 5900, city: "delhi", commissionPct: 13 },
        ],
      },
      {
        supplier: "Supplier B",
        hotels: [
          { hotelId: "b1", name: " holtin ", price: 5340, city: "delhi", commissionPct: 20 },
        ],
      },
    ]);

    expect(offers).toEqual([
      { name: "Holtin", price: 5340, supplier: "Supplier B", commissionPct: 20 },
      { name: "Radison", price: 5900, supplier: "Supplier A", commissionPct: 13 },
    ]);
  });
});
