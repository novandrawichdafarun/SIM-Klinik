import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import TambahAkunForm from "@/components/akun/TambahAkunForm";
import { useTranslations } from "next-intl";

export const metadata = { title: "Tambah Akun - ERM Klinik Pratama" };

export default function TambahAkunPage({
  searchParams,
}: PageProps<"/akun/tambah">) {
  const t = useTranslations("Pages");

  return (
    <AppShell>
      <main className="mx-auto max-w-3xl px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("manageAccounts"), href: "/akun" },
            { label: t("addAccount") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight md:text-[28px]">
          {t("addAccount")}
        </h1>
        <Suspense
          fallback={
            <div className="h-80 animate-pulse rounded-xl bg-surface" />
          }
        >
          <TambahAkunForm searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
