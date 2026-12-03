import type { HotelOffer, SupplierOffers } from "../types/hotel.js";

export function selectBestOffers(supplierResults: SupplierOffers[]): HotelOffer[] {
  const bestByName = new Map<string, HotelOffer>();

  for (const result of supplierResults) {
    for (const hotel of result.hotels) {
      const key = hotel.name.trim().toLowerCase();
      const current = bestByName.get(key);
      if (!current || hotel.price < current.price) {
        bestByName.set(key, {
          name: current?.name ?? hotel.name.trim(),
          price: hotel.price,
          supplier: result.supplier,
          commissionPct: hotel.commissionPct,
        });
      }
    }
  }

  return [...bestByName.values()].sort((left, right) =>
    left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
  );
}
