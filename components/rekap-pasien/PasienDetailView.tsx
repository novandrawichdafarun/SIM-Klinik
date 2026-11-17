"use client";

import { konfirmasi } from "@/components/feedback/konfirmasi";
import { toast } from "@/components/feedback/toast";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { deletePasienAction } from "@/actions/rekap-pasien";
import type {
  AksesRekap,
  Pasien,
  RiwayatPenanganan,
} from "@/types/rekap-pasien";
import { formatNomorHp, formatTanggal, hitungUsia } from "@/utils/format";
import { StatusKunjunganBadge } from "./KunjunganView";
import DetailKunjungan from "./DetailKunjungan";
import RingkasanIdentitasPasien from "./RingkasanIdentitasPasien";
import Info from "../ui/Info";
import Section from "../ui/Section";
import { tanggalPanjang } from "@/utils/date";
import { useTranslations } from "next-intl";

export default function PasienDetailView({
  pasien: p,
  riwayat,
  akses,
}: {
  pasien: Pasien;
  riwayat: RiwayatPenanganan[];
  akses: AksesRekap;
}) {
  const t = useTranslations("Patient");
  const router = useRouter();
  const [tab, setTab] = useState<"identitas" | "riwayat">("identitas");
  const [selectedId, setSelectedId] = useState<number | null>(
    () => riwayat[0]?.idKunjungan ?? null,
  );
  const [isPending, startTransition] = useTransition();
  const usia = hitungUsia(p.tanggalLahir);
  const kelamin = p.jenisKelamin === "P" ? "Perempuan" : "Laki-laki";
  const isBpjs = p.jenisPenjamin === "BPJS Kesehatan (JKN)";
  const hanyaDokter = akses.hanyaDokter;
  const bisaKelola = akses.bisaUbahPasien || akses.bisaHapusPasien;
  const selected =
    riwayat.find((item) => item.idKunjungan === selectedId) ?? null;
  const kembaliHref = hanyaDokter
    ? "/rekap-pasien?tab=saya"
    : "/rekap-pasien?tab=semua";

  async function hapus() {
    const setuju = await konfirmasi({
      judul: t("deleteTitle", { name: p.namaLengkap }),
      pesan: t("deleteMessage"),
      teksYa: t("deleteConfirm"),
      tipe: "bahaya",
    });
    if (!setuju) return;
    startTransition(async () => {
      const res = await deletePasienAction(p.idPasien);
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      toast.success(t("deleted", { name: p.namaLengkap }));
      router.replace("/rekap-pasien?tab=semua");
    });
  }

  return (
    <div className={!hanyaDokter && bisaKelola ? "pb-20 md:pb-0" : undefined}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Link
          href={kembaliHref}
          aria-label={t("backToRecords")}
          className="grid size-9 place-items-center rounded-lg border border-line bg-surface hover:bg-surface-hover md:hidden"
        >
          <ArrowLeft aria-hidden="true" size={17} />
        </Link>
        <h1 className="text-[25px] font-bold tracking-tight md:text-[28px]">
          {p.namaLengkap}
        </h1>
        {!hanyaDokter && (
          <div className="ml-auto hidden gap-2 md:flex">
            {akses.bisaUbahPasien && (
              <Link
                href={`/rekap-pasien/pasien/${p.idPasien}/ubah`}
                className="flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface px-4 text-sm font-semibold shadow-sm hover:bg-surface-hover"
              >
                <Pencil aria-hidden="true" size={15} /> {t("editData")}
              </Link>
            )}
            {akses.bisaHapusPasien && (
              <button
                type="button"
                onClick={hapus}
                disabled={isPending}
                aria-label={t("deleteTitle", { name: p.namaLengkap })}
                title={t("deleteConfirm")}
                className="grid size-10 place-items-center rounded-lg border border-danger-line bg-danger-soft text-danger-ink hover:bg-danger-line disabled:opacity-60"
              >
                <Trash2 aria-hidden="true" size={16} />
              </button>
            )}
          </div>
        )}
      </div>

      {hanyaDokter ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(240px,280px)_1fr]">
          <RingkasanIdentitasPasien
            pasien={p}
            usia={usia}
            kelamin={kelamin}
            isBpjs={isBpjs}
            ringkasDokter
          />
          <div className="space-y-5">
            <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
              <header className="p-5">
                <h2 className="text-[15px] font-bold">{t("visitHistory")}</h2>
              </header>
              {riwayat.length ? (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-140 border-collapse text-left text-sm">
                      <thead className="bg-surface-muted text-[10px] font-bold tracking-wide text-ink-2 uppercase">
                        <tr className="h-10">
                          <th className="pl-5">{t("visitDate")}</th>
                          <th className="px-3">{t("visitService")}</th>
                          <th className="px-3">{t("visitDoctor")}</th>
                          <th className="px-3">{t("diagnosis")}</th>
                          <th className="pr-5">
                            <span className="sr-only">Detail</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {riwayat.map((item) => (
                          <tr
                            key={item.idKunjungan}
                            role="button"
                            tabIndex={0}
                            aria-pressed={selectedId === item.idKunjungan}
                            onClick={() => setSelectedId(item.idKunjungan)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                setSelectedId(item.idKunjungan);
                              }
                            }}
                            className={`h-12 cursor-pointer border-t border-line hover:bg-surface-hover ${
                              selectedId === item.idKunjungan
                                ? "bg-accent-soft/50"
                                : ""
                            }`}
                          >
                            <td className="pl-5 whitespace-nowrap">
                              {formatTanggal(item.tanggal)}
                            </td>
                            <td className="px-3">{item.namaLayanan}</td>
                            <td className="px-3">{item.namaDokter ?? "-"}</td>
                            <td className="px-3">{item.diagnosa ?? "-"}</td>
                            <td className="pr-5 text-right">
                              <ChevronRight
                                aria-hidden="true"
                                size={16}
                                className="inline-block text-ink-3"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="divide-y divide-line md:hidden">
                    {riwayat.map((item) => (
                      <button
                        key={item.idKunjungan}
                        type="button"
                        aria-pressed={selectedId === item.idKunjungan}
                        onClick={() => setSelectedId(item.idKunjungan)}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left ${
                          selectedId === item.idKunjungan
                            ? "bg-accent-soft/50"
                            : "hover:bg-surface-hover"
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs text-ink-3">
                            {formatTanggal(item.tanggal)}
                          </span>
                          <span className="mt-0.5 block truncate text-sm font-semibold">
                            {item.namaLayanan}
                          </span>
                          <span className="mt-1 block text-xs text-ink-2">
                            {item.namaDokter ?? "-"} · {item.diagnosa ?? "-"}
                          </span>
                        </span>
                        <ChevronRight
                          aria-hidden="true"
                          size={16}
                          className="mt-1 shrink-0 text-ink-3"
                        />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="px-5 pb-5 text-sm text-ink-3">
                  {t("historyEmpty")}
                </p>
              )}
            </section>
            {selected && <DetailKunjungan kunjungan={selected} />}
          </div>
        </div>
      ) : (
        <>
          <div role="tablist" className="mb-5 flex gap-6 border-b border-line">
            {(["identitas", "riwayat"] as const).map((tabKey) => (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={tab === tabKey}
                onClick={() => setTab(tabKey)}
                className={`-mb-px border-b-2 px-1 pb-2.5 text-sm font-semibold transition ${
                  tab === tabKey
                    ? "border-emerald-500 text-ink"
                    : "border-transparent text-ink-3 hover:text-ink"
                }`}
              >
                {tabKey === "identitas" ? t("identity") : t("handlingHistory")}
              </button>
            ))}
          </div>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,340px)_1fr]">
            <RingkasanIdentitasPasien
              pasien={p}
              usia={usia}
              kelamin={kelamin}
              isBpjs={isBpjs}
            />
            {tab === "identitas" ? (
              <div className="space-y-5">
                <Section title={t("demographicsShort")}>
                  <Info label="Nama lengkap" value={p.namaLengkap} />
                  <Info label={t("birthPlace")} value={p.tempatLahir} />
                  <Info
                    label={t("birthDate")}
                    value={tanggalPanjang(p.tanggalLahir)}
                  />
                  <Info
                    label={t("age")}
                    value={usia !== null ? `${usia} ${t("years")}` : null}
                  />
                  <Info label="Jenis kelamin" value={kelamin} />
                  <Info label={t("bloodGroup")} value={p.golonganDarah} />
                  <Info label={t("maritalStatus")} value={p.statusPernikahan} />
                  <Info label={t("religion")} value={p.agama} />
                  <Info label={t("occupation")} value={p.pekerjaan} />
                </Section>
                <Section title={t("contact")}>
                  <Info label="Nomor WhatsApp" value={formatNomorHp(p.noHp)} />
                  <Info label="Email" value={p.email} />
                  <Info
                    label={t("domicile")}
                    value={
                      p.alamatDomisili ?? (p.alamat ? t("sameAsId") : null)
                    }
                  />
                  <Info label={t("address")} value={p.alamat} wide />
                  <Info label="Kecamatan" value={p.kecamatan} />
                  <Info label="Kota / Kabupaten" value={p.kotaKabupaten} />
                  <Info label="Provinsi" value={p.provinsi} />
                </Section>
                <Section title={t("insurance")}>
                  <Info label={t("payerType")} value={p.jenisPenjamin} />
                  <Info label={t("bpjs")} value={p.noBpjs} />
                  <Info label={t("fktpOrigin")} value={p.fktpAsal} />
                </Section>
              </div>
            ) : (
              <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
                <header className="flex flex-wrap items-center justify-between gap-2 p-5">
                  <h2 className="text-[15px] font-bold">{t("handlingHistory")}</h2>
                </header>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-180 border-collapse text-left text-sm">
                    <thead className="bg-surface-muted text-[10px] font-bold tracking-wide text-ink-2 uppercase">
                      <tr className="h-10">
                        <th className="pl-5">{t("visitDate")}</th>
                        <th className="px-3">{t("visitCode")}</th>
                        <th className="px-3">{t("clinicService")}</th>
                        <th className="px-3">{t("visitDoctor")}</th>
                        <th className="px-3">{t("nurse")}</th>
                        <th className="px-3">{t("diagnosis")}</th>
                        <th className="pr-5">{t("status")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {riwayat.map((r) => (
                        <tr
                          key={r.idKunjungan}
                          className="h-13 border-t border-line"
                        >
                          <td className="pl-5 whitespace-nowrap">
                            {formatTanggal(r.tanggal)},{" "}
                            {r.jam.replace(":", ".")}
                          </td>
                          <td className="px-3 text-ink-3">{r.kodeKunjungan}</td>
                          <td className="px-3">
                            {r.namaPoli}
                            <span className="block text-xs text-ink-3">
                              {r.namaLayanan}
                            </span>
                          </td>
                          <td className="px-3">{r.namaDokter ?? "-"}</td>
                          <td className="px-3">{r.namaPerawat ?? "-"}</td>
                          <td className="px-3">{r.diagnosa ?? "-"}</td>
                          <td className="pr-5">
                            <StatusKunjunganBadge status={r.status} />
                          </td>
                        </tr>
                      ))}
                      {riwayat.length === 0 && (
                        <tr>
                          <td
                            colSpan={7}
                            className="h-24 text-center text-sm text-ink-3"
                          >
                            {t("historyEmpty")}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
          {bisaKelola && (
            <div className="fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-line bg-surface p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:hidden">
              {akses.bisaHapusPasien && (
                <button
                  type="button"
                  onClick={hapus}
                  disabled={isPending}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-danger-line bg-surface text-sm font-semibold text-danger-ink disabled:opacity-60"
                >
                  <Trash2 aria-hidden="true" size={15} /> {t("deleteConfirm")}
                </button>
              )}
              {akses.bisaUbahPasien && (
                <Link
                  href={`/rekap-pasien/pasien/${p.idPasien}/ubah`}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-500 text-sm font-semibold text-white"
                >
                  <Pencil aria-hidden="true" size={15} /> {t("editData")}
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
