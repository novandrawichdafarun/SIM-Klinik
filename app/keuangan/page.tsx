import KeuanganData from "@/components/keuangan/KeuanganData";
import AppShell from "@/components/layouts/AppShell";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { Suspense } from "react";

export const metadata = { title: "Keuangan - ERM Klinik Pratama" };

export default async function Page({ searchParams }: PageProps<"/keuangan">) {
  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Breadcrumb
          items={[
            { label: "Beranda", href: "/dashboard" },
            { label: "Keuangan" },
          ]}
        />
        <h1 className="mb-6 text-[25px] font-bold tracking-tight">Keuangan</h1>
        <Suspense fallback={<p>Memuat data keuangan...</p>}>
          <KeuanganData searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
