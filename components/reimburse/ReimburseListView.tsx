"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import type { ReimburseItem, StatusReimburseFilter } from "@/types/reimburse";
import { formatRupiah } from "@/utils/format";

const FILTERS: { value: StatusReimburseFilter; key: string }[] = [
  { value: "semua", key: "all" },
  { value: "diajukan", key: "submitted" },
  { value: "disetujui", key: "approved" },
  { value: "ditolak", key: "rejected" },
];

export default function ReimburseListView({
  items,
  q,
  status,
  failed,
}: {
  items: ReimburseItem[];
  q: string;
  status: StatusReimburseFilter;
  failed: boolean;
}) {
  const t = useTranslations("Reimburse");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function filterUrl(nextStatus: StatusReimburseFilter) {
    const next = new URLSearchParams(searchParams.toString());
    if (nextStatus === "semua") next.delete("status");
    else next.set("status", nextStatus);
    const url = next.toString() ? `${pathname}?${next}` : pathname;
    startTransition(() => router.push(url, { scroll: false }));
  }

  const statusLabel = (value: ReimburseItem["status"]) =>
    t(value === "diajukan" ? "submitted" : value === "disetujui" ? "approved" : "rejected");
  const date = (value: string) =>
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(new Date(`${value}T00:00:00Z`));
  const itemHref = (id: string) => {
    const queryString = searchParams.toString();
    return `/verifikasi-reimburse/${encodeURIComponent(id)}${queryString ? `?${queryString}` : ""}`;
  };
  const empty = !failed && items.length === 0;
  const hasSearch = Boolean(q || status !== "semua");

  return (
    <>
      <Breadcrumb
        items={[
          { label: t("home"), href: "/dashboard" },
          { label: t("title") },
        ]}
      />
      <h1 className="mb-6 text-[25px] font-bold tracking-tight md:text-[28px]">{t("title")}</h1>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <SearchInput
          key={q}
          initialQuery={q}
          pathname={pathname}
          queryString={searchParams.toString()}
        />
        <div role="group" aria-label={t("filtersLabel")} className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => filterUrl(filter.value)}
              aria-pressed={status === filter.value}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                status === filter.value
                  ? "border-emerald-500 bg-accent-soft text-accent-ink"
                  : "border-line bg-surface hover:bg-surface-hover"
              }`}
            >
              {t(filter.key)}
            </button>
          ))}
        </div>
      </div>

      {failed ? (
        <div role="alert" className="rounded-xl bg-danger-soft p-4 text-sm text-danger-ink">
          {t("listLoadError")}
        </div>
      ) : empty ? (
        <section className="rounded-xl border border-line bg-surface px-5 py-14 text-center shadow-sm">
          <h2 className="text-base font-semibold">
            {hasSearch ? t("emptySearchTitle") : t("emptyTitle")}
          </h2>
          <p className="mt-1 text-sm text-ink-3">
            {hasSearch ? t("emptySearchDescription") : t("emptyDescription")}
          </p>
        </section>
      ) : (
        <>
          <section
            aria-busy={pending}
            className={`hidden overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition-opacity md:block ${
              pending ? "opacity-60" : ""
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-190 border-collapse text-left text-sm">
                <thead className="bg-surface-muted text-[10px] font-bold tracking-wide text-ink-2 uppercase">
                  <tr className="h-10">
                    <th className="pl-5">{t("applicant")}</th>
                    <th className="px-3">{t("submissionDate")}</th>
                    <th className="px-3">{t("category")}</th>
                    <th className="px-3">{t("amount")}</th>
                    <th className="px-3">{t("status")}</th>
                    <th className="pr-5 text-right">{t("action")}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.idReimburse} className="h-16 border-t border-line">
                      <td className="py-3 pl-5">
                        <p className="font-semibold">{item.namaPemohon}</p>
                        <p className="mt-0.5 text-xs text-ink-3">
                          {item.jabatan} · {item.namaPoli}
                        </p>
                      </td>
                      <td className="px-3">{date(item.tglPengajuan)}</td>
                      <td className="px-3">{item.kategori}</td>
                      <td className="px-3 font-semibold tabular-nums">{formatRupiah(item.nominal)}</td>
                      <td className="px-3">
                        <StatusPill status={item.status} label={statusLabel(item.status)} />
                      </td>
                      <td className="pr-5 text-right">
                        <Link
                          href={itemHref(item.idReimburse)}
                          aria-label={t("openDetails", { name: item.namaPemohon })}
                          className="inline-grid size-9 place-items-center rounded-lg border border-line hover:bg-surface-hover"
                        >
                          <ChevronRight aria-hidden="true" size={17} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section
            aria-busy={pending}
            className={`grid gap-3 md:hidden ${pending ? "opacity-60" : ""}`}
          >
            {items.map((item) => (
              <Link
                key={item.idReimburse}
                href={itemHref(item.idReimburse)}
                aria-label={t("openDetails", { name: item.namaPemohon })}
                className="rounded-xl border border-line bg-surface p-4 shadow-sm transition hover:bg-surface-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.namaPemohon}</p>
                    <p className="mt-0.5 text-xs text-ink-3">
                      {item.jabatan} · {item.namaPoli}
                    </p>
                  </div>
                  <ChevronRight aria-hidden="true" size={17} className="mt-1 shrink-0 text-ink-3" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-xs">
                  <InfoCell label={t("submissionDate")} value={date(item.tglPengajuan)} />
                  <InfoCell label={t("category")} value={item.kategori} />
                  <InfoCell label={t("amount")} value={formatRupiah(item.nominal)} />
                  <div>
                    <span className="mb-1 block text-ink-3">{t("status")}</span>
                    <StatusPill status={item.status} label={statusLabel(item.status)} />
                  </div>
                </div>
              </Link>
            ))}
          </section>
        </>
      )}
    </>
  );
}

function SearchInput({
  initialQuery,
  pathname,
  queryString,
}: {
  initialQuery: string;
  pathname: string;
  queryString: string;
}) {
  const t = useTranslations("Reimburse");
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (query.trim() === initialQuery) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(queryString);
      if (query.trim()) next.set("q", query.trim());
      else next.delete("q");
      const url = next.toString() ? `${pathname}?${next}` : pathname;
      startTransition(() => router.replace(url, { scroll: false }));
    }, 350);
    return () => clearTimeout(timer);
  }, [query, initialQuery, pathname, queryString, router]);

  return (
    <label
      aria-busy={pending}
      className="flex h-12 w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 shadow-sm md:max-w-120"
    >
      <Search aria-hidden="true" size={16} className="shrink-0 text-ink-2" />
      <span className="sr-only">{t("searchLabel")}</span>
      <input
        type="search"
        maxLength={100}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t("searchPlaceholder")}
        className="w-full bg-transparent text-sm outline-none placeholder:text-ink-3"
      />
    </label>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <span className="mb-1 block text-ink-3">{label}</span>
      <span className="block truncate font-medium">{value}</span>
    </div>
  );
}

function StatusPill({ status, label }: { status: ReimburseItem["status"]; label: string }) {
  const cls =
    status === "diajukan"
      ? "bg-warning-soft text-warning-ink"
      : status === "disetujui"
        ? "bg-accent-soft text-accent-ink"
        : "bg-danger-soft text-danger-ink";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>
      {label}
    </span>
  );
}
