"use server";

import { requirePermission } from "@/libs/authz";
import { getKaryawanByUserService } from "@/services/jasa-pelayanan.service";
import {
  batalkanReimburseService,
  buatReimburseService,
  getReimburseSayaService,
  ubahReimburseService,
} from "@/services/reimburse-pengajuan.service";
import {
  reimburseIdSchema,
  reimburseListFilterSchema,
  reimbursePengajuanSchema,
  updateReimbursePengajuanSchema,
} from "@/schemas/reimburse.schema";
import type { ActionResponse } from "@/types/action";
import type {
  ReimburseSayaData,
  StatusReimburseFilter,
} from "@/types/reimburse";
import { handleActionError } from "@/utils/error";

async function requirePengajuPermission(aksi: "lihat" | "tambah" | "ubah" | "hapus") {
  const user = await requirePermission("reimburse", aksi);
  if (user.isSuperAdmin) {
    throw new Error("Super Admin menggunakan halaman Verifikasi Reimburse.");
  }
  return user;
}

async function getIdKaryawan(
  idUser: string,
): Promise<{ idKaryawan: number } | { error: string }> {
  const result = await getKaryawanByUserService(idUser);
  if (!result.success || !result.data) {
    return {
      error: result.success
        ? "Akun Anda belum terhubung ke data karyawan."
        : result.error,
    };
  }
  return { idKaryawan: result.data.idKaryawan };
}

export async function getReimburseSayaAction(
  input: unknown = {},
): Promise<ActionResponse<ReimburseSayaData>> {
  try {
    const user = await requirePengajuPermission("lihat");
    const parsed = reimburseListFilterSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Filter tidak valid." };
    }

    const employee = await getIdKaryawan(user.idUser);
    if ("error" in employee) return { success: false, error: employee.error };
    const status: StatusReimburseFilter = parsed.data.status;
    const result = await getReimburseSayaService(employee.idKaryawan, status);
    if (!result.success) return { success: false, error: result.error };
    return { success: true, data: { items: result.data ?? [], status } };
  } catch (error) {
    return handleActionError(error, "Gagal mengambil daftar pengajuan reimburse.");
  }
}

export async function buatReimburseAction(
  input: unknown,
): Promise<ActionResponse<{ idReimburse: string }>> {
  try {
    const user = await requirePengajuPermission("tambah");
    const parsed = reimbursePengajuanSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Data pengajuan tidak valid.",
      };
    }
    const employee = await getIdKaryawan(user.idUser);
    if ("error" in employee) return { success: false, error: employee.error };
    return await buatReimburseService(employee.idKaryawan, parsed.data);
  } catch (error) {
    return handleActionError(error, "Gagal mengajukan reimburse.");
  }
}

export async function ubahReimburseAction(
  input: unknown,
): Promise<ActionResponse> {
  try {
    const user = await requirePengajuPermission("ubah");
    const parsed = updateReimbursePengajuanSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Data pengajuan tidak valid.",
      };
    }
    const employee = await getIdKaryawan(user.idUser);
    if ("error" in employee) return { success: false, error: employee.error };
    return await ubahReimburseService(employee.idKaryawan, parsed.data);
  } catch (error) {
    return handleActionError(error, "Gagal memperbarui pengajuan reimburse.");
  }
}

export async function batalkanReimburseAction(
  input: { idReimburse: string },
): Promise<ActionResponse> {
  try {
    const user = await requirePengajuPermission("hapus");
    const parsed = reimburseIdSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Pengajuan tidak valid.",
      };
    }
    const employee = await getIdKaryawan(user.idUser);
    if ("error" in employee) return { success: false, error: employee.error };
    return await batalkanReimburseService(employee.idKaryawan, parsed.data.idReimburse);
  } catch (error) {
    return handleActionError(error, "Gagal membatalkan pengajuan reimburse.");
  }
}
