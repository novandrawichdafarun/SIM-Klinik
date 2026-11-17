import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import TambahLayananForm from "@/components/katalog-layanan/TambahLayananForm";
import { getTranslations } from "next-intl/server";

export default async function Page() {
  const t = await getTranslations("Pages");
  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("serviceCatalog"), href: "/katalog-layanan" },
            { label: t("addService") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold">{t("addService")}</h1>
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl bg-surface" />
          }
        >
          <TambahLayananForm />
        </Suspense>
      </main>
    </AppShell>
  );
}
