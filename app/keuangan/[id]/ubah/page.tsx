import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import UbahKeuanganForm from "@/components/keuangan/UbahKeuanganForm";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default async function Page({ params }: PageProps<"/keuangan/[id]/ubah">) {
  const t = await getTranslations("Pages");
  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("finance"), href: "/keuangan" },
            { label: t("editFinance") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold">{t("editFinance")}</h1>
        <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" />}>
          <UbahKeuanganForm params={params} />
        </Suspense>
      </main>
    </AppShell>
  );
}
