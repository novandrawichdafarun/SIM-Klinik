import Link from "next/link";
import { ClipboardPlus, Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AntreanDiagnosa } from "@/types/rekap-pasien";
import { formatTanggal } from "@/utils/format";

export default function AntreanDiagnosaView({ items, q }: { items: AntreanDiagnosa[]; q: string }) {
  const t = useTranslations("Patient");
  const siap = items.filter((item) => item.sudahDiperiksa).length;

  return (
    <section className="mb-5 overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex flex-wrap items-center gap-2 px-4 pt-4 pb-3 md:px-5">
        <h2 className="text-base font-semibold">{t("waitingDiagnosis")}</h2>
        <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-semibold text-warning-ink">
          {items.length} {t("patients")}
        </span>
        {items.length > 0 && (
          <p className="text-xs text-ink-3 md:ml-auto">
            {siap} {t("readyDiagnosis")} · {items.length - siap} {t("waitingNurseExam")}
          </p>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-180 border-collapse text-left text-sm">
          <thead className="bg-surface-muted text-[10px] font-bold tracking-wide text-ink-2 uppercase">
            <tr className="h-10">
              <th className="pl-5">{t("visitDate")}</th>
              <th className="px-3">{t("patient")}</th>
              <th className="px-3">{t("clinicService")}</th>
              <th className="px-3">{t("visitCode")}</th>
              <th className="px-3">{t("examination")}</th>
              <th className="pr-5 text-right"><span className="sr-only">{t("actions")}</span></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr
                key={item.idKunjungan}
                className={`h-13 border-t border-line ${item.sudahDiperiksa ? "bg-accent-soft/40" : ""}`}
              >
                <td className="pl-5 tabular-nums">
                  {formatTanggal(item.tanggal)}
                  <span className="block text-xs text-ink-3">{item.jam.replace(":", ".")}</span>
                </td>
                <td className="px-3">
                  <span className="font-semibold">{item.namaPasien}</span>
                  <span className="block text-xs text-ink-3">{item.NoRM}</span>
                </td>
                <td className="px-3">
                  {item.namaPoli}
                  <span className="block text-xs text-ink-3">{item.namaPerawat ?? t("withoutNurse")}</span>
                </td>
                <td className="px-3 text-ink-3">{item.kodeKunjungan}</td>
                <td className="px-3">
                  {item.sudahDiperiksa ? (
                    <span className="inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-ink">
                      {t("examined")}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-soft px-2.5 py-0.5 text-[11px] font-semibold text-ink-2">
                      <Clock aria-hidden="true" size={11} /> {t("notExamined")}
                    </span>
                  )}
                </td>
                <td className="pr-5 text-right">
                  <Link
                    href={`/rekap-pasien/kunjungan/${item.idKunjungan}/periksa${item.sudahDiperiksa ? "?tab=diagnosa" : ""}`}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold whitespace-nowrap ${item.sudahDiperiksa ? "bg-emerald-500 text-white shadow-sm hover:bg-emerald-600" : "border border-line hover:bg-surface-hover"}`}
                  >
                    <ClipboardPlus aria-hidden="true" size={15} />
                    {item.sudahDiperiksa ? t("fillDiagnosis") : t("view")}
                  </Link>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="h-20 text-center text-sm text-ink-3">
                  {q ? t("noDiagnosisMatch", { query: q }) : t("noDiagnosisQueue")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
