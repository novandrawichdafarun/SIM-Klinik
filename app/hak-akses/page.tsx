import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import HakAksesContent from "@/components/hak-akses/HakAksesContent";
import { useTranslations } from "next-intl";

export const metadata = { title: "Hak Akses Karyawan - ERM Klinik Pratama" };

export default function HakAksesPage({
  searchParams,
}: PageProps<"/hak-akses">) {
  const t = useTranslations("Pages");

  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("settings") },
            { label: t("accessRightsPage") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight md:text-[28px]">
          {t("accessRightsPage")}
        </h1>
        <Suspense
          fallback={
            <div className="h-150 animate-pulse rounded-xl bg-surface shadow-sm" />
          }
        >
          <HakAksesContent searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
