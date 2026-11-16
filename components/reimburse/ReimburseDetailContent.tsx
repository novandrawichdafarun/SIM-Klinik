import { getReimburseDetailAction } from "@/actions/reimburse";
import { requireSuperAdminPage } from "@/libs/authz";
import ReimburseDetailView from "./ReimburseDetailView";

export default async function ReimburseDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSuperAdminPage();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const result = await getReimburseDetailAction({ idReimburse: id });
  const listParams = new URLSearchParams();
  const q = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const status =
    query.status === "diajukan" || query.status === "disetujui" || query.status === "ditolak"
      ? query.status
      : "";
  if (q) listParams.set("q", q);
  if (status) listParams.set("status", status);
  const queryString = listParams.toString();
  const backHref = `/verifikasi-reimburse${queryString ? `?${queryString}` : ""}`;

  return (
    <ReimburseDetailView
      detail={result.success ? result.data ?? null : null}
      notFound={!result.success && result.error === "Pengajuan reimburse tidak ditemukan."}
      backHref={backHref}
    />
  );
}
