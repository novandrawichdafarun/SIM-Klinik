import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import AkunList from "@/components/akun/AkunList";
import { useTranslations } from "next-intl";

export const metadata = { title: "Kelola Akun - ERM Klinik Pratama" };

export default function AkunPage({ searchParams }: PageProps<"/akun">) {
  const t = useTranslations("Pages");

  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("manageAccounts") },
          ]}
        />
        <h1 className="text-[25px] font-bold tracking-tight md:text-[28px]">
          {t("manageAccounts")}
        </h1>
        <p className="mt-1 mb-6 text-sm text-ink-3">
          {t("employeeAccountsDescription")}
        </p>
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl bg-surface shadow-sm" />
          }
        >
          <AkunList searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
