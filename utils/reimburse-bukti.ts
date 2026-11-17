import { randomUUID } from "node:crypto";
import { lstat, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { resolve, sep } from "node:path";

export const MAKS_REIMBURSE_BUKTI_BYTES = 2 * 1024 * 1024;

const STORAGE_ROOT = resolve(process.cwd(), "storage");
const BUKTI_DIRECTORY = resolve(STORAGE_ROOT, "reimburse");
const STORED_PATH_PATTERN =
  /^reimburse\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|jpeg|png|pdf)$/i;

const EXTENSION_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".pdf": "application/pdf",
};

export type ReimburseBuktiErrorCode =
  | "REIMBURSE_BUKTI_INVALID"
  | "REIMBURSE_BUKTI_TOO_LARGE";

export class ReimburseBuktiError extends Error {
  constructor(readonly code: ReimburseBuktiErrorCode) {
    super(code);
  }
}

export function isReimburseBuktiPath(value: string): boolean {
  return STORED_PATH_PATTERN.test(value);
}

function isValidMagicBytes(extension: string, bytes: Buffer): boolean {
  if (extension === ".jpg" || extension === ".jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (extension === ".png") {
    return (
      bytes.length >= 8 &&
      bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    );
  }
  return bytes.length >= 5 && bytes.subarray(0, 5).toString("ascii") === "%PDF-";
}

export async function saveReimburseBukti(
  file: File,
): Promise<{ path: string; mimeType: string; size: number }> {
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  const expectedMime = EXTENSION_MIME[extension];
  if (!expectedMime || file.type !== expectedMime || file.size === 0) {
    throw new ReimburseBuktiError("REIMBURSE_BUKTI_INVALID");
  }
  if (file.size > MAKS_REIMBURSE_BUKTI_BYTES) {
    throw new ReimburseBuktiError("REIMBURSE_BUKTI_TOO_LARGE");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (
    bytes.length !== file.size ||
    bytes.length > MAKS_REIMBURSE_BUKTI_BYTES ||
    !isValidMagicBytes(extension, bytes)
  ) {
    throw new ReimburseBuktiError("REIMBURSE_BUKTI_INVALID");
  }

  const filename = `${randomUUID()}${extension}`;
  const relativePath = `reimburse/${filename}`;
  const absolutePath = resolve(BUKTI_DIRECTORY, filename);
  await mkdir(BUKTI_DIRECTORY, { recursive: true });
  try {
    await writeFile(absolutePath, bytes, { flag: "wx", mode: 0o600 });
  } catch (error) {
    const writeError = error as NodeJS.ErrnoException;
    if (writeError.code !== "EEXIST") {
      await unlink(absolutePath).catch((cleanupError: NodeJS.ErrnoException) => {
        if (cleanupError.code !== "ENOENT") {
          console.error("[REIMBURSE STORAGE CLEANUP]", cleanupError);
        }
      });
    }
    throw error;
  }
  return { path: relativePath, mimeType: expectedMime, size: bytes.length };
}

export function getReimburseBuktiMimeType(relativePath: string): string | null {
  if (!isReimburseBuktiPath(relativePath)) return null;
  const extension = relativePath.slice(relativePath.lastIndexOf(".")).toLowerCase();
  return EXTENSION_MIME[extension] ?? null;
}

function resolveStoredBukti(relativePath: string): string | null {
  if (!isReimburseBuktiPath(relativePath)) return null;
  const absolutePath = resolve(STORAGE_ROOT, relativePath);
  if (!absolutePath.startsWith(`${STORAGE_ROOT}${sep}`)) return null;
  return absolutePath;
}

export async function readReimburseBukti(
  relativePath: string,
): Promise<Buffer | null> {
  const absolutePath = resolveStoredBukti(relativePath);
  if (!absolutePath) return null;
  const details = await lstat(absolutePath);
  if (!details.isFile() || details.isSymbolicLink() || details.size > MAKS_REIMBURSE_BUKTI_BYTES) {
    return null;
  }
  const bytes = await readFile(absolutePath);
  return bytes.length <= MAKS_REIMBURSE_BUKTI_BYTES ? bytes : null;
}

export async function removeReimburseBukti(
  relativePath: string | null | undefined,
): Promise<void> {
  if (!relativePath) return;
  const absolutePath = resolveStoredBukti(relativePath);
  if (!absolutePath) return;
  try {
    await unlink(absolutePath);
  } catch (error) {
    const fileError = error as NodeJS.ErrnoException;
    if (fileError.code !== "ENOENT") {
      console.error("[REIMBURSE STORAGE CLEANUP]", error);
    }
  }
}
