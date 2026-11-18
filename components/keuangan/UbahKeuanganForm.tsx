import { notFound } from "next/navigation";
import { requirePermissionPage } from "@/libs/authz";
import { getKeuanganByIdService } from "@/services/keuangan.service";
import ErrorBox from "../ui/ErrorBox";
import KeuanganForm from "./KeuanganForm";

/** Isi halaman Ubah Keuangan: form yang sama dengan Tambah, terisi data transaksi */
export default async function UbahKeuanganForm({ params }: { params: Promise<{ id: string }> }) {
  await requirePermissionPage("arus_kas", "ubah");
  const { id } = await params;
  const idTransaksi = Number(id);
  if (!Number.isInteger(idTransaksi) || idTransaksi <= 0) notFound();

  const result = await getKeuanganByIdService(idTransaksi);
  return result.success && result.data ? (
    <KeuanganForm initial={result.data} />
  ) : (
    <ErrorBox message={result.success ? "Data keuangan tidak ditemukan." : result.error} />
  );
}
