import { z } from "zod";

export const keuanganSchema = z.object({
  jenisTransaksi: z.string().trim().min(1, "Jenis transaksi wajib diisi."),
  kategori: z.string().trim().min(1, "Kategori wajib diisi."),
  nominal: z.coerce.number().positive("Nominal harus lebih dari 0."),
  tglTransaksi: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal harus berformat YYYY-MM-DD."),
  asuransi: z.string().trim(),
  deskripsi: z.string().trim().default(""),
});

export const tambahKeuanganSchema = keuanganSchema;

export const ubahKeuanganSchema = keuanganSchema.extend({
  idTransaksi: z.coerce.number().int().positive("ID transaksi tidak valid."),
});

export type TambahKeuanganInput = z.infer<typeof tambahKeuanganSchema>;
export type UbahKeuanganInput = z.infer<typeof ubahKeuanganSchema>;
