import { getKeuanganListAction } from "@/actions/keuangan";
import KeuanganView from "./KeuaganView";
import ErrorBox from "../ui/ErrorBox";

export default async function KeuanganData({
  searchParams,
}: {
  searchParams: PageProps<"/keuangan">["searchParams"];
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const jenisTransaksi =
    sp.jenisTransaksi === "Pemasukan" || sp.jenisTransaksi === "Pengeluaran"
      ? sp.jenisTransaksi
      : "Semua";
  const r = await getKeuanganListAction({ q, jenisTransaksi });

  return r.success ? (
    <KeuanganView items={r.data ?? []} q={q} jenisTransaksi={jenisTransaksi} />
  ) : (
    <ErrorBox message={r.error} />
  );
}
