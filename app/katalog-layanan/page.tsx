import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import KatalogLayananData from "@/components/katalog-layanan/KatalogLayananData";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Katalog Layanan - ERM Klinik Pratama" };

export default async function Page({
  searchParams,
}: PageProps<"/katalog-layanan">) {
  const t = await getTranslations("Pages");

  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("serviceCatalog") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight">
          {t("serviceCatalog")}
        </h1>
        <Suspense fallback={<p>{t("loadingServiceCatalog")}</p>}>
          <KatalogLayananData searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
