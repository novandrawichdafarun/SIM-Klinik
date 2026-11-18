"use server";

import { hasPermission, requireUser } from "@/libs/authz";
import {
  getDashboardAdminService,
  getDashboardPerawatService,
  getDashboardPimpinanService,
  hitungSelesaiDokterService,
} from "@/services/dashboard.service";
import {
  daftarBulanTerakhir,
  getKaryawanByUserService,
  getPerolehanJasaService,
  type KaryawanJasa,
} from "@/services/jasa-pelayanan.service";
import {
  buatPeriode,
  getKinerjaDokterService,
  getRatingDokterService,
} from "@/services/kinerja.service";
import { getAntreanDiagnosaService } from "@/services/rekap-pasien.service";
import { ActionResponse } from "@/types/action";
import type { DashboardData } from "@/types/dashboard";
import { handleActionError } from "@/utils/error";
import { hariIni } from "@/utils/date";

/** Angka pribadi dokter/perawat, memakai service yang sama dengan Kinerja Saya & Jasa Pelayanan */
async function ringkasanPribadi(karyawan: KaryawanJasa) {
  const [kinerja, rating, jasa] = await Promise.all([
    getKinerjaDokterService(karyawan.idKaryawan, buatPeriode(1)), // bulan ini
    getRatingDokterService(karyawan.idKaryawan, buatPeriode(6)), // sama dengan default Kinerja Saya
    getPerolehanJasaService(karyawan, daftarBulanTerakhir()[0]), // bulan ini, sama dengan Jasa Pelayanan
  ]);
  return {
    pasienBulanIni: kinerja.success ? (kinerja.data?.pasienDitangani ?? 0) : 0,
    rating: rating.success ? (rating.data?.rataRata ?? null) : null,
    jumlahUlasan: rating.success ? (rating.data?.jumlahUlasan ?? 0) : 0,
    ulasanTerbaru: rating.success ? (rating.data?.ulasanTerbaru ?? []) : [],
    jasaBelumDiklaim: jasa.success ? (jasa.data?.ringkasan.belumDiklaim ?? 0) : 0,
    jumlahJasaBelumDiklaim: jasa.success ? (jasa.data?.ringkasan.jumlahBelumDiklaim ?? 0) : 0,
  };
}

/**
 * Data Dashboard Utama sesuai peran pengguna yang login:
 *  - Super Admin / Pimpinan Klinik → kondisi klinik
 *  - jabatan dokter  → antrean diagnosa & kinerja pribadi
 *  - jabatan perawat → antrean pemeriksaan & kinerja pribadi
 *  - lainnya (admin) → pendaftaran & invoice hari ini
 */
export async function getDashboardAction(): Promise<ActionResponse<DashboardData>> {
  try {
    const user = await requireUser();
    const tanggal = hariIni();
    const kar = await getKaryawanByUserService(user.idUser);
    const karyawan = kar.success && kar.data ? kar.data : null;
    const nama = karyawan?.namaLengkap ?? user.namaLengkap ?? user.email;

    if (user.isSuperAdmin) {
      const res = await getDashboardPimpinanService(tanggal);
      if (!res.success || !res.data)
        return { success: false, error: res.success ? "Data tidak tersedia." : res.error };
      return { success: true, data: { peran: "pimpinan", nama, tanggal, ...res.data } };
    }

    if (karyawan?.jabatan === "dokter") {
      const [antrean, selesaiHariIni, pribadi] = await Promise.all([
        getAntreanDiagnosaService(karyawan.idKaryawan, ""),
        hitungSelesaiDokterService(karyawan.idKaryawan, tanggal),
        ringkasanPribadi(karyawan),
      ]);
      if (!antrean.success) return antrean;
      const list = antrean.data ?? [];
      return {
        success: true,
        data: {
          peran: "dokter",
          nama,
          tanggal,
          antrean: list.slice(0, 6).map((k) => ({
            idKunjungan: k.idKunjungan,
            namaPasien: k.namaPasien,
            NoRM: k.NoRM,
            namaPoli: k.namaPoli,
            tanggal: k.tanggal,
            jam: k.jam,
            sudahDiperiksa: k.sudahDiperiksa,
          })),
          siapDiagnosa: list.filter((k) => k.sudahDiperiksa).length,
          belumDiperiksa: list.filter((k) => !k.sudahDiperiksa).length,
          selesaiHariIni,
          ...pribadi,
          ulasanTerbaru: pribadi.ulasanTerbaru.slice(0, 3),
        },
      };
    }

    if (karyawan?.jabatan === "perawat") {
      const [res, pribadi] = await Promise.all([
        getDashboardPerawatService(karyawan.idKaryawan, tanggal),
        ringkasanPribadi(karyawan),
      ]);
      if (!res.success || !res.data)
        return { success: false, error: res.success ? "Data tidak tersedia." : res.error };
      const { ulasanTerbaru: _abaikan, ...angkaPribadi } = pribadi;
      void _abaikan;
      return {
        success: true,
        data: {
          peran: "perawat",
          nama,
          tanggal,
          ...res.data,
          antrean: res.data.antrean.slice(0, 6),
          ...angkaPribadi,
        },
      };
    }

    const [res, bisaDaftarKunjungan, bisaInvoice] = await Promise.all([
      getDashboardAdminService(tanggal),
      hasPermission(user, "input_pasien", "tambah"),
      hasPermission(user, "invoice_digital", "lihat"),
    ]);
    if (!res.success || !res.data)
      return { success: false, error: res.success ? "Data tidak tersedia." : res.error };
    return {
      success: true,
      data: { peran: "admin", nama, tanggal, ...res.data, bisaDaftarKunjungan, bisaInvoice },
    };
  } catch (error) {
    return handleActionError(error, "Gagal memuat dashboard.");
  }
}
