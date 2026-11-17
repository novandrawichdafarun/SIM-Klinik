import { getInvoiceHarianAction } from "@/actions/invoice";
import ErrorBox from "../ui/ErrorBox";
import InvoiceHarianView from "./InvoiceHarianView";
import { getTranslations } from "next-intl/server";

export default async function InvoiceDigitalContent({
  searchParams,
}: Pick<PageProps<"/invoice-digital">, "searchParams">) {
  const sp = await searchParams;
  const t = await getTranslations("Invoice");
  const str = (k: string) =>
    typeof sp[k] === "string" ? (sp[k] as string) : "";
  const q = str("q");
  const res = await getInvoiceHarianAction({ tanggal: str("tanggal"), q });
  if (!res.success || !res.data) {
    return (
      <ErrorBox message={res.success ? t("dataUnavailable") : res.error} />
    );
  }
  return <InvoiceHarianView key={res.data.tanggal} data={res.data} q={q} />;
}
