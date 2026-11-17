import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import LaporanLayananContent from "@/components/laporan-layanan/LaporanLayananContent";
import { useTranslations } from "next-intl";

export const metadata = { title: "Laporan Layanan - ERM Klinik Pratama" };

type Props = PageProps<"/laporan-layanan">;

export default function Page(props: Props) {
  const t = useTranslations("Pages");

  return (
    <Suspense
      fallback={
        <AppShell>
          <main className="px-4 py-4.5 md:px-6 md:py-6">{t("loadingReports")}</main>
        </AppShell>
      }
    >
      <LaporanLayananContent {...props} />
    </Suspense>
  );
}
