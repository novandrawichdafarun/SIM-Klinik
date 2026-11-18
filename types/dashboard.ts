/** Baris antrean pasien di dashboard dokter / perawat */
export interface AntreanDashboard {
  idKunjungan: number;
  namaPasien: string;
  NoRM: string;
  namaPoli: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // HH:MM
  /** Tab Pemeriksaan sudah diisi (rekam medis ada) */
  sudahDiperiksa: boolean;
}

export interface BarDashboard {
  label: string;
  nilai: number;
}

export interface RingkasanKunjungan {
  total: number;
  menunggu: number;
  selesai: number;
}

interface DasarDashboard {
  nama: string;
  tanggal: string; // YYYY-MM-DD (hari ini)
}

export interface DashboardPimpinan extends DasarDashboard {
  peran: "pimpinan";
  kunjunganHariIni: RingkasanKunjungan;
  pemasukanBulanIni: number;
  pengeluaranBulanIni: number;
  /** Rata-rata rating klinik 30 hari terakhir; null = belum ada */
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
}

export interface DashboardDokter extends DasarDashboard {
  peran: "dokter";
  antrean: AntreanDashboard[];
  siapDiagnosa: number;
  belumDiperiksa: number;
  selesaiHariIni: number;
  pasienBulanIni: number;
  rating: number | null;
  jumlahUlasan: number;
  ulasanTerbaru: { idRating: number; nilai: number; ulasan: string; tanggal: string }[];
  jasaBelumDiklaim: number;
  jumlahJasaBelumDiklaim: number;
}

export interface DashboardPerawat extends DasarDashboard {
  peran: "perawat";
  antrean: AntreanDashboard[];
  ditugaskanHariIni: number;
  belumDiperiksa: number;
  diperiksaHariIni: number;
  pasienBulanIni: number;
  rating: number | null;
  jumlahUlasan: number;
  jasaBelumDiklaim: number;
  jumlahJasaBelumDiklaim: number;
}

export interface KunjunganAdmin {
  idKunjungan: number;
  jam: string;
  namaPasien: string;
  namaPoli: string;
  namaDokter: string | null;
  status: "menunggu" | "selesai" | "batal";
}

export interface DashboardAdmin extends DasarDashboard {
  peran: "admin";
  kunjunganHariIni: RingkasanKunjungan;
  daftarKunjungan: KunjunganAdmin[];
  invoiceBelumDibuat: number;
  invoiceBelumDikirim: number;
  pasienBaruMingguIni: number;
  bisaDaftarKunjungan: boolean;
  bisaInvoice: boolean;
}

export type DashboardData = DashboardPimpinan | DashboardDokter | DashboardPerawat | DashboardAdmin;
