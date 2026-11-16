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
import {
  removeReimburseBukti,
  ReimburseBuktiError,
  saveReimburseBukti,
} from "@/utils/reimburse-bukti";
import { handleActionError } from "@/utils/error";

function getFormValues(formData: FormData) {
  return {
    tglPengajuan: formData.get("tglPengajuan"),
    kategori: formData.get("kategori"),
    nominal: formData.get("nominal"),
    keterangan: formData.get("keterangan"),
  };
}

function getUpload(formData: FormData): { file: File | null } | { error: string } {
  const files = formData.getAll("bukti");
  if (files.length > 1) return { error: "REIMBURSE_BUKTI_INVALID" };
  const value = files[0];
  if (value === undefined) return { file: null };
  if (typeof value === "string") {
    return value ? { error: "REIMBURSE_BUKTI_INVALID" } : { file: null };
  }
  if (value.name === "" && value.size === 0) return { file: null };
  return { file: value };
}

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
  formData: FormData,
): Promise<ActionResponse<{ idReimburse: string }>> {
  let savedPath: string | null = null;
  try {
    const user = await requirePengajuPermission("tambah");
    const upload = getUpload(formData);
    if ("error" in upload) return { success: false, error: upload.error };
    const parsed = reimbursePengajuanSchema.safeParse(getFormValues(formData));
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Data pengajuan tidak valid.",
      };
    }
    const employee = await getIdKaryawan(user.idUser);
    if ("error" in employee) return { success: false, error: employee.error };
    if (upload.file) savedPath = (await saveReimburseBukti(upload.file)).path;
    const result = await buatReimburseService(
      employee.idKaryawan,
      parsed.data,
      savedPath,
    );
    if (!result.success && savedPath) await removeReimburseBukti(savedPath);
    return result;
  } catch (error) {
    if (savedPath) await removeReimburseBukti(savedPath);
    if (error instanceof ReimburseBuktiError) {
      return { success: false, error: error.code };
    }
    return handleActionError(error, "Gagal mengajukan reimburse.");
  }
}

export async function ubahReimburseAction(
  formData: FormData,
): Promise<ActionResponse<{ buktiPathLama: string | null }>> {
  let savedPath: string | null = null;
  try {
    const user = await requirePengajuPermission("ubah");
    const upload = getUpload(formData);
    if ("error" in upload) return { success: false, error: upload.error };
    const parsed = updateReimbursePengajuanSchema.safeParse({
      ...getFormValues(formData),
      idReimburse: formData.get("idReimburse"),
      hapusBukti: formData.get("hapusBukti"),
    });
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Data pengajuan tidak valid.",
      };
    }
    const employee = await getIdKaryawan(user.idUser);
    if ("error" in employee) return { success: false, error: employee.error };
    if (upload.file) savedPath = (await saveReimburseBukti(upload.file)).path;
    const buktiPath = savedPath ?? (parsed.data.hapusBukti ? null : undefined);
    const result = await ubahReimburseService(
      employee.idKaryawan,
      parsed.data,
      buktiPath,
    );
    if (!result.success) {
      if (savedPath) await removeReimburseBukti(savedPath);
      return result;
    }
    if (result.data?.buktiPathLama) {
      await removeReimburseBukti(result.data.buktiPathLama);
    }
    return result;
  } catch (error) {
    if (savedPath) await removeReimburseBukti(savedPath);
    if (error instanceof ReimburseBuktiError) {
      return { success: false, error: error.code };
    }
    return handleActionError(error, "Gagal memperbarui pengajuan reimburse.");
  }
}

export async function batalkanReimburseAction(
  input: { idReimburse: string },
): Promise<ActionResponse<{ buktiPath: string | null }>> {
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
    const result = await batalkanReimburseService(
      employee.idKaryawan,
      parsed.data.idReimburse,
    );
    if (result.success && result.data?.buktiPath) {
      await removeReimburseBukti(result.data.buktiPath);
    }
    return result;
  } catch (error) {
    return handleActionError(error, "Gagal membatalkan pengajuan reimburse.");
  }
}
