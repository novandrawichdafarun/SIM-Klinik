import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import TambahKaryawanForm from "@/components/karyawan/TambahKaryawanForm";
import { useTranslations } from "next-intl";

export const metadata = { title: "Tambah Karyawan - ERM Klinik Pratama" };

export default function TambahKaryawanPage() {
  const t = useTranslations("Pages");

  return (
    <AppShell>
      <main className="mx-auto max-w-4xl px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: t("home"), href: "/dashboard" },
            { label: t("manageEmployees"), href: "/karyawan" },
            { label: t("addEmployee") },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight md:text-[28px]">
          {t("addEmployee")}
        </h1>
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl bg-surface" />
          }
        >
          <TambahKaryawanForm />
        </Suspense>
      </main>
    </AppShell>
  );
}
