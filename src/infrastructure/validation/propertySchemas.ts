import { z } from "zod";

export const propertyTypeSchema = z.enum([
  "Rumah Tapak",
  "Townhouse",
  "Vila",
  "Apartemen",
]);

export const certificateTypeSchema = z.enum(["SHM", "HGB"]);

export const archStyleSchema = z.enum(["courtyard", "japandi", "villa", "loft"]);

export const sortOptionSchema = z.enum([
  "price-per-sqm-asc",
  "price-asc",
  "price-desc",
  "land-desc",
]);

export const propertyItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  location: z.string().min(1),
  district: z.string().min(1),
  type: propertyTypeSchema,
  certificate: certificateTypeSchema,
  priceIdr: z.number().int().positive(),
  landAreaSqm: z.number().int().positive(),
  buildingAreaSqm: z.number().int().positive(),
  bedrooms: z.number().int().positive(),
  bathrooms: z.number().int().positive(),
  carport: z.number().int().nonnegative(),
  orientation: z.string().min(1),
  electricityVa: z.number().int().positive(),
  yearBuilt: z.number().int().min(1980),
  archStyle: archStyleSchema,
  features: z.array(z.string().min(1)),
  description: z.string().min(1),
});

export const propertyCatalogSchema = z.object({
  version: z.string().min(1),
  updatedAt: z.string().min(1),
  properties: z.array(propertyItemSchema).min(1),
});

export const kprInputSchema = z.object({
  propertyPriceIdr: z
    .number()
    .int()
    .min(200_000_000, "Harga properti minimal Rp200.000.000.")
    .max(50_000_000_000, "Harga properti maksimal Rp50 Miliar."),
  downPaymentPercent: z
    .number()
    .min(10, "Uang muka minimal 10%.")
    .max(50, "Uang muka maksimal 50%."),
  tenorYears: z
    .number()
    .int()
    .min(5, "Tenor minimal 5 tahun.")
    .max(25, "Tenor maksimal 25 tahun."),
  fixedYears: z.number().int().min(1).max(5),
  fixedRatePercent: z.number().min(2).max(15),
  floatingRatePercent: z.number().min(4).max(20),
  monthlyIncomeIdr: z.number().int().min(5_000_000).max(1_000_000_000),
});

export const visitBookingInputSchema = z.object({
  propertyId: z.string().min(1, "Pilih properti yang ingin dikunjungi."),
  visitorName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(80, "Nama terlalu panjang."),
  phoneNumber: z
    .string()
    .trim()
    .regex(
      /^(?:\+628|08)[0-9\-\s]{8,14}$/,
      "Masukkan nomor HP Indonesia yang valid (awalan 08 atau +628).",
    ),
  dateIso: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal kunjungan yang valid."),
  timeSlotWib: z.string().min(1, "Pilih slot jam kunjungan WIB."),
  notes: z.string().max(240, "Catatan maksimal 240 karakter."),
});

const visitBookingStoredSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  propertyId: z.string().min(1),
  propertyTitle: z.string().min(1),
  visitorName: z.string().min(1),
  phoneNumber: z.string().min(1),
  dateIso: z.string().min(1),
  timeSlotWib: z.string().min(1),
  notes: z.string(),
});

export const workspaceStateSchema = z.object({
  savedIds: z.array(z.string()),
  compareIds: z.array(z.string()).max(3),
  bookings: z.array(visitBookingStoredSchema),
});
