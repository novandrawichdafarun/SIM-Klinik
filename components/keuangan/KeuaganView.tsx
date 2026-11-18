"use client";
import { Keuangan } from "@/types/keuangan";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { konfirmasi } from "../feedback/konfirmasi";
import { toast } from "../feedback/toast";
import { deleteKeuanganAction } from "@/actions/keuangan";

const money = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function KeuanganView({
  items,
  q,
  jenisTransaksi,
}: {
  items: Keuangan[];
  q: string;
  jenisTransaksi: "Semua" | "Pemasukan" | "Pengeluaran";
}) {
  const t = useTranslations("Finance");
  const router = useRouter();
  const [query, setQuery] = useState(q);
  const [pending, start] = useTransition();
  const submit = () =>
    start(() =>
      router.push(
        `/keuangan?q=${encodeURIComponent(query)}&jenisTransaksi=${encodeURIComponent(jenisTransaksi)}`,
      ),
    );

  const remove = async (item: Keuangan) => {
    const setuju = await konfirmasi({
      judul: `Hapus transaksi ${item.idTransaksi}?`,
      pesan: t("deleteMessage"),
      teksYa: t("deleteConfirm"),
      tipe: "bahaya",
    });

    if (!setuju) return;
    const r = await deleteKeuanganAction(item.idTransaksi);
    if (!r.success) toast.error(r.error);
    else {
      toast.success(t("deleted", { id: item.idTransaksi }));
      router.refresh();
    }
  };

  return (
    <>
      <div className="mb-5 flex flex-col items-start gap-3 md:flex-row md:items-center">
        <label className="flex h-14.5 w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 shadow-sm md:h-11.5 md:max-w-130">
          <Search size={16} className="text-ink-2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder={t("search")}
            className="w-full bg-transparent text-xs outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {[
            { value: "Semua", label: t("all") },
            { value: "Pemasukan", label: t("income") },
            { value: "Pengeluaran", label: t("expense") },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() =>
                router.push(
                  `/keuangan?jenisTransaksi=${encodeURIComponent(value)}`,
                )
              }
              className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                jenisTransaksi === value && !(value === "Semua" && query)
                  ? "border-emerald-400 bg-accent-soft text-accent-ink"
                  : "border-line"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <Link
          href="/keuangan/tambah"
          className="flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 text-xs font-semibold text-white md:ml-auto"
        >
          <Plus size={15} />
          {t("add")}
        </Link>
      </div>

      <section
        aria-busy={pending}
        className={`overflow-hidden rounded-xl bg-surface shadow-sm transition-opacity ${
          pending ? "opacity-60" : ""
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-190 border-collapse text-xs text-left">
            <thead className="bg-surface-muted text-[9px] font-bold uppercase text-ink-2">
              <tr className="h-9">
                <th className="pl-4">{t("transaction")}</th>
                <th>{t("category")}</th>
                <th>{t("amount")}</th>
                <th>{t("transactionType")}</th>
                <th>{t("description")}</th>
                <th className="pr-4 text-center">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.idTransaksi} className="h-14 border-t border-line">
                  <td className="pl-4">
                    <b>{i.tglTransaksi}</b>
                    <small className="block text-[10px] text-ink-3">
                      {i.idTransaksi}
                    </small>
                  </td>
                  <td>{i.kategori}</td>
                  <td>
                    {i.jenisTransaksi.startsWith("Pengeluaran") ? (
                      <span className="text-red-500">- {money(i.nominal)}</span>
                    ) : (
                      <span className="text-emerald-500">
                        + {money(i.nominal)}
                      </span>
                    )}
                    <small className="block text-[10px] text-ink-3">
                      {i.asuransi}
                    </small>
                  </td>
                  <td>{i.jenisTransaksi}</td>
                  <td>
                    {i.deskripsi?.trim() &&
                    i.deskripsi.trim().toLowerCase() !== "null"
                      ? i.deskripsi
                      : "-"}
                  </td>
                  <td className="pr-4 text-right">
                    <div className="flex justify-center gap-2">
                      <Link
                        href={`/keuangan/${i.idTransaksi}/ubah`}
                        aria-label={t("edit", { id: i.idTransaksi })}
                        title={t("edit", { id: i.idTransaksi })}
                        className="grid size-8 place-items-center rounded-lg border border-line"
                      >
                        <Pencil aria-hidden="true" size={14} />
                      </Link>
                      <button
                        onClick={() => remove(i)}
                        aria-label={t("delete", { id: i.idTransaksi })}
                        title={t("delete", { id: i.idTransaksi })}
                        className="grid size-8 place-items-center rounded-lg border border-danger-line bg-danger-soft text-danger-ink"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!items.length && (
                <tr>
                  <td colSpan={8} className="h-24 text-center text-ink-3">
                    {t("noMatch")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
