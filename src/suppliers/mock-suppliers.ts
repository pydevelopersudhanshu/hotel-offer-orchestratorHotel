import type { SupplierHotel } from "../types/hotel.js";

const supplierAHotels: SupplierHotel[] = [
  { hotelId: "a1", name: "Holtin", price: 6000, city: "delhi", commissionPct: 10 },
  { hotelId: "a2", name: "Radison", price: 5900, city: "delhi", commissionPct: 13 },
  { hotelId: "a3", name: "The Grand", price: 7200, city: "delhi", commissionPct: 15 },
];

const supplierBHotels: SupplierHotel[] = [
  { hotelId: "b1", name: "Holtin", price: 5340, city: "delhi", commissionPct: 20 },
  { hotelId: "b2", name: "Radison", price: 6100, city: "delhi", commissionPct: 12 },
  { hotelId: "b3", name: "Taj Palace", price: 6800, city: "delhi", commissionPct: 18 },
];

export function getSupplierHotels(
  supplier: "Supplier A" | "Supplier B",
  city: string,
): SupplierHotel[] {
  const hotels = supplier === "Supplier A" ? supplierAHotels : supplierBHotels;
  return hotels.filter((hotel) => hotel.city === city.toLowerCase());
}
