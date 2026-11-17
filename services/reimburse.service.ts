import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getMySQLPool } from "@/database/mysql-client";
import type {
  ReimburseDetail,
  ReimburseItem,
  ReimburseListFilter,
  StatusReimburse,
} from "@/types/reimburse";
import type { ActionResponse } from "@/types/action";
import { handleServiceError } from "@/utils/error";
import { mysqlTransaction } from "@/utils/mysql";

class ReimburseError extends Error {}

function isStatusReimburse(value: string): value is StatusReimburse {
  return value === "diajukan" || value === "disetujui" || value === "ditolak";
}

export async function getReimburseListService(
  filter: ReimburseListFilter,
): Promise<ActionResponse<ReimburseItem[]>> {
  try {
    const conditions: string[] = [];
    const values: string[] = [];

    if (filter.q) {
      conditions.push("k.namaLengkap LIKE ?");
      values.push(`%${filter.q}%`);
    }
    if (filter.status !== "semua") {
      conditions.push("r.status = ?");
      values.push(filter.status);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await getMySQLPool().execute<RowDataPacket[]>(
      `SELECT r.idReimburse, r.idKaryawan, k.namaLengkap AS namaPemohon,
              k.jenisKaryawan AS jabatan, p.namaPoli, r.tglPengajuan,
              r.kategori, r.nominal, r.status, r.keterangan, r.buktiPath,
              r.alasanTolak, r.tglVerifikasi,
              CASE
                WHEN r.diverifikasiOleh IS NULL THEN NULL
                ELSE COALESCE(verifikator.namaLengkap, verifikatorUser.email)
              END AS diverifikasiOleh
         FROM reimburse r
         JOIN karyawan k ON k.idKaryawan = r.idKaryawan
         JOIN poli p ON p.idPoli = k.idPoli
         LEFT JOIN users verifikatorUser ON verifikatorUser.id_user = r.diverifikasiOleh
         LEFT JOIN karyawan verifikator ON verifikator.id_user = r.diverifikasiOleh
         ${where}
        ORDER BY r.tglPengajuan DESC, r.created_at DESC, r.idReimburse DESC`,
      values,
    );

    const items: ReimburseItem[] = rows.map((row) => {
      const status = String(row.status);
      if (!isStatusReimburse(status)) {
        throw new ReimburseError("Status pengajuan reimburse tidak valid.");
      }
      return {
        idReimburse: String(row.idReimburse),
        idKaryawan: Number(row.idKaryawan),
        namaPemohon: String(row.namaPemohon),
        jabatan: String(row.jabatan),
        namaPoli: String(row.namaPoli),
        tglPengajuan: String(row.tglPengajuan).slice(0, 10),
        kategori: String(row.kategori),
        nominal: Number(row.nominal),
        status,
        keterangan: row.keterangan ?? null,
        buktiPath: row.buktiPath ?? null,
        alasanTolak: row.alasanTolak ?? null,
        diverifikasiOleh: row.diverifikasiOleh ?? null,
        tglVerifikasi: row.tglVerifikasi ?? null,
      };
    });

    return { success: true, data: items };
  } catch (error) {
    if (error instanceof ReimburseError) {
      return { success: false, error: error.message };
    }
    return handleServiceError(error, "Terjadi kesalahan saat mengambil daftar reimburse.");
  }
}

export async function getReimburseDetailService(
  idReimburse: string,
  idUser: string,
): Promise<ActionResponse<ReimburseDetail>> {
  try {
    const [rows] = await getMySQLPool().execute<RowDataPacket[]>(
      `SELECT r.idReimburse, r.idKaryawan, k.namaLengkap AS namaPemohon,
              k.jenisKaryawan AS jabatan, p.namaPoli, r.tglPengajuan,
              r.kategori, r.nominal, r.status, r.keterangan, r.buktiPath,
              r.alasanTolak, r.tglVerifikasi, r.idKeuangan,
              CASE
                WHEN r.diverifikasiOleh IS NULL THEN NULL
                ELSE COALESCE(verifikator.namaLengkap, verifikatorUser.email)
              END AS diverifikasiOleh,
              (pemohonLogin.idKaryawan IS NOT NULL) AS isPengajuanSendiri
         FROM reimburse r
         JOIN karyawan k ON k.idKaryawan = r.idKaryawan
         JOIN poli p ON p.idPoli = k.idPoli
         LEFT JOIN users verifikatorUser ON verifikatorUser.id_user = r.diverifikasiOleh
         LEFT JOIN karyawan verifikator ON verifikator.id_user = r.diverifikasiOleh
         LEFT JOIN karyawan pemohonLogin
           ON pemohonLogin.idKaryawan = r.idKaryawan AND pemohonLogin.id_user = ?
        WHERE r.idReimburse = ?
        LIMIT 1`,
      [idUser, idReimburse],
    );
    const row = rows[0];
    if (!row) return { success: false, error: "Pengajuan reimburse tidak ditemukan." };

    const status = String(row.status);
    if (!isStatusReimburse(status)) {
      return { success: false, error: "Status pengajuan reimburse tidak valid." };
    }

    return {
      success: true,
      data: {
        idReimburse: String(row.idReimburse),
        idKaryawan: Number(row.idKaryawan),
        namaPemohon: String(row.namaPemohon),
        jabatan: String(row.jabatan),
        namaPoli: String(row.namaPoli),
        tglPengajuan: String(row.tglPengajuan).slice(0, 10),
        kategori: String(row.kategori),
        nominal: Number(row.nominal),
        status,
        keterangan: row.keterangan ?? null,
        buktiPath: row.buktiPath ?? null,
        alasanTolak: row.alasanTolak ?? null,
        diverifikasiOleh: row.diverifikasiOleh ?? null,
        tglVerifikasi: row.tglVerifikasi ?? null,
        idKeuangan: row.idKeuangan == null ? null : String(row.idKeuangan),
        isPengajuanSendiri: row.isPengajuanSendiri === true || row.isPengajuanSendiri === 1,
      },
    };
  } catch (error) {
    return handleServiceError(error, "Terjadi kesalahan saat mengambil detail reimburse.");
  }
}

export async function setujuiReimburseService(
  idReimburse: string,
  idUser: string,
): Promise<ActionResponse> {
  return prosesReimburse(idReimburse, idUser, null);
}

export async function tolakReimburseService(
  idReimburse: string,
  idUser: string,
  alasanTolak: string,
): Promise<ActionResponse> {
  return prosesReimburse(idReimburse, idUser, alasanTolak);
}

async function prosesReimburse(
  idReimburse: string,
  idUser: string,
  alasanTolak: string | null,
): Promise<ActionResponse> {
  try {
    await mysqlTransaction(async (conn) => {
      const [rows] = await conn.execute<RowDataPacket[]>(
        "SELECT idKaryawan, status FROM reimburse WHERE idReimburse = ? FOR UPDATE",
        [idReimburse],
      );
      const reimburse = rows[0];
      if (!reimburse) throw new ReimburseError("Pengajuan reimburse tidak ditemukan.");
      if (reimburse.status !== "diajukan") {
        throw new ReimburseError("Pengajuan sudah diproses.");
      }

      const [verifikatorRows] = await conn.execute<RowDataPacket[]>(
        "SELECT idKaryawan FROM karyawan WHERE id_user = ? LIMIT 1",
        [idUser],
      );
      if (
        verifikatorRows[0] &&
        Number(verifikatorRows[0].idKaryawan) === Number(reimburse.idKaryawan)
      ) {
        throw new ReimburseError("Anda tidak dapat memverifikasi pengajuan reimburse milik sendiri.");
      }

      const sql =
        alasanTolak === null
          ? `UPDATE reimburse
                SET status = 'disetujui', diverifikasiOleh = ?, tglVerifikasi = CURRENT_TIMESTAMP
              WHERE idReimburse = ? AND status = 'diajukan'`
          : `UPDATE reimburse
                SET status = 'ditolak', alasanTolak = ?, diverifikasiOleh = ?,
                    tglVerifikasi = CURRENT_TIMESTAMP
              WHERE idReimburse = ? AND status = 'diajukan'`;
      const values =
        alasanTolak === null
          ? [idUser, idReimburse]
          : [alasanTolak, idUser, idReimburse];
      const [result] = await conn.execute<ResultSetHeader>(sql, values);
      if (result.affectedRows === 0) {
        throw new ReimburseError("Pengajuan sudah diproses.");
      }

      if (alasanTolak === null) {
        const [expense] = await conn.execute<ResultSetHeader>(
          `INSERT INTO keuangan (jenisTransaksi, kategori, nominal, tglTransaksi)
           SELECT 'Pengeluaran reimburse', 'Reimburse', nominal, DATE(tglVerifikasi)
             FROM reimburse
            WHERE idReimburse = ? AND status = 'disetujui' AND idKeuangan IS NULL`,
          [idReimburse],
        );
        if (expense.affectedRows !== 1 || expense.insertId === 0) {
          throw new ReimburseError("Gagal mencatat pengeluaran reimburse.");
        }

        const [linked] = await conn.execute<ResultSetHeader>(
          `UPDATE reimburse
              SET idKeuangan = ?
            WHERE idReimburse = ? AND status = 'disetujui' AND idKeuangan IS NULL`,
          [expense.insertId, idReimburse],
        );
        if (linked.affectedRows !== 1) {
          throw new ReimburseError("Gagal menghubungkan transaksi keuangan reimburse.");
        }
      }
    });

    return {
      success: true,
      message: alasanTolak === null ? "Pengajuan reimburse disetujui." : "Pengajuan reimburse ditolak.",
    };
  } catch (error) {
    if (error instanceof ReimburseError) {
      return { success: false, error: error.message };
    }
    return handleServiceError(error, "Terjadi kesalahan saat memproses pengajuan reimburse.");
  }
}
