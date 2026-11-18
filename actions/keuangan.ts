"use server";
import { redirect } from "next/navigation";
import { requirePermission } from "@/libs/authz";
import { setFlash } from "@/libs/flash";
import { keuanganSchema } from "@/schemas/keuangan.schema";
import {
  createKeuanganService,
  deleteKeuanganService,
  getKeuanganListService,
  updateKeuanganService,
} from "@/services/keuangan.service";
import { ActionResponse } from "@/types/action";
import { Keuangan } from "@/types/keuangan";
import { handleActionError } from "@/utils/error";
import { validateFormData } from "@/utils/validation";

export async function getKeuanganListAction(p: {
  q?: string;
  jenisTransaksi?: "Semua" | "Pemasukan" | "Pengeluaran";
}): Promise<ActionResponse<Keuangan[]>> {
  try {
    await requirePermission("arus_kas", "lihat");
    return getKeuanganListService(p.q ?? "", p.jenisTransaksi ?? "Semua");
  } catch (e) {
    return handleActionError(e, "Gagal mengambil data keuangan.");
  }
}

export async function saveKeuanganAction(
  id: number | null,
  _prev: ActionResponse | null,
  fd: FormData,
): Promise<ActionResponse> {
  try {
    await requirePermission("arus_kas", id ? "ubah" : "tambah");
    const { data, error } = validateFormData(fd, keuanganSchema);
    if (error || !data)
      return { success: false, error: error || "Validasi gagal." };

    const r =
      id === null
        ? await createKeuanganService(data)
        : await updateKeuanganService(id, data);
    if (!r.success) return r;
  } catch (e) {
    return handleActionError(e, "Gagal menyimpan data keuangan.");
  }
  await setFlash(
    id === null
      ? "Data keuangan berhasil ditambahkan."
      : "Data keuangan berhasil diperbarui.",
  );
  redirect("/keuangan");
}

export async function deleteKeuanganAction(
  idTransaksi: number,
): Promise<ActionResponse> {
  try {
    await requirePermission("arus_kas", "hapus");
    return await deleteKeuanganService(idTransaksi);
  } catch (error) {
    return handleActionError(error, "Gagal menghapus data keuangan.");
  }
}
