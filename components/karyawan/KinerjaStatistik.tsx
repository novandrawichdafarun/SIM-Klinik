import { Star } from "lucide-react";
import MonthlyChart from "@/components/charts/MonthlyChart";
import Card from "@/components/ui/Card";
import type { KinerjaDokter, RatingDokterStats } from "@/types/kinerja";
import { formatDesimal, formatTanggal } from "@/utils/format";
import { useTranslations } from "next-intl";

function Stars({ value, size = 14, label }: { value: number; size?: number; label: string }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} / 5 ${label}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden="true"
          size={size}
          className={i <= value ? "fill-chart text-chart" : "text-ink-faint"}
        />
      ))}
    </span>
  );
}

export function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5 shadow-sm">
      <p className="text-xs text-ink-3">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

/** Baris "label .... angka" + bar proporsi (track = langkah lebih terang dari hijau yang sama) */
function ProportionRow({
  label,
  value,
  total,
}: {
  label: React.ReactNode;
  value: number;
  total: number;
}) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-semibold tabular-nums">{value.toLocaleString("id-ID")}</span>
      </div>
      <div className="h-1.5 rounded-full bg-chart-track">
        <div className="h-1.5 rounded-full bg-chart" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function ratingDomain(rating: RatingDokterStats): [number, number] {
  const values = rating.ratingPerBulan.map((b) => b.nilai).filter((v): v is number => v !== null);
  if (values.length === 0) return [4, 5];
  const min = Math.max(1, Math.floor(Math.min(...values) * 2) / 2 - 0.5);
  return [Math.min(min, 4), 5];
}

function LayananDitanganiCard({ kinerja }: { kinerja: KinerjaDokter }) {
  const t = useTranslations("Employee");
  return (
    <Card title={t("performanceServices")}>
      {kinerja.layananDitangani.length > 0 ? (
        <div className="space-y-3">
          {kinerja.layananDitangani.map((l) => (
            <ProportionRow
              key={l.namaLayanan}
              label={l.namaLayanan}
              value={l.jumlah}
              total={kinerja.pasienDitangani}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-ink-3">{t("noServices")}</p>
      )}
    </Card>
  );
}

function PasienPerBulanCard({ kinerja }: { kinerja: KinerjaDokter }) {
  const t = useTranslations("Employee");
  return (
    <Card title={t("patientsPerMonth")}>
      <MonthlyChart
        type="bar"
        data={kinerja.pasienPerBulan}
        label={t("patientsPerMonthLabel")}
        emptyText={t("noPatients")}
      />
    </Card>
  );
}

/**
 * Statistik kinerja karyawan: rating pengunjung (dokter/perawat) + pasien & layanan ditangani.
 * `rating = null` → bagian rating disembunyikan (karyawan yang tidak dinilai pengunjung).
 * Dipakai di Detail Karyawan dan Kinerja Saya.
 */
export default function KinerjaStatistik({
  rating,
  kinerja,
}: {
  rating: RatingDokterStats | null;
  kinerja: KinerjaDokter;
}) {
  const t = useTranslations("Employee");
  if (!rating) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <StatTile
            label={t("patientsHandled")}
            value={kinerja.pasienDitangani.toLocaleString("id-ID")}
          />
          <StatTile
            label={t("serviceTypes")}
            value={kinerja.layananDitangani.length.toLocaleString("id-ID")}
          />
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <PasienPerBulanCard kinerja={kinerja} />
          <LayananDitanganiCard kinerja={kinerja} />
        </div>
      </div>
    );
  }

  const tingkatUlasan =
    kinerja.pasienDitangani > 0
      ? `${Math.round((rating.jumlahUlasan / kinerja.pasienDitangani) * 100)}%`
      : "–";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label={t("rating")}
          value={rating.rataRata !== null ? `${formatDesimal(rating.rataRata)} / 5` : "–"}
        />
        <StatTile label={t("reviews")} value={rating.jumlahUlasan.toLocaleString("id-ID")} />
        <StatTile
          label={t("patientsHandled")}
          value={kinerja.pasienDitangani.toLocaleString("id-ID")}
        />
        <StatTile label={t("reviewRate")} value={tingkatUlasan} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={t("ratingPerMonth")}>
          <MonthlyChart
            type="line"
            data={rating.ratingPerBulan}
            label={t("ratingAveragePerMonth")}
            decimals={1}
            yDomain={ratingDomain(rating)}
            emptyText={t("noRatingPeriod")}
          />
        </Card>
        <PasienPerBulanCard kinerja={kinerja} />

        <Card title={t("ratingDistribution")}>
          {rating.jumlahUlasan > 0 ? (
            <div className="space-y-2.5">
              {[5, 4, 3, 2, 1].map((bintang) => (
                <ProportionRow
                  key={bintang}
                  label={
                    <span className="flex items-center gap-1">
                      {bintang}
                      <Star aria-hidden="true" size={13} className="fill-chart text-chart" />
                      <span className="sr-only">{t("star")}</span>
                    </span>
                  }
                  value={rating.distribusi[bintang - 1]}
                  total={rating.jumlahUlasan}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-3">{t("noRatingPeriod")}</p>
          )}
        </Card>

        <LayananDitanganiCard kinerja={kinerja} />
      </div>

      <Card title={t("recentReviews")}>
        {rating.ulasanTerbaru.length > 0 ? (
          <ul className="divide-y divide-line">
            {rating.ulasanTerbaru.map((u) => (
              <li
                key={u.idRating}
                className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-center sm:gap-4"
              >
                <Stars value={u.nilai} label={t("star")} />
                <p className="flex-1">{u.ulasan}</p>
                <time className="text-xs text-ink-3">{formatTanggal(u.tanggal)}</time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-3">{t("noVisitorReviews")}</p>
        )}
      </Card>
    </div>
  );
}
