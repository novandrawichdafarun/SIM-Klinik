import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import TarifJasaContent from "@/components/tarif-jasa/TarifJasaContent";
import { useTranslations } from "next-intl";

export const metadata = { title: "Tarif Jasa Pelayanan - ERM Klinik Pratama" };

export default function TarifJasaPage() {
  const t = useTranslations("Pages");

  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("serviceRates") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight md:text-[28px]">
          {t("serviceRates")}
        </h1>
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl bg-surface shadow-sm" />
          }
        >
          <TarifJasaContent />
        </Suspense>
      </main>
    </AppShell>
  );
}
