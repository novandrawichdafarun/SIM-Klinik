import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import JasaPelayananContent from "@/components/jasa-pelayanan/JasaPelayananContent";
import { useTranslations } from "next-intl";

export const metadata = { title: "Jasa Pelayanan Saya - ERM Klinik Pratama" };

export default function JasaPelayananPage({
  searchParams,
}: PageProps<"/jasa-pelayanan">) {
  const t = useTranslations("Pages");

  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("myFees") },
          ]}
        />
        <h1 className="text-[25px] font-bold tracking-tight md:text-[28px]">
          {t("myFees")}
        </h1>
        <p className="mt-1 mb-6 text-sm text-ink-3">
          {t("myFeesDescription")}
        </p>
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl bg-surface shadow-sm" />
          }
        >
          <JasaPelayananContent searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
