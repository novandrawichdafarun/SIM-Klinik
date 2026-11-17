import { getInvoicePublikAction } from "@/actions/invoice";
import ErrorBox from "../ui/ErrorBox";
import InvoiceKertas from "./InvoiceKertas";
import { Link, Star } from "lucide-react";
import { getTranslations } from "next-intl/server";

export default async function InvoicePasienContent({
  params,
}: Pick<PageProps<"/invoice-pasien/[token]">, "params">) {
  const { token } = await params;
  const t = await getTranslations("Invoice");
  const res = await getInvoicePublikAction(token);
  if (!res.success || !res.data) {
    return (
      <ErrorBox
        message={res.success ? t("invoiceNotFound") : res.error}
      />
    );
  }
  const i = res.data;
  return (
    <div className="space-y-5">
      <InvoiceKertas invoice={i} />
      <section className="flex flex-col items-start gap-3 rounded-xl border border-line bg-surface p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">
            {i.rating
              ? t("thanksForRating")
              : t("howWasService")}
          </p>
          <p className="text-sm text-ink-3">
            {i.rating
              ? t("ratingHelps")
              : t("ratingPrompt")}
          </p>
        </div>
        {!i.rating && (
          <Link
            href={`/rating/${token}`}
            className="flex h-10 items-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600"
          >
            <Star aria-hidden="true" size={16} /> {t("giveRating")}
          </Link>
        )}
      </section>
    </div>
  );
}
