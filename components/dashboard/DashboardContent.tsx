import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarCheck,
  ClipboardCheck,
  Clock,
  FilePlus2,
  ReceiptText,
  Star,
  Stethoscope,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { getDashboardAction } from "@/actions/dashboard";
import ErrorBox from "@/components/ui/ErrorBox";
import type {
  AntreanDashboard,
  DashboardAdmin,
  DashboardDokter,
  DashboardPerawat,
  DashboardPimpinan,
} from "@/types/dashboard";
import { formatDesimal, formatRupiah, formatTanggal } from "@/utils/format";
import { BarisTugas, DaftarBar, KartuAngka, Panel } from "./DashboardBits";

type T = Awaited<ReturnType<typeof getTranslations<"Dashboard">>>;

const rating = (n: number | null) => (n === null ? "–" : `${formatDesimal(n)} / 5`);

/** Antrean pasien dokter/perawat; tombol menuju halaman Pemeriksaan & Diagnosa */
function DaftarAntrean({
  items,
  t,
  peran,
}: {
  items: AntreanDashboard[];
  t: T;
  peran: "dokter" | "perawat";
}) {
  if (items.length === 0) {
    return <p className="px-4 pb-5 text-sm text-ink-3 md:px-5">{t("queueEmpty")}</p>;
  }
  return (
    <ul>
      {items.map((k) => {
        const siap = peran === "dokter" && k.sudahDiperiksa;
        return (
          <li
            key={k.idKunjungan}
            className="flex items-center gap-3 border-t border-line px-4 py-3 md:px-5"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{k.namaPasien}</p>
              <p className="text-xs text-ink-3">
                {k.NoRM} · {k.namaPoli} · {formatTanggal(k.tanggal)} {k.jam.replace(":", ".")}
              </p>
            </div>
            {peran === "dokter" && (
              <span
                className={`hidden rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:inline-flex ${
                  siap ? "bg-accent-soft text-accent-ink" : "bg-neutral-soft text-ink-2"
                }`}
              >
                {siap ? t("examined") : t("notExamined")}
              </span>
            )}
            <Link
              href={`/rekap-pasien/kunjungan/${k.idKunjungan}/periksa${siap ? "?tab=diagnosa" : ""}`}
              className={`flex h-8 shrink-0 items-center rounded-lg px-3 text-xs font-semibold ${
                peran === "perawat" || siap
                  ? "bg-emerald-500 text-white hover:bg-emerald-600"
                  : "border border-line hover:bg-surface-hover"
              }`}
            >
              {peran === "perawat" ? t("examine") : siap ? t("diagnose") : t("view")}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Pimpinan({ d, t }: { d: DashboardPimpinan; t: T }) {
  const k = d.kunjunganHariIni;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <KartuAngka
          ikon={CalendarCheck}
          label={t("visitsToday")}
          nilai={String(k.total)}
          catatan={t("visitsBreakdown", { waiting: k.menunggu, done: k.selesai })}
          href="/rekap-pasien"
        />
        <KartuAngka
          ikon={ArrowUpRight}
          nada="toska"
          label={t("incomeMonth")}
          nilai={formatRupiah(d.pemasukanBulanIni)}
          href="/keuangan"
        />
        <KartuAngka
          ikon={ArrowDownRight}
          nada="oranye"
          label={t("expenseMonth")}
          nilai={formatRupiah(d.pengeluaranBulanIni)}
          href="/keuangan"
        />
        <KartuAngka
          ikon={Star}
          label={t("clinicRating")}
          nilai={rating(d.ratingKlinik)}
          catatan={t("ratingCount30", { count: d.jumlahRating })}
          href="/invoice-digital"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Panel judul={t("needsAction")}>
          <BarisTugas label={t("pendingClaims")} jumlah={d.perluTindakan.klaimJasa} />
          <BarisTugas
            label={t("pendingReimburse")}
            jumlah={d.perluTindakan.reimburse}
            href="/verifikasi-reimburse"
          />
          <BarisTugas
            label={t("invoiceNotCreated")}
            jumlah={d.perluTindakan.invoiceBelumDibuat}
            href="/invoice-digital"
          />
          <BarisTugas
            label={t("invoiceNotSent")}
            jumlah={d.perluTindakan.invoiceBelumDikirim}
            href="/invoice-digital"
          />
          <div className="h-2" />
        </Panel>
        <Panel judul={t("visitsPerPoli")}>
          <DaftarBar data={d.kunjunganPerPoli} kosong={t("noVisitsMonth")} />
        </Panel>
        <Panel judul={t("topServices")} href="/laporan-layanan" teksTautan={t("seeReport")}>
          <DaftarBar data={d.layananTeratas} kosong={t("noServicesMonth")} />
        </Panel>
      </div>
    </>
  );
}

function Dokter({ d, t }: { d: DashboardDokter; t: T }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <KartuAngka
          ikon={Stethoscope}
          label={t("readyToDiagnose")}
          nilai={String(d.siapDiagnosa)}
          catatan={t("waitingNurse", { count: d.belumDiperiksa })}
          href="/rekap-pasien?tab=saya"
        />
        <KartuAngka
          ikon={ClipboardCheck}
          nada="toska"
          label={t("doneToday")}
          nilai={String(d.selesaiHariIni)}
          catatan={t("patientsMonth", { count: d.pasienBulanIni })}
          href="/kinerja-saya"
        />
        <KartuAngka
          ikon={Star}
          nada="oranye"
          label={t("myRating")}
          nilai={rating(d.rating)}
          catatan={t("reviewCount", { count: d.jumlahUlasan })}
          href="/kinerja-saya"
        />
        <KartuAngka
          ikon={Wallet}
          label={t("unclaimedFees")}
          nilai={formatRupiah(d.jasaBelumDiklaim)}
          catatan={t("unclaimedCount", { count: d.jumlahJasaBelumDiklaim })}
          href="/jasa-pelayanan"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Panel judul={t("diagnosisQueue")} href="/rekap-pasien?tab=saya" teksTautan={t("seeAll")}>
          <DaftarAntrean items={d.antrean} t={t} peran="dokter" />
          <div className="h-2" />
        </Panel>
        <Panel judul={t("latestReviews")} href="/kinerja-saya" teksTautan={t("seeAll")}>
          {d.ulasanTerbaru.length === 0 ? (
            <p className="px-4 pb-5 text-sm text-ink-3 md:px-5">{t("noReviews")}</p>
          ) : (
            <ul>
              {d.ulasanTerbaru.map((u) => (
                <li key={u.idRating} className="border-t border-line px-4 py-3 md:px-5">
                  <p className="flex items-center gap-1 text-xs font-semibold">
                    <Star aria-hidden="true" size={13} className="fill-amber-400 text-amber-400" />
                    {u.nilai}/5
                    <span className="font-normal text-ink-3">· {formatTanggal(u.tanggal)}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-2">{u.ulasan}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="h-2" />
        </Panel>
      </div>
    </>
  );
}

function Perawat({ d, t }: { d: DashboardPerawat; t: T }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <KartuAngka
          ikon={Clock}
          nada="oranye"
          label={t("toExamine")}
          nilai={String(d.belumDiperiksa)}
          catatan={t("assignedToday", { count: d.ditugaskanHariIni })}
          href="/rekap-pasien"
        />
        <KartuAngka
          ikon={ClipboardCheck}
          nada="toska"
          label={t("examinedToday")}
          nilai={String(d.diperiksaHariIni)}
          catatan={t("patientsMonth", { count: d.pasienBulanIni })}
          href="/kinerja-saya"
        />
        <KartuAngka
          ikon={Star}
          label={t("myRating")}
          nilai={rating(d.rating)}
          catatan={t("reviewCount", { count: d.jumlahUlasan })}
          href="/kinerja-saya"
        />
        <KartuAngka
          ikon={Wallet}
          label={t("unclaimedFees")}
          nilai={formatRupiah(d.jasaBelumDiklaim)}
          catatan={t("unclaimedCount", { count: d.jumlahJasaBelumDiklaim })}
          href="/jasa-pelayanan"
        />
      </div>

      <Panel judul={t("examQueue")} href="/rekap-pasien" teksTautan={t("seeAll")} className="mt-5">
        <DaftarAntrean items={d.antrean} t={t} peran="perawat" />
        <div className="h-2" />
      </Panel>
    </>
  );
}

function Admin({ d, t }: { d: DashboardAdmin; t: T }) {
  const k = d.kunjunganHariIni;
  const statusCls = {
    menunggu: "bg-warning-soft text-warning-ink",
    selesai: "bg-accent-soft text-accent-ink",
    batal: "bg-neutral-soft text-ink-2",
  };
  return (
    <>
      {(d.bisaDaftarKunjungan || d.bisaInvoice) && (
        <div className="mb-5 flex flex-wrap gap-2.5">
          {d.bisaDaftarKunjungan && (
            <Link
              href="/rekap-pasien/kunjungan/tambah"
              className="flex h-10 items-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600"
            >
              <FilePlus2 aria-hidden="true" size={16} /> {t("registerVisit")}
            </Link>
          )}
          {d.bisaDaftarKunjungan && (
            <Link
              href="/rekap-pasien/pasien/tambah"
              className="flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-hover"
            >
              <UserPlus aria-hidden="true" size={16} /> {t("addPatient")}
            </Link>
          )}
          {d.bisaInvoice && (
            <Link
              href="/invoice-digital"
              className="flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-hover"
            >
              <ReceiptText aria-hidden="true" size={16} /> {t("openInvoices")}
            </Link>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <KartuAngka
          ikon={CalendarCheck}
          label={t("visitsToday")}
          nilai={String(k.total)}
          catatan={t("visitsBreakdown", { waiting: k.menunggu, done: k.selesai })}
          href="/rekap-pasien"
        />
        <KartuAngka
          ikon={ReceiptText}
          nada="oranye"
          label={t("invoiceNotCreated")}
          nilai={String(d.invoiceBelumDibuat)}
          href={d.bisaInvoice ? "/invoice-digital" : undefined}
        />
        <KartuAngka
          ikon={ArrowUpRight}
          nada="toska"
          label={t("invoiceNotSent")}
          nilai={String(d.invoiceBelumDikirim)}
          href={d.bisaInvoice ? "/invoice-digital" : undefined}
        />
        <KartuAngka
          ikon={Users}
          nada="netral"
          label={t("newPatients")}
          nilai={String(d.pasienBaruMingguIni)}
        />
      </div>

      <Panel
        judul={t("todayVisits")}
        href="/rekap-pasien"
        teksTautan={t("seeAll")}
        className="mt-5"
      >
        {d.daftarKunjungan.length === 0 ? (
          <p className="px-4 pb-5 text-sm text-ink-3 md:px-5">{t("noVisitsToday")}</p>
        ) : (
          <ul>
            {d.daftarKunjungan.map((v) => (
              <li
                key={v.idKunjungan}
                className="flex items-center gap-3 border-t border-line px-4 py-3 md:px-5"
              >
                <span className="w-12 shrink-0 text-sm tabular-nums">
                  {v.jam.replace(":", ".")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{v.namaPasien}</p>
                  <p className="truncate text-xs text-ink-3">
                    {v.namaPoli} · {v.namaDokter ?? "-"}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusCls[v.status]}`}
                >
                  {t(`status.${v.status}`)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="h-2" />
      </Panel>
    </>
  );
}

/** Isi Dashboard Utama; tampilan menyesuaikan peran pengguna yang login */
export default async function DashboardContent() {
  const [res, t] = await Promise.all([getDashboardAction(), getTranslations("Dashboard")]);
  if (!res.success || !res.data) {
    return <ErrorBox message={res.success ? "Data tidak tersedia." : res.error} />;
  }
  const d = res.data;

  return (
    <>
      {d.peran === "pimpinan" && <Pimpinan d={d} t={t} />}
      {d.peran === "dokter" && <Dokter d={d} t={t} />}
      {d.peran === "perawat" && <Perawat d={d} t={t} />}
      {d.peran === "admin" && <Admin d={d} t={t} />}
    </>
  );
}
