import z from "zod";
import { hariIni } from "@/utils/date";

const idReimburse = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : ""),
  z
    .string()
    .regex(/^[1-9]\d{0,19}$/, "Pengajuan reimburse tidak valid")
    .refine(
      (value) =>
        value.length < 20 ||
        (value.length === 20 && value <= "18446744073709551615"),
      "Pengajuan reimburse tidak valid",
    ),
);

export const reimburseListFilterSchema = z.object({
  q: z.string().trim().max(100, "Pencarian maksimal 100 karakter").default(""),
  status: z
    .enum(["semua", "diajukan", "disetujui", "ditolak"])
    .default("semua"),
});

export const reimburseIdSchema = z.object({ idReimburse });

export const tolakReimburseSchema = z.object({
  idReimburse,
  alasanTolak: z
    .string()
    .trim()
    .min(1, "Alasan penolakan wajib diisi")
    .max(255, "Alasan penolakan maksimal 255 karakter"),
});

export const KATEGORI_REIMBURSE = [
  "Transportasi",
  "Perlengkapan",
  "Pelatihan/Seminar",
  "Konsumsi",
  "Lainnya",
] as const;

const tanggalPengajuan = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal pengajuan tidak valid")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Tanggal pengajuan tidak valid")
  .refine((value) => value <= hariIni(), "Tanggal pengajuan tidak boleh di masa depan");

const nominalPengajuan = z.preprocess(
  (value) => {
    if (typeof value === "number") return value;
    if (typeof value !== "string") return Number.NaN;
    const normalized = value.trim();
    if (!/^\d{1,13}(?:\.\d{1,2})?$/.test(normalized)) return Number.NaN;
    return Number(normalized);
  },
  z
    .number({ error: "Nominal tidak valid" })
    .finite("Nominal tidak valid")
    .positive("Nominal harus lebih dari 0")
    .max(9999999999999.99, "Nominal melebihi batas maksimum")
    .refine(
      (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-8,
      "Nominal maksimal 2 angka di belakang koma",
    ),
);

const tautanBukti = z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : ""),
  z.union([
    z.literal(""),
    z
      .string()
      .max(255, "Tautan bukti maksimal 255 karakter")
      .url("Tautan bukti harus berupa URL yang valid")
      .refine((value) => {
        const protocol = new URL(value).protocol;
        return protocol === "http:" || protocol === "https:";
      }, "Tautan bukti harus menggunakan http atau https"),
  ]),
);

export const reimbursePengajuanSchema = z.object({
  tglPengajuan: tanggalPengajuan,
  kategori: z.enum(KATEGORI_REIMBURSE, { error: "Pilih kategori reimburse yang valid" }),
  nominal: nominalPengajuan,
  keterangan: z
    .string()
    .trim()
    .min(1, "Keterangan wajib diisi")
    .max(500, "Keterangan maksimal 500 karakter"),
  buktiPath: tautanBukti,
});

export const updateReimbursePengajuanSchema = reimburseIdSchema.extend(
  reimbursePengajuanSchema.shape,
);

export type ReimburseListFilterInput = z.infer<typeof reimburseListFilterSchema>;
export type ReimburseIdInput = z.infer<typeof reimburseIdSchema>;
export type TolakReimburseInput = z.infer<typeof tolakReimburseSchema>;
export type ReimbursePengajuanInput = z.infer<typeof reimbursePengajuanSchema>;
export type UpdateReimbursePengajuanInput = z.infer<typeof updateReimbursePengajuanSchema>;
