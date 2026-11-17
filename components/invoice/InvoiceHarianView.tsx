"use client";

import { toast } from "@/components/feedback/toast";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { CalendarDays, ChevronRight, FilePlus2, Star } from "lucide-react";
import { createInvoiceAction } from "@/actions/invoice";
import { SearchBox } from "@/components/rekap-pasien/RekapToolbar";
import type { InvoiceHarianData, KunjunganTagihan } from "@/types/invoice";
import { formatDesimal, formatHariTanggal, formatRupiah } from "@/utils/format";
import { useTranslations } from "next-intl";

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-sm md:p-5">
      <p className="text-xs text-ink-3">{label}</p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight">{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-ink-3">{hint}</p>}
    </div>
  );
}

function StatusInvoice({ k }: { k: KunjunganTagihan }) {
  const t = useTranslations("Invoice");
  const [label, cls] = !k.idInvoice
    ? [t("notCreated"), "bg-neutral-soft text-ink-2"]
    : k.statusKirim
      ? [t("sent"), "bg-accent-soft text-accent-ink"]
      : [t("notSent"), "bg-warning-soft text-warning-ink"];
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>
      {label}
    </span>
  );
}

export default function InvoiceHarianView({ data, q }: { data: InvoiceHarianData; q: string }) {
  const t = useTranslations("Invoice");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [membuat, setMembuat] = useState<number | null>(null);
  const r = data.ringkasan;

  function gantiTanggal(value: string) {
    const next = new URLSearchParams(params.toString());
    next.set("tanggal", value);
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  async function buat(idKunjungan: number) {
    setMembuat(idKunjungan);
    const res = await createInvoiceAction(idKunjungan);
    if (res.success && res.data) {
      toast.success(res.message ?? t("invoiceCreated"));
      router.push(`/invoice-digital/${res.data.idInvoice}`);
    } else {
      toast.error(res.success ? t("invoiceCreateFailed") : res.error);
      setMembuat(null);
    }
  }

  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Tile label={t("visitsCompleted")} value={String(r.kunjunganSelesai)} />
        <Tile label={t("invoicesCreated")} value={`${r.invoiceDibuat} / ${r.kunjunganSelesai}`} />
        <Tile label={t("sentViaWhatsApp")} value={String(r.terkirim)} />
        <Tile
          label={t("clinicRating")}
          value={r.rataKlinik !== null ? `${formatDesimal(r.rataKlinik)} / 5` : "–"}
          hint={`${r.ratingMasuk} ${t("ratingsToday")}`}
        />
      </div>

      <section
        aria-busy={isPending}
        className={`overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition-opacity ${
          isPending ? "opacity-60" : ""
        }`}
      >
        <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:p-5">
          <SearchBox q={q} placeholder={t("searchPlaceholder")} />
          <label className="relative flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 text-sm whitespace-nowrap hover:bg-surface-hover md:ml-auto">
            <CalendarDays aria-hidden="true" size={15} className="text-ink-3" />
            {formatHariTanggal(data.tanggal)}
            <span className="sr-only">{t("selectVisitDate")}</span>
            <input
              type="date"
              value={data.tanggal}
              onChange={(e) => e.target.value && gantiTanggal(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker?.()}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-200 border-collapse text-left text-sm">
            <thead className="bg-surface-muted text-[10px] font-bold tracking-wide text-ink-2 uppercase">
              <tr className="h-10">
                <th className="pl-5">{t("time")}</th>
                <th className="px-3">{t("patient")}</th>
                <th className="px-3">{t("service")}</th>
                <th className="px-3">{t("doctor")}</th>
                <th className="px-3 text-right">{t("total")}</th>
                <th className="px-3">{t("invoice")}</th>
                <th className="px-3">{t("rating")}</th>
                <th className="pr-5 text-right">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((k) => (
                <tr key={k.idKunjungan} className="h-14 border-t border-line">
                  <td className="pl-5 tabular-nums">{k.jam.replace(":", ".")}</td>
                  <td className="px-3">
                    <span className="font-semibold">{k.namaPasien}</span>
                    <span className="block text-xs text-ink-3">
                      {k.NoRM} / {k.noHp ?? t("noPhone")}
                    </span>
                  </td>
                  <td className="max-w-56 px-3">
                    <span className="line-clamp-2">{k.namaLayanan}</span>
                  </td>
                  <td className="px-3">{k.namaDokter ?? "-"}</td>
                  <td className="px-3 text-right font-semibold tabular-nums">
                    {formatRupiah(k.total)}
                    {!k.idInvoice && (
                      <span className="block text-[11px] font-normal text-ink-3">{t("estimated")}</span>
                    )}
                  </td>
                  <td className="px-3">
                    <StatusInvoice k={k} />
                    {k.nomorInvoice && (
                      <span className="block pt-0.5 text-xs text-ink-3">{k.nomorInvoice}</span>
                    )}
                  </td>
                  <td className="px-3">
                    {k.sudahRating ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink">
                        <Star
                          aria-hidden="true"
                          size={13}
                          className="fill-amber-400 text-amber-400"
                        />
                        {t("rated")}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-3">{t("notYet")}</span>
                    )}
                  </td>
                  <td className="pr-5 text-right">
                    {k.idInvoice ? (
                      <Link
                        href={`/invoice-digital/${k.idInvoice}`}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-3 text-sm font-semibold whitespace-nowrap hover:bg-surface-hover"
                      >
                        {t("view")} <ChevronRight aria-hidden="true" size={15} />
                      </Link>
                    ) : data.bisaBuat ? (
                      <button
                        type="button"
                        disabled={membuat !== null}
                        onClick={() => buat(k.idKunjungan)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm hover:bg-emerald-600 disabled:opacity-60"
                      >
                        <FilePlus2 aria-hidden="true" size={15} />
                        {membuat === k.idKunjungan ? t("creating") : t("createInvoice")}
                      </button>
                    ) : (
                      <span className="text-xs text-ink-3">-</span>
                    )}
                  </td>
                </tr>
              ))}
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={8} className="h-24 text-center text-sm text-ink-3">
                    {q
                      ? t("noMatchingVisits", { query: q })
                      : t("noCompletedVisits", { date: formatHariTanggal(data.tanggal) })}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <p className="mt-3 text-xs text-ink-3">
        {t("invoiceRule")}
      </p>
    </>
  );
}
