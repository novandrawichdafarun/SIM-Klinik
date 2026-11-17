import { getInvoicePublikAction } from "@/actions/invoice";
import ErrorBox from "../ui/ErrorBox";
import { formatTanggal } from "@/utils/format";
import { CircleCheck } from "lucide-react";
import { NAMA_KLINIK } from "@/libs/klinik";
import Bintang from "./Bintang";
import RatingForm from "./RatingForm";
import { getTranslations } from "next-intl/server";

export default async function RatingContent({
  params,
}: Pick<PageProps<"/rating/[token]">, "params">) {
  const { token } = await params;
  const t = await getTranslations("Invoice");
  const res = await getInvoicePublikAction(token);
  if (!res.success || !res.data) {
    return <ErrorBox message={res.success ? t("ratingLinkInvalid") : res.error} />;
  }
  const i = res.data;

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">{t("howWasService")}</h1>
      <p className="mt-1 mb-5 text-sm text-ink-3">
        {t("visitRatingIntro", {
          patient: i.namaPasien,
          clinic: i.namaPoli,
          date: formatTanggal(i.tglKunjungan),
        })}
      </p>

      {i.rating ? (
        <section className="flex flex-col items-center gap-3 rounded-xl border border-line bg-surface p-8 text-center shadow-sm">
          <CircleCheck aria-hidden="true" size={40} className="text-emerald-500" />
          <h2 className="text-lg font-bold">{t("ratingSubmitted")}</h2>
          <p className="text-sm text-ink-3">
            {t("thanksForRatingClinic", { clinic: NAMA_KLINIK })}
          </p>
          <dl className="mt-2 w-full max-w-xs space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt>{t("doctor")}</dt>
              <dd><Bintang nilai={i.rating.nilaiDokter} /></dd>
            </div>
            {i.rating.nilaiPerawat !== null && (
              <div className="flex items-center justify-between">
                <dt>{t("nurse")}</dt>
                <dd><Bintang nilai={i.rating.nilaiPerawat} /></dd>
              </div>
            )}
            <div className="flex items-center justify-between">
              <dt>{t("clinic")}</dt>
              <dd><Bintang nilai={i.rating.nilaiKlinik} /></dd>
            </div>
          </dl>
        </section>
      ) : (
        <RatingForm
          token={token}
          namaDokter={i.namaDokter}
          namaPerawat={i.namaPerawat}
        />
      )}
    </>
  );
}
