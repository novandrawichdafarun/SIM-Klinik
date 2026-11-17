import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getMySQLPool } from "@/database/mysql-client";
import type { ActionResponse } from "@/types/action";
import type {
  ReimbursePengajuanInput,
  UpdateReimbursePengajuanInput,
} from "@/schemas/reimburse.schema";
import type {
  ReimburseSayaItem,
  StatusReimburse,
  StatusReimburseFilter,
} from "@/types/reimburse";
import { handleServiceError } from "@/utils/error";
import { mysqlTransaction } from "@/utils/mysql";

class ReimbursePengajuanError extends Error {}

function isStatusReimburse(value: string): value is StatusReimburse {
  return value === "diajukan" || value === "disetujui" || value === "ditolak";
}

export async function getReimburseSayaService(
  idKaryawan: number,
  status: StatusReimburseFilter,
): Promise<ActionResponse<ReimburseSayaItem[]>> {
  try {
    const values: (number | string)[] = [idKaryawan];
    const statusClause = status === "semua" ? "" : " AND r.status = ?";
    if (status !== "semua") values.push(status);

    const [rows] = await getMySQLPool().execute<RowDataPacket[]>(
      `SELECT r.idReimburse, r.tglPengajuan, r.kategori, r.nominal, r.keterangan,
              r.buktiPath, r.status,
              r.alasanTolak, r.tglVerifikasi,
              CASE
                WHEN r.diverifikasiOleh IS NULL THEN NULL
                ELSE COALESCE(verifikator.namaLengkap, verifikatorUser.email)
              END AS diverifikasiOleh
         FROM reimburse r
         LEFT JOIN users verifikatorUser ON verifikatorUser.id_user = r.diverifikasiOleh
         LEFT JOIN karyawan verifikator ON verifikator.id_user = r.diverifikasiOleh
        WHERE r.idKaryawan = ?${statusClause}
        ORDER BY r.tglPengajuan DESC, r.created_at DESC, r.idReimburse DESC`,
      values,
    );

    const items: ReimburseSayaItem[] = rows.map((row) => {
      const state = String(row.status);
      if (!isStatusReimburse(state)) {
        throw new ReimbursePengajuanError("Status pengajuan reimburse tidak valid.");
      }
      return {
        idReimburse: String(row.idReimburse),
        tglPengajuan: String(row.tglPengajuan).slice(0, 10),
        kategori: String(row.kategori),
        nominal: Number(row.nominal),
        keterangan: row.keterangan ?? null,
        buktiPath: row.buktiPath ?? null,
        status: state,
        alasanTolak: row.alasanTolak ?? null,
        diverifikasiOleh: row.diverifikasiOleh ?? null,
        tglVerifikasi: row.tglVerifikasi ?? null,
      };
    });

    return { success: true, data: items };
  } catch (error) {
    if (error instanceof ReimbursePengajuanError) {
      return { success: false, error: error.message };
    }
    return handleServiceError(
      error,
      "Terjadi kesalahan saat mengambil daftar pengajuan reimburse.",
    );
  }
}

export async function buatReimburseService(
  idKaryawan: number,
  input: ReimbursePengajuanInput,
  buktiPath: string | null,
): Promise<ActionResponse<{ idReimburse: string }>> {
  try {
    const [result] = await getMySQLPool().execute<ResultSetHeader>(
      `INSERT INTO reimburse
         (idKaryawan, tglPengajuan, kategori, nominal, keterangan, buktiPath, status,
          alasanTolak, diverifikasiOleh, tglVerifikasi, idKeuangan)
       VALUES (?, ?, ?, ?, ?, ?, 'diajukan', NULL, NULL, NULL, NULL)`,
      [
        idKaryawan,
        input.tglPengajuan,
        input.kategori,
        input.nominal,
        input.keterangan,
        buktiPath,
      ],
    );
    return {
      success: true,
      data: { idReimburse: String(result.insertId) },
      message: "Pengajuan reimburse berhasil dikirim.",
    };
  } catch (error) {
    return handleServiceError(error, "Terjadi kesalahan saat mengajukan reimburse.");
  }
}

export async function ubahReimburseService(
  idKaryawan: number,
  input: UpdateReimbursePengajuanInput,
  buktiPath?: string | null,
): Promise<ActionResponse<{ buktiPathLama: string | null }>> {
  try {
    return await mysqlTransaction(async (conn) => {
      const [rows] = await conn.execute<RowDataPacket[]>(
        `SELECT idReimburse, tglPengajuan, kategori, nominal, keterangan, buktiPath, status
           FROM reimburse
          WHERE idReimburse = ? AND idKaryawan = ?
          FOR UPDATE`,
        [input.idReimburse, idKaryawan],
      );
      const current = rows[0];
      if (!current) throw new ReimbursePengajuanError("Pengajuan reimburse tidak ditemukan.");
      if (current.status !== "diajukan") {
        throw new ReimbursePengajuanError("Pengajuan yang sudah diproses tidak dapat diubah.");
      }

      const buktiPathLama = current.buktiPath == null ? null : String(current.buktiPath);
      const buktiPathBaru = buktiPath === undefined ? buktiPathLama : buktiPath;
      const unchanged =
        String(current.tglPengajuan).slice(0, 10) === input.tglPengajuan &&
        current.kategori === input.kategori &&
        Number(current.nominal) === input.nominal &&
        current.keterangan === input.keterangan &&
        buktiPathLama === buktiPathBaru;
      if (unchanged) {
        return {
          success: true,
          data: { buktiPathLama: null },
          message: "Tidak ada perubahan pada pengajuan reimburse.",
        };
      }

      const [result] = await conn.execute<ResultSetHeader>(
        `UPDATE reimburse
            SET tglPengajuan = ?, kategori = ?, nominal = ?, keterangan = ?, buktiPath = ?
          WHERE idReimburse = ? AND idKaryawan = ? AND status = 'diajukan'`,
        [
          input.tglPengajuan,
          input.kategori,
          input.nominal,
          input.keterangan,
          buktiPathBaru,
          input.idReimburse,
          idKaryawan,
        ],
      );
      if (result.affectedRows !== 1) {
        throw new ReimbursePengajuanError("Pengajuan sudah diproses atau tidak ditemukan.");
      }
      return {
        success: true,
        data: {
          buktiPathLama: buktiPathLama === buktiPathBaru ? null : buktiPathLama,
        },
        message: "Pengajuan reimburse berhasil diperbarui.",
      };
    });
  } catch (error) {
    if (error instanceof ReimbursePengajuanError) {
      return { success: false, error: error.message };
    }
    return handleServiceError(error, "Terjadi kesalahan saat memperbarui pengajuan reimburse.");
  }
}

export async function batalkanReimburseService(
  idKaryawan: number,
  idReimburse: string,
): Promise<ActionResponse<{ buktiPath: string | null }>> {
  try {
    const buktiPath = await mysqlTransaction(async (conn) => {
      const [rows] = await conn.execute<RowDataPacket[]>(
        `SELECT buktiPath
           FROM reimburse
          WHERE idReimburse = ? AND idKaryawan = ? AND status = 'diajukan'
          FOR UPDATE`,
        [idReimburse, idKaryawan],
      );
      const current = rows[0];
      if (!current) {
        throw new ReimbursePengajuanError("Pengajuan sudah diproses atau tidak ditemukan.");
      }

      const [result] = await conn.execute<ResultSetHeader>(
        `DELETE FROM reimburse
          WHERE idReimburse = ? AND idKaryawan = ? AND status = 'diajukan'`,
        [idReimburse, idKaryawan],
      );
      if (result.affectedRows !== 1) {
        throw new ReimbursePengajuanError("Pengajuan sudah diproses atau tidak ditemukan.");
      }
      return current.buktiPath == null ? null : String(current.buktiPath);
    });
    return {
      success: true,
      data: { buktiPath },
      message: "Pengajuan reimburse berhasil dibatalkan.",
    };
  } catch (error) {
    if (error instanceof ReimbursePengajuanError) {
      return { success: false, error: error.message };
    }
    return handleServiceError(error, "Terjadi kesalahan saat membatalkan pengajuan reimburse.");
  }
}
