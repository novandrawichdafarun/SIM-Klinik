import { Suspense } from "react";
import AppShell from "@/components/layouts/AppShell";
import ReimburseDetailContent from "@/components/reimburse/ReimburseDetailContent";

export default function DetailReimbursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <AppShell>
      <main className="px-4 py-4.5 md:px-6 md:py-6">
        <Suspense
          fallback={<div className="h-96 animate-pulse rounded-xl bg-surface shadow-sm" />}
        >
          <ReimburseDetailContent params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </AppShell>
  );
}
