import { RowDataPacket } from "mysql2";
import { getMySQLPool } from "@/database/mysql-client";
import { ActionResponse } from "@/types/action";
import type {
  AntreanDashboard,
  BarDashboard,
  KunjunganAdmin,
  RingkasanKunjungan,
} from "@/types/dashboard";
import { handleServiceError } from "@/utils/error";

/**
 * Query dashboard. Aturan yang sama dengan halaman lain dipakai di sini supaya angkanya sinkron:
 *  - pemasukan  = keuangan.jenisTransaksi diawali "Pendapatan" / "Pemasukan" (halaman Keuangan)
 *  - pengeluaran = keuangan.jenisTransaksi diawali "Pengeluaran"
 *  - kunjungan dihitung tanpa status "batal" (Kunjungan Hari Ini)
 */

const PEMASUKAN_SQL = "(jenisTransaksi LIKE 'Pendapatan%' OR jenisTransaksi LIKE 'Pemasukan%')";
const PENGELUARAN_SQL = "jenisTransaksi LIKE 'Pengeluaran%'";

/** Awal bulan ini & awal bulan depan (YYYY-MM-DD) */
function rentangBulanIni(now = new Date()): [string, string] {
  const f = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
  return [f(now), f(new Date(now.getFullYear(), now.getMonth() + 1, 1))];
}

const angka = (v: unknown) => Number(v ?? 0) || 0;

/** Jumlah kunjungan pada satu tanggal (opsional: hanya milik dokter/perawat tertentu) */
export async function ringkasanKunjunganService(tanggal: string): Promise<RingkasanKunjungan> {
  const [rows] = await getMySQLPool().execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS total,
            SUM(status = 'menunggu') AS menunggu,
            SUM(status = 'selesai') AS selesai
       FROM kunjungan
      WHERE tglKunjungan = ? AND status <> 'batal'`,
    [tanggal],
  );
  return {
    total: angka(rows[0]?.total),
    menunggu: angka(rows[0]?.menunggu),
    selesai: angka(rows[0]?.selesai),
  };
}

/** Kunjungan selesai yang belum dibuatkan invoice & invoice yang belum dikirim (Invoice Digital) */
async function ringkasanInvoice() {
  const [rows] = await getMySQLPool().query<RowDataPacket[]>(
    `SELECT
       (SELECT COUNT(*) FROM kunjungan kj
         WHERE kj.status = 'selesai'
           AND NOT EXISTS (SELECT 1 FROM invoice i WHERE i.idKunjungan = kj.idKunjungan)) AS belumDibuat,
       (SELECT COUNT(*) FROM invoice WHERE statusKirim = FALSE) AS belumDikirim`,
  );
  return { belumDibuat: angka(rows[0]?.belumDibuat), belumDikirim: angka(rows[0]?.belumDikirim) };
}

// ============================================================
// Pimpinan Klinik
// ============================================================

export const getDashboardPimpinanService = async (
  tanggal: string,
): Promise<
  ActionResponse<{
    kunjunganHariIni: RingkasanKunjungan;
    pemasukanBulanIni: number;
    pengeluaranBulanIni: number;
    ratingKlinik: number | null;
    jumlahRating: number;
    perluTindakan: {
      klaimJasa: number;
      reimburse: number;
      invoiceBelumDibuat: number;
      invoiceBelumDikirim: number;
    };
    kunjunganPerPoli: BarDashboard[];
    layananTeratas: BarDashboard[];
  }>
> => {
  try {
    const pool = getMySQLPool();
    const [mulai, selesai] = rentangBulanIni();
    const [kunjungan, invoice, [keu], [rating], [antre], [poli], [layanan]] = await Promise.all([
      ringkasanKunjunganService(tanggal),
      ringkasanInvoice(),
      pool.query<RowDataPacket[]>(
        `SELECT COALESCE(SUM(CASE WHEN ${PEMASUKAN_SQL} THEN nominal END), 0) AS pemasukan,
                COALESCE(SUM(CASE WHEN ${PENGELUARAN_SQL} THEN nominal END), 0) AS pengeluaran
           FROM keuangan
          WHERE tglTransaksi >= ? AND tglTransaksi < ?`,
        [mulai, selesai],
      ),
      pool.query<RowDataPacket[]>(
        `SELECT AVG(nilaiKlinik) AS rata, COUNT(*) AS jumlah
           FROM rating_kunjungan
          WHERE created_at >= NOW() - INTERVAL 30 DAY`,
      ),
      pool.query<RowDataPacket[]>(
        `SELECT (SELECT COUNT(*) FROM klaim_jasa WHERE status = 'diajukan') AS klaim,
                (SELECT COUNT(*) FROM reimburse WHERE status = 'diajukan') AS reimburse`,
      ),
      pool.query<RowDataPacket[]>(
        `SELECT po.namaPoli AS label, COUNT(kj.idKunjungan) AS nilai
           FROM poli po
           LEFT JOIN kunjungan kj
             ON kj.idPoli = po.idPoli AND kj.status <> 'batal'
            AND kj.tglKunjungan >= ? AND kj.tglKunjungan < ?
          GROUP BY po.idPoli, po.namaPoli
          ORDER BY nilai DESC, po.namaPoli`,
        [mulai, selesai],
      ),
      pool.query<RowDataPacket[]>(
        `SELECT l.namaLayanan AS label, COUNT(*) AS nilai
           FROM kunjungan_layanan kl
           JOIN kunjungan kj ON kj.idKunjungan = kl.idKunjungan
           JOIN layanan l ON l.idLayanan = kl.idLayanan
          WHERE kj.status = 'selesai' AND kj.tglKunjungan >= ? AND kj.tglKunjungan < ?
          GROUP BY l.idLayanan, l.namaLayanan
          ORDER BY nilai DESC, l.namaLayanan
          LIMIT 5`,
        [mulai, selesai],
      ),
    ]);

    const jumlahRating = angka(rating[0]?.jumlah);
    return {
      success: true,
      data: {
        kunjunganHariIni: kunjungan,
        pemasukanBulanIni: angka(keu[0]?.pemasukan),
        pengeluaranBulanIni: angka(keu[0]?.pengeluaran),
        ratingKlinik: jumlahRating > 0 ? Number(rating[0].rata) : null,
        jumlahRating,
        perluTindakan: {
          klaimJasa: angka(antre[0]?.klaim),
          reimburse: angka(antre[0]?.reimburse),
          invoiceBelumDibuat: invoice.belumDibuat,
          invoiceBelumDikirim: invoice.belumDikirim,
        },
        kunjunganPerPoli: poli.map((r) => ({ label: r.label, nilai: angka(r.nilai) })),
        layananTeratas: layanan.map((r) => ({ label: r.label, nilai: angka(r.nilai) })),
      },
    };
  } catch (err) {
    return handleServiceError(err, "Terjadi kesalahan saat mengambil data dashboard.");
  }
};

// ============================================================
// Dokter & perawat
// ============================================================

/** Jumlah pasien selesai didiagnosa dokter pada satu tanggal */
export const hitungSelesaiDokterService = async (
  idDokter: number,
  tanggal: string,
): Promise<number> => {
  const [rows] = await getMySQLPool().execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS jumlah
       FROM rekam_medis rm JOIN kunjungan kj ON kj.idKunjungan = rm.idKunjungan
      WHERE rm.idDokter = ? AND rm.diagnosa IS NOT NULL AND kj.tglKunjungan = ?`,
    [idDokter, tanggal],
  );
  return angka(rows[0]?.jumlah);
};

/** Antrean & ringkasan perawat: kunjungan yang ditugaskan kepadanya */
export const getDashboardPerawatService = async (
  idPerawat: number,
  tanggal: string,
): Promise<
  ActionResponse<{
    antrean: AntreanDashboard[];
    ditugaskanHariIni: number;
    belumDiperiksa: number;
    diperiksaHariIni: number;
  }>
> => {
  try {
    const pool = getMySQLPool();
    const [[antrean], [hitung]] = await Promise.all([
      // Belum diperiksa (semua tanggal s.d. hari ini), terlama dahulu
      pool.execute<RowDataPacket[]>(
        `SELECT kj.idKunjungan, p.namaLengkap AS namaPasien, p.NoRM, po.namaPoli,
                DATE_FORMAT(kj.tglKunjungan, '%Y-%m-%d') AS tanggal,
                DATE_FORMAT(kj.jamKunjungan, '%H:%i') AS jam
           FROM kunjungan kj
           JOIN pasien p ON p.idPasien = kj.idPasien
           JOIN poli po ON po.idPoli = kj.idPoli
          WHERE kj.idPerawat = ? AND kj.status = 'menunggu' AND kj.tglKunjungan <= ?
            AND NOT EXISTS (SELECT 1 FROM rekam_medis rm WHERE rm.idKunjungan = kj.idKunjungan)
          ORDER BY kj.tglKunjungan, kj.jamKunjungan
          LIMIT 50`,
        [idPerawat, tanggal],
      ),
      pool.execute<RowDataPacket[]>(
        `SELECT
           (SELECT COUNT(*) FROM kunjungan
             WHERE idPerawat = ? AND tglKunjungan = ? AND status <> 'batal') AS ditugaskan,
           (SELECT COUNT(*) FROM rekam_medis rm JOIN kunjungan kj ON kj.idKunjungan = rm.idKunjungan
             WHERE rm.idPerawat = ? AND kj.tglKunjungan = ?) AS diperiksa`,
        [idPerawat, tanggal, idPerawat, tanggal],
      ),
    ]);
    return {
      success: true,
      data: {
        antrean: antrean.map((r) => ({
          idKunjungan: r.idKunjungan,
          namaPasien: r.namaPasien,
          NoRM: r.NoRM,
          namaPoli: r.namaPoli,
          tanggal: r.tanggal,
          jam: r.jam,
          sudahDiperiksa: false,
        })),
        ditugaskanHariIni: angka(hitung[0]?.ditugaskan),
        belumDiperiksa: antrean.length,
        diperiksaHariIni: angka(hitung[0]?.diperiksa),
      },
    };
  } catch (err) {
    return handleServiceError(err, "Terjadi kesalahan saat mengambil antrean pemeriksaan.");
  }
};

// ============================================================
// Admin (pendaftaran & kasir)
// ============================================================

export const getDashboardAdminService = async (
  tanggal: string,
): Promise<
  ActionResponse<{
    kunjunganHariIni: RingkasanKunjungan;
    daftarKunjungan: KunjunganAdmin[];
    invoiceBelumDibuat: number;
    invoiceBelumDikirim: number;
    pasienBaruMingguIni: number;
  }>
> => {
  try {
    const pool = getMySQLPool();
    const [kunjungan, invoice, [daftar], [pasien]] = await Promise.all([
      ringkasanKunjunganService(tanggal),
      ringkasanInvoice(),
      pool.execute<RowDataPacket[]>(
        `SELECT kj.idKunjungan, DATE_FORMAT(kj.jamKunjungan, '%H:%i') AS jam, kj.status,
                p.namaLengkap AS namaPasien, po.namaPoli, d.namaLengkap AS namaDokter
           FROM kunjungan kj
           JOIN pasien p ON p.idPasien = kj.idPasien
           JOIN poli po ON po.idPoli = kj.idPoli
           LEFT JOIN karyawan d ON d.idKaryawan = kj.idDokter
          WHERE kj.tglKunjungan = ? AND kj.status <> 'batal'
          ORDER BY kj.jamKunjungan, kj.idKunjungan
          LIMIT 8`,
        [tanggal],
      ),
      pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS jumlah FROM pasien WHERE created_at >= NOW() - INTERVAL 7 DAY",
      ),
    ]);
    return {
      success: true,
      data: {
        kunjunganHariIni: kunjungan,
        daftarKunjungan: daftar.map((r) => ({
          idKunjungan: r.idKunjungan,
          jam: r.jam,
          namaPasien: r.namaPasien,
          namaPoli: r.namaPoli,
          namaDokter: r.namaDokter ?? null,
          status: r.status,
        })),
        invoiceBelumDibuat: invoice.belumDibuat,
        invoiceBelumDikirim: invoice.belumDikirim,
        pasienBaruMingguIni: angka(pasien[0]?.jumlah),
      },
    };
  } catch (err) {
    return handleServiceError(err, "Terjadi kesalahan saat mengambil data dashboard.");
  }
};
