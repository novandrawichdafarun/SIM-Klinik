"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveKeuanganAction } from "@/actions/keuangan";
import { useFeedbackAksi } from "@/components/feedback/useFeedbackAksi";
import type { Keuangan } from "@/types/keuangan";

const input =
  "h-10 w-full rounded-lg border border-line bg-surface px-3 text-xs outline-none focus:border-emerald-500";

export default function KeuanganForm({ initial }: { initial?: Keuangan }) {
  const [form, setForm] = useState({
    jenisTransaksi: initial?.jenisTransaksi ?? "Pemasukan",
    kategori: initial?.kategori ?? "",
    nominal: initial?.nominal ?? 0,
    tglTransaksi: initial?.tglTransaksi ?? "",
    asuransi: initial?.asuransi ?? "",
    deskripsi: initial?.deskripsi ?? "",
  });

  const [state, action, pending] = useActionState(
    saveKeuanganAction.bind(null, initial?.idTransaksi ?? null),
    null,
  );

  useFeedbackAksi(state);

  const set = (key: keyof typeof form, value: string | number) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <form action={action} className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
      <section className="rounded-xl border border-line bg-surface p-4 shadow-sm">
        <h2 className="mb-1 text-sm font-bold">Informasi transaksi</h2>
        <p className="mb-4 text-[11px] text-ink-3">
          Isi detail transaksi keuangan.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <label>
            <span className="mb-1 block text-[10px] font-semibold text-ink-2">
              Jenis transaksi
            </span>
            <select
              name="jenisTransaksi"
              required
              value={form.jenisTransaksi}
              onChange={(e) => set("jenisTransaksi", e.target.value)}
              className={input}
            >
              <option value="Pemasukan">Pemasukan</option>
              <option value="Pengeluaran">Pengeluaran</option>
            </select>
          </label>

          <label>
            <span className="mb-1 block text-[10px] font-semibold text-ink-2">
              Tanggal transaksi
            </span>
            <input
              name="tglTransaksi"
              type="date"
              required
              value={form.tglTransaksi}
              onChange={(e) => set("tglTransaksi", e.target.value)}
              className={input}
            />
          </label>

          <label>
            <span className="mb-1 block text-[10px] font-semibold text-ink-2">
              Kategori
            </span>
            <input
              name="kategori"
              required
              value={form.kategori}
              onChange={(e) => set("kategori", e.target.value)}
              className={input}
            />
          </label>

          <label>
            <span className="mb-1 block text-[10px] font-semibold text-ink-2">
              Nominal
            </span>
            <div className="relative">
              <span className="absolute top-3 left-3 text-xs text-ink-3">
                Rp
              </span>
              <input
                name="nominal"
                type="number"
                min="1"
                step="1"
                required
                value={form.nominal || ""}
                onChange={(e) => set("nominal", Number(e.target.value))}
                className={`${input} pl-10`}
              />
            </div>
          </label>

          <label className="md:col-span-2">
            <span className="mb-1 block text-[10px] font-semibold text-ink-2">
              Asuransi
            </span>
            <input
              name="asuransi"
              value={form.asuransi}
              onChange={(e) => set("asuransi", e.target.value)}
              className={input}
            />
          </label>

          <label className="md:col-span-2">
            <span className="mb-1 block text-[10px] font-semibold text-ink-2">
              Keterangan
            </span>
            <textarea
              name="deskripsi"
              rows={4}
              value={form.deskripsi}
              onChange={(e) => set("deskripsi", e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs outline-none focus:border-emerald-500"
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold">Ringkasan transaksi</h2>
        <div className="space-y-3 rounded-lg bg-background p-3 text-[11px]">
          <div className="flex justify-between gap-3">
            <span className="text-ink-3">Jenis</span>
            <b>{form.jenisTransaksi}</b>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-ink-3">Kategori</span>
            <b>{form.kategori || "-"}</b>
          </div>
          <div className="flex justify-between gap-3 border-t border-line pt-3">
            <span className="text-ink-3">Nominal</span>
            <b>Rp {form.nominal.toLocaleString("id-ID")}</b>
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-2 lg:col-span-2">
        <Link
          href="/keuangan"
          className="rounded-lg border border-line px-4 py-2 text-xs font-semibold"
        >
          Batal
        </Link>
        <button
          disabled={pending}
          className="rounded-lg bg-emerald-500 px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </form>
  );
}
