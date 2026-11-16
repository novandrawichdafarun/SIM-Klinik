import { getReimburseListAction } from "@/actions/reimburse";
import { requireSuperAdminPage } from "@/libs/authz";
import type { StatusReimburseFilter } from "@/types/reimburse";
import ReimburseListView from "./ReimburseListView";

export default async function ReimburseListContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSuperAdminPage();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const status: StatusReimburseFilter =
    params.status === "diajukan" ||
    params.status === "disetujui" ||
    params.status === "ditolak"
      ? params.status
      : "semua";
  const result = await getReimburseListAction({ q, status });

  return (
    <ReimburseListView
      items={result.success && result.data ? result.data.items : []}
      q={q}
      status={status}
      failed={!result.success}
    />
  );
}
