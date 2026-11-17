import KeuanganData from "@/components/keuangan/KeuanganData";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Keuangan - ERM Klinik Pratama" };

export default async function Page({ searchParams }: PageProps<"/keuangan">) {
  const t = await getTranslations("Pages");

  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("finance") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight">{t("finance")}</h1>
        <Suspense fallback={<p>{t("loadingFinance")}</p>}>
          <KeuanganData searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
