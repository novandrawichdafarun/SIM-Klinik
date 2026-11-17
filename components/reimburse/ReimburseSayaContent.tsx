import { getReimburseSayaAction } from "@/actions/reimburse-pengajuan";
import { hasPermission, requirePermissionPage } from "@/libs/authz";
import { redirect } from "next/navigation";
import type { StatusReimburseFilter } from "@/types/reimburse";
import { hariIni } from "@/utils/date";
import ReimburseSayaView from "./ReimburseSayaView";

export default async function ReimburseSayaContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermissionPage("reimburse", "lihat");
  if (user.isSuperAdmin) redirect("/errors/403");

  const [canCreate, canEdit, canDelete, params] = await Promise.all([
    hasPermission(user, "reimburse", "tambah"),
    hasPermission(user, "reimburse", "ubah"),
    hasPermission(user, "reimburse", "hapus"),
    searchParams,
  ]);
  const status: StatusReimburseFilter =
    params.status === "diajukan" ||
    params.status === "disetujui" ||
    params.status === "ditolak"
      ? params.status
      : "semua";
  const result = await getReimburseSayaAction({ status });

  return (
    <ReimburseSayaView
      items={result.success && result.data ? result.data.items : []}
      status={status}
      failed={!result.success}
      canCreate={canCreate}
      canEdit={canEdit}
      canDelete={canDelete}
      today={hariIni()}
    />
  );
}
