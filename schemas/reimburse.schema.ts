import z from "zod";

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

export type ReimburseListFilterInput = z.infer<typeof reimburseListFilterSchema>;
export type ReimburseIdInput = z.infer<typeof reimburseIdSchema>;
export type TolakReimburseInput = z.infer<typeof tolakReimburseSchema>;
