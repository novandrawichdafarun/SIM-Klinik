import { requirePermissionPage } from "@/libs/authz";
import { getPoliListService } from "@/services/karyawan.service";
import ErrorBox from "../ui/ErrorBox";
import KeuanganForm from "./KeuanganForm";

export default async function TambahKeuanganForm() {
  await requirePermissionPage("arus_kas", "tambah");
  const result = await getPoliListService();

  return result.success ? (
    <KeuanganForm />
  ) : (
    <ErrorBox message={result.error} />
  );
}
