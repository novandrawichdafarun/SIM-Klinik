import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import type { BarDashboard } from "@/types/dashboard";

type Nada = "hijau" | "toska" | "oranye" | "merah" | "netral";

const NADA: Record<Nada, string> = {
  hijau: "bg-success text-[#120b24]",
  toska: "bg-secondary/25 text-[#0b5149] dark:text-secondary",
  oranye: "bg-warning text-[#120b24]",
  merah: "bg-danger text-[#120b24]",
  netral: "bg-neutral-soft text-ink-2",
};

/** Kartu angka; bisa diklik bila `href` diisi */
export function KartuAngka({
  ikon: Ikon,
  label,
  nilai,
  catatan,
  nada = "hijau",
  href,
}: {
  ikon: LucideIcon;
  label: string;
  nilai: string;
  catatan?: string;
  nada?: Nada;
  href?: string;
}) {
  const isi = (
    <>
      <div className="flex items-center gap-2.5">
        <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${NADA[nada]}`}>
          <Ikon aria-hidden="true" size={17} />
        </span>
        <p className="text-xs font-medium text-ink-3">{label}</p>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums">{nilai}</p>
      {catatan && <p className="mt-0.5 text-xs text-ink-3">{catatan}</p>}
    </>
  );
  const kelas = "block rounded-xl border border-line bg-surface p-4 shadow-sm md:p-5";
  return href ? (
    <Link href={href} className={`${kelas} transition hover:border-primary/50 hover:shadow-mid`}>
      {isi}
    </Link>
  ) : (
    <div className={kelas}>{isi}</div>
  );
}

/** Kartu berjudul dengan tautan "Lihat semua" opsional */
export function Panel({
  judul,
  href,
  teksTautan,
  children,
  className = "",
}: {
  judul: string;
  href?: string;
  teksTautan?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-line bg-surface shadow-sm ${className}`}>
      <header className="flex items-center justify-between gap-3 px-4 pt-4 pb-3 md:px-5">
        <h2 className="text-[15px] font-bold">{judul}</h2>
        {href && teksTautan && (
          <Link
            href={href}
            className="flex items-center gap-0.5 text-xs font-semibold text-accent-ink hover:underline"
          >
            {teksTautan} <ChevronRight aria-hidden="true" size={14} />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

/** Daftar label + angka dengan bar proporsi */
export function DaftarBar({ data, kosong }: { data: BarDashboard[]; kosong: string }) {
  const maks = Math.max(...data.map((d) => d.nilai), 0);
  if (data.length === 0 || maks === 0) {
    return <p className="px-4 pb-5 text-sm text-ink-3 md:px-5">{kosong}</p>;
  }
  return (
    <ul className="space-y-3 px-4 pb-5 md:px-5">
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate font-medium">{d.label}</span>
            <span className="font-semibold tabular-nums">{d.nilai.toLocaleString("id-ID")}</span>
          </div>
          <div className="h-1.5 rounded-full bg-chart-track">
            <div
              className="h-1.5 rounded-full bg-chart"
              style={{ width: `${(d.nilai / maks) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Baris "tugas" yang bisa diklik, dengan angka di kanan */
export function BarisTugas({
  label,
  jumlah,
  href,
}: {
  label: string;
  jumlah: number;
  href?: string;
}) {
  const isi = (
    <>
      <span className="text-sm">{label}</span>
      <span
        className={`min-w-7 rounded-full px-2 py-0.5 text-center text-xs font-bold tabular-nums ${
          jumlah > 0 ? "bg-warning text-[#120b24]" : "bg-neutral-soft text-ink-3"
        }`}
      >
        {jumlah}
      </span>
    </>
  );
  const kelas = "flex items-center justify-between gap-3 border-t border-line px-4 py-3 md:px-5";
  return href ? (
    <Link href={href} className={`${kelas} hover:bg-surface-hover`}>
      {isi}
    </Link>
  ) : (
    <div className={kelas}>{isi}</div>
  );
}
