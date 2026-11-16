export type StatusReimburse = "diajukan" | "disetujui" | "ditolak";

export type StatusReimburseFilter = "semua" | StatusReimburse;

export interface ReimburseListFilter {
  q: string;
  status: StatusReimburseFilter;
}

export interface ReimburseItem {
  idReimburse: string;
  idKaryawan: number;
  namaPemohon: string;
  jabatan: string;
  namaPoli: string;
  tglPengajuan: string;
  kategori: string;
  nominal: number;
  status: StatusReimburse;
  keterangan: string | null;
  buktiPath: string | null;
  alasanTolak: string | null;
  diverifikasiOleh: string | null;
  tglVerifikasi: string | null;
}

export interface ReimburseListData {
  items: ReimburseItem[];
  filter: ReimburseListFilter;
}

export interface ReimburseDetail extends ReimburseItem {
  keterangan: string | null;
  buktiPath: string | null;
  alasanTolak: string | null;
  diverifikasiOleh: string | null;
  tglVerifikasi: string | null;
  idKeuangan: string | null;
  isPengajuanSendiri: boolean;
}

export interface ReimburseSayaItem {
  idReimburse: string;
  tglPengajuan: string;
  kategori: string;
  nominal: number;
  keterangan: string | null;
  buktiPath: string | null;
  status: StatusReimburse;
  alasanTolak: string | null;
  diverifikasiOleh: string | null;
  tglVerifikasi: string | null;
}

export interface ReimburseSayaData {
  items: ReimburseSayaItem[];
  status: StatusReimburseFilter;
}
