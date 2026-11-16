"use server";

import { requireSuperAdmin } from "@/libs/authz";
import {
  reimburseIdSchema,
  reimburseListFilterSchema,
  tolakReimburseSchema,
} from "@/schemas/reimburse.schema";
import {
  getReimburseDetailService,
  getReimburseListService,
  setujuiReimburseService,
  tolakReimburseService,
} from "@/services/reimburse.service";
import type { ActionResponse } from "@/types/action";
import type { ReimburseDetail, ReimburseListData } from "@/types/reimburse";
import { handleActionError } from "@/utils/error";

export async function getReimburseListAction(
  input: { q?: string; status?: string },
): Promise<ActionResponse<ReimburseListData>> {
  try {
    await requireSuperAdmin();
    const parsed = reimburseListFilterSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Filter tidak valid." };
    }

    const result = await getReimburseListService(parsed.data);
    if (!result.success) return { success: false, error: result.error };
    if (!result.data) {
      return { success: false, error: "Daftar pengajuan reimburse tidak tersedia." };
    }
    return { success: true, data: { filter: parsed.data, items: result.data } };
  } catch (error) {
    return handleActionError(error, "Gagal mengambil daftar reimburse.");
  }
}

export async function getReimburseDetailAction(
  input: { idReimburse: string },
): Promise<ActionResponse<ReimburseDetail>> {
  try {
    const user = await requireSuperAdmin();
    const parsed = reimburseIdSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Pengajuan tidak valid." };
    }
    return await getReimburseDetailService(parsed.data.idReimburse, user.idUser);
  } catch (error) {
    return handleActionError(error, "Gagal mengambil detail reimburse.");
  }
}

export async function setujuiReimburseAction(
  input: { idReimburse: string },
): Promise<ActionResponse> {
  try {
    const user = await requireSuperAdmin();
    const parsed = reimburseIdSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Pengajuan tidak valid." };
    }
    return await setujuiReimburseService(parsed.data.idReimburse, user.idUser);
  } catch (error) {
    return handleActionError(error, "Gagal menyetujui pengajuan reimburse.");
  }
}

export async function tolakReimburseAction(
  input: { idReimburse: string; alasanTolak: string },
): Promise<ActionResponse> {
  try {
    const user = await requireSuperAdmin();
    const parsed = tolakReimburseSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Data penolakan tidak valid." };
    }
    return await tolakReimburseService(
      parsed.data.idReimburse,
      user.idUser,
      parsed.data.alasanTolak,
    );
  } catch (error) {
    return handleActionError(error, "Gagal menolak pengajuan reimburse.");
  }
}
