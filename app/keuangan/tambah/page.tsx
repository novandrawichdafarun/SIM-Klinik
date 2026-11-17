import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { getTranslations } from "next-intl/server";
import TambahKeuanganForm from "@/components/keuangan/TambahKeuanganForm";

export default async function Page() {
  const t = await getTranslations("Pages");
  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("finance"), href: "/keuangan" },
            { label: t("addFinance") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold">{t("addFinance")}</h1>
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl bg-surface" />
          }
        >
          <TambahKeuanganForm />
        </Suspense>
      </main>
    </AppShell>
  );
}
