import { proxyActivities } from "@temporalio/workflow";
import type * as activities from "../activities/hotel-activities.js";
import { selectBestOffers } from "../services/offer-aggregator.js";
import type { HotelOffer } from "../types/hotel.js";

const { fetchSupplierOffers, persistOffers } = proxyActivities<
  typeof activities
>({
  startToCloseTimeout: "30 seconds",
  retry: {
    maximumAttempts: 3,
    initialInterval: "1 second",
    backoffCoefficient: 2,
  },
});

export async function hotelOfferWorkflow(city: string): Promise<HotelOffer[]> {
  const [supplierA, supplierB] = await Promise.all([
    fetchSupplierOffers("Supplier A", city),
    fetchSupplierOffers("Supplier B", city),
  ]);
  const offers = selectBestOffers([supplierA, supplierB]);
  await persistOffers(city, offers);
  return offers;
}
