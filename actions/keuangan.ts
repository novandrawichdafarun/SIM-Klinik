import { requirePermission } from "@/libs/authz";
import { getKeuanganListService } from "@/services/keuangan.service";
import { ActionResponse } from "@/types/action";
import { Keuangan } from "@/types/keuangan";
import { handleActionError } from "@/utils/error";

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
