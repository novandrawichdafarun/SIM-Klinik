import { getMySQLPool } from "@/database/mysql-client";
import { getCurrentUser, hasPermission } from "@/libs/authz";
import { reimburseIdSchema } from "@/schemas/reimburse.schema";
import {
  getReimburseBuktiMimeType,
  readReimburseBukti,
} from "@/utils/reimburse-bukti";
import type { RowDataPacket } from "mysql2/promise";
import type { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return new Response(null, { status: 401 });

    const { id } = await params;
    const parsedId = reimburseIdSchema.safeParse({ idReimburse: id });
    if (!parsedId.success) return new Response(null, { status: 404 });

    if (!user.isSuperAdmin && !(await hasPermission(user, "reimburse", "lihat"))) {
      return new Response(null, { status: 403 });
    }

    const [rows] = await getMySQLPool().execute<RowDataPacket[]>(
      `SELECT r.buktiPath, k.id_user AS idPemilik
         FROM reimburse r
         LEFT JOIN karyawan k ON k.idKaryawan = r.idKaryawan
        WHERE r.idReimburse = ?
        LIMIT 1`,
      [parsedId.data.idReimburse],
    );
    const record = rows[0];
    if (!record) return new Response(null, { status: 404 });
    if (!user.isSuperAdmin && record.idPemilik !== user.idUser) {
      return new Response(null, { status: 403 });
    }
    if (typeof record.buktiPath !== "string") {
      return new Response(null, { status: 404 });
    }

    const mimeType = getReimburseBuktiMimeType(record.buktiPath);
    if (!mimeType) return new Response(null, { status: 404 });
    const bytes = await readReimburseBukti(record.buktiPath);
    if (!bytes) return new Response(null, { status: 404 });

    const filename = record.buktiPath.slice(record.buktiPath.lastIndexOf("/") + 1);
    const disposition =
      request.nextUrl.searchParams.get("download") === "1" ? "attachment" : "inline";
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `${disposition}; filename="${filename}"`,
        "Content-Length": String(bytes.length),
        "Content-Type": mimeType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new Response(null, { status: 404 });
    }
    console.error("[REIMBURSE BUKTI ROUTE]", error);
    return new Response(null, { status: 500 });
  }
}
