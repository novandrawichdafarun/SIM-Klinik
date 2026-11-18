import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getMySQLPool } from "@/database/mysql-client";
import type { ActionResponse } from "@/types/action";
import type { Keuangan } from "@/types/keuangan";
import { handleServiceError } from "@/utils/error";

export async function getKeuanganListService(
  q = "",
  jenisTransaksi: "Semua" | "Pemasukan" | "Pengeluaran" = "Semua",
): Promise<ActionResponse<Keuangan[]>> {
  try {
    const pool = getMySQLPool();

    const conditions: string[] = [];
    const values: (string | number)[] = [];
    const search = q.trim();

    if (search) {
      conditions.push(
        "(kategori LIKE ? OR CAST(idTransaksi AS CHAR) LIKE ?)", // mencari berdasarkan kategori atau idTransaksi
      );
      values.push(`%${search}%`, `%${search}%`);
    }

    if (jenisTransaksi === "Pemasukan") {
      conditions.push(
        "(jenisTransaksi LIKE ? OR jenisTransaksi LIKE ?)", // mencari pemasukan
      );
      values.push("Pendapatan%", "Pemasukan%");
    } else if (jenisTransaksi === "Pengeluaran") {
      conditions.push("jenisTransaksi LIKE ?"); // mencari pengeluaran
      values.push("Pengeluaran%");
    }

    const where = conditions.length
      ? `WHERE ${conditions.join(" AND ")}` // menggabungkan kondisi pencarian
      : "";

    const [rows] = await pool.execute<RowDataPacket[]>(
      `
      SELECT
        idTransaksi,
        jenisTransaksi,
        kategori,
        nominal,
        DATE_FORMAT(tglTransaksi, '%Y-%m-%d') AS tglTransaksi,
        asuransi,
        deskripsi,
        created_at,
        updated_at
      FROM keuangan
      ${where}
      ORDER BY tglTransaksi DESC, idTransaksi DESC
    `,
      values,
    );

    return {
      success: true,
      data: rows.map((row) => ({
        idTransaksi: Number(row.idTransaksi),
        jenisTransaksi: String(row.jenisTransaksi),
        kategori: String(row.kategori),
        nominal: Number(row.nominal),
        tglTransaksi: String(row.tglTransaksi),
        asuransi: String(row.asuransi),
        deskripsi: String(row.deskripsi),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      })),
    };
  } catch (e) {
    return handleServiceError(e, "Gagal mengambil data keuangan.");
  }
}

export async function getKeuanganByIdService(
  idTransaksi: number,
): Promise<ActionResponse<Keuangan>> {
  try {
    const pool = getMySQLPool();
    const [rows] = await pool.execute<RowDataPacket[]>(
      `
      SELECT
        idTransaksi,
        jenisTransaksi,
        kategori,
        nominal,
        DATE_FORMAT(tglTransaksi, '%Y-%m-%d') AS tglTransaksi,
        asuransi,
        deskripsi,
        created_at,
        updated_at
      FROM keuangan
      WHERE idTransaksi = ?
    `,
      [idTransaksi],
    );

    if (rows.length === 0) {
      return {
        success: false,
        error: "Data keuangan tidak ditemukan.",
      };
    }
    const row = rows[0];
    return {
      success: true,
      data: {
        idTransaksi: Number(row.idTransaksi),
        jenisTransaksi: String(row.jenisTransaksi),
        kategori: String(row.kategori),
        nominal: Number(row.nominal),
        tglTransaksi: String(row.tglTransaksi),
        asuransi: String(row.asuransi),
        deskripsi: String(row.deskripsi),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      },
    };
  } catch (e) {
    return handleServiceError(e, "Gagal mengambil data keuangan.");
  }
}

export async function createKeuanganService(
  data: Omit<Keuangan, "idTransaksi" | "created_at" | "updated_at">,
): Promise<ActionResponse<{ idTransaksi: number }>> {
  try {
    const pool = getMySQLPool();
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO keuangan
        (jenisTransaksi, kategori, nominal, tglTransaksi, asuransi, deskripsi)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.jenisTransaksi,
        data.kategori,
        data.nominal,
        data.tglTransaksi,
        data.asuransi,
        data.deskripsi,
      ],
    );

    return {
      success: true,
      data: { idTransaksi: result.insertId },
      message: "Data keuangan berhasil ditambahkan.",
    };
  } catch (e) {
    return handleServiceError(e, "Gagal menambahkan data keuangan.");
  }
}

export async function updateKeuanganService(
  idTransaksi: number,
  data: Omit<Keuangan, "idTransaksi" | "created_at" | "updated_at">,
): Promise<ActionResponse<{ idTransaksi: number }>> {
  try {
    const pool = getMySQLPool();
    await pool.execute<ResultSetHeader>(
      `UPDATE keuangan
        SET jenisTransaksi = ?,
          kategori = ?,
          nominal = ?,
          tglTransaksi = ?,
          asuransi = ?,
          deskripsi = ?
        WHERE idTransaksi = ?`,
      [
        data.jenisTransaksi,
        data.kategori,
        data.nominal,
        data.tglTransaksi,
        data.asuransi,
        data.deskripsi,
        idTransaksi,
      ],
    );

    return {
      success: true,
      data: { idTransaksi },
      message: "Data keuangan berhasil diperbarui.",
    };
  } catch (e) {
    return handleServiceError(e, "Gagal memperbarui data keuangan.");
  }
}

export async function deleteKeuanganService(
  idTransaksi: number,
): Promise<ActionResponse> {
  try {
    const [result] = await getMySQLPool().execute<ResultSetHeader>(
      "DELETE FROM keuangan WHERE idTransaksi = ?",
      [idTransaksi],
    );
    return result.affectedRows
      ? { success: true, message: "Data keuangan berhasil dihapus." }
      : { success: false, error: "Data keuangan tidak ditemukan." };
  } catch (e) {
    return handleServiceError(e, "Gagal menghapus data keuangan.");
  }
}
