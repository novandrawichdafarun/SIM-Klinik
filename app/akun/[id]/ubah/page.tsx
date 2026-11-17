import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import UbahAkunForm from "@/components/akun/UbahAkunForm";
import { useTranslations } from "next-intl";

export const metadata = { title: "Ubah Akun - ERM Klinik Pratama" };

export default function UbahAkunPage({ params }: PageProps<"/akun/[id]/ubah">) {
  const t = useTranslations("Pages");

  return (
    <AppShell>
      <main className="mx-auto max-w-3xl px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("manageAccounts"), href: "/akun" },
            { label: t("editAccount") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight md:text-[28px]">
          {t("editAccount")}
        </h1>
        <Suspense
          fallback={
            <div className="h-80 animate-pulse rounded-xl bg-surface" />
          }
        >
          <UbahAkunForm params={params} />
        </Suspense>
      </main>
    </AppShell>
  );
}
