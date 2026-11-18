import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import DashboardContent from "@/components/dashboard/DashboardContent";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";

export const metadata = { title: "Dashboard - ERM Klinik Pratama" };

export default async function DashboardPage() {
  const t = await getTranslations("Pages");
  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb items={[{ label: t("home") }, { label: t("dashboard") }]} />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight md:text-[28px]">
          {t("dashboard")}
        </h1>
        <Suspense
          fallback={
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-32 animate-pulse rounded-xl bg-surface" />
                ))}
              </div>
              <div className="h-72 animate-pulse rounded-xl bg-surface" />
            </div>
          }
        >
          <DashboardContent />
        </Suspense>
      </main>
    </AppShell>
  );
}
