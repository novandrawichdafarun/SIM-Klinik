"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { setujuiReimburseAction, tolakReimburseAction } from "@/actions/reimburse";
import { konfirmasi } from "@/components/feedback/konfirmasi";
import { toast } from "@/components/feedback/toast";
import Breadcrumb from "@/components/ui/Breadcrumb";
import ReimburseBuktiButton from "@/components/reimburse/ReimburseBukti";
import type { ReimburseItem, StatusReimburseFilter } from "@/types/reimburse";
import { formatRupiah } from "@/utils/format";

const FILTERS: { value: StatusReimburseFilter; key: string }[] = [
  { value: "semua", key: "all" },
  { value: "diajukan", key: "submitted" },
  { value: "disetujui", key: "approved" },
  { value: "ditolak", key: "rejected" },
];

const CATEGORY_KEYS = {
  Transportasi: "categoryTransport",
  Perlengkapan: "categorySupplies",
  "Pelatihan/Seminar": "categoryTraining",
  Konsumsi: "categoryMeals",
  Lainnya: "categoryOther",
} as const;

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
  const [rejectItem, setRejectItem] = useState<ReimburseItem | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);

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
    }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
  const dateTime = (value: string) => {
    const normalized = value.replace(" ", "T");
    return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(`${normalized}Z`));
  };
  const categoryLabel = (value: string) => {
    const key = CATEGORY_KEYS[value as keyof typeof CATEGORY_KEYS];
    return key ? t(key) : value;
  };
  const hasSearch = Boolean(q || status !== "semua");

  function getActionError(message: string) {
    if (message === "Pengajuan sudah diproses.") return t("alreadyProcessed");
    if (message === "Anda tidak dapat memverifikasi pengajuan reimburse milik sendiri.") {
      return t("cannotVerifyOwn");
    }
    if (message.startsWith("Alasan penolakan")) return t("rejectReasonRequired");
    return t("actionFailed");
  }

  async function approve(item: ReimburseItem) {
    const confirmed = await konfirmasi({
      judul: t("approveConfirmTitle"),
      pesan: t("approveConfirmMessage", {
        name: item.namaPemohon,
        amount: formatRupiah(item.nominal),
      }),
      teksYa: t("approve"),
      teksTidak: t("cancel"),
      tipe: "peringatan",
    });
    if (!confirmed) return;
    startTransition(async () => {
      const result = await setujuiReimburseAction({ idReimburse: item.idReimburse });
      if (!result.success) {
        toast.error(getActionError(result.error));
        if (result.error === "Pengajuan sudah diproses.") router.refresh();
        return;
      }
      toast.success(t("approvedSuccess"));
      router.refresh();
    });
  }

  function reject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setReasonError(t("rejectReasonRequired"));
      dialogRef.current?.querySelector("textarea")?.focus();
      return;
    }
    if (trimmed.length > 255) {
      setReasonError(t("rejectReasonMax"));
      return;
    }
    if (!rejectItem) return;
    startTransition(async () => {
      const result = await tolakReimburseAction({
        idReimburse: rejectItem.idReimburse,
        alasanTolak: trimmed,
      });
      if (!result.success) {
        toast.error(getActionError(result.error));
        if (result.error === "Pengajuan sudah diproses.") {
          setRejectItem(null);
          router.refresh();
        }
        return;
      }
      setRejectItem(null);
      setReason("");
      setReasonError("");
      toast.success(t("rejectedSuccess"));
      router.refresh();
    });
  }

  function openReject(item: ReimburseItem) {
    setReason("");
    setReasonError("");
    setRejectItem(item);
  }

  function actionButtons(item: ReimburseItem) {
    if (item.status !== "diajukan") return null;
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => approve(item)}
          disabled={pending}
          className="inline-flex h-8 items-center justify-center rounded-lg bg-emerald-500 px-2.5 text-[11px] font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-50"
        >
          {pending ? t("processing") : t("approve")}
        </button>
        <button
          type="button"
          onClick={() => openReject(item)}
          disabled={pending}
          className="inline-flex h-8 items-center justify-center rounded-lg border border-danger-line bg-danger-soft px-2.5 text-[11px] font-semibold text-danger-ink transition hover:brightness-95 disabled:opacity-50"
        >
          {t("reject")}
        </button>
      </div>
    );
  }

  function verificationInfo(item: ReimburseItem) {
    if (item.status === "diajukan") return null;
    return (
      <div className="mt-1 max-w-48 text-[10px] leading-4 text-ink-3">
        <p className="truncate" title={item.diverifikasiOleh ?? t("notAvailable")}>
          {t("processedByAt", {
            name: item.diverifikasiOleh || t("notAvailable"),
            date: item.tglVerifikasi ? dateTime(item.tglVerifikasi) : t("notAvailable"),
          })}
        </p>
        {item.status === "ditolak" && item.alasanTolak && (
          <p
            className="truncate text-danger-ink"
            title={item.alasanTolak}
          >
            {t("rejectionReason")}: {item.alasanTolak}
          </p>
        )}
      </div>
    );
  }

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
      ) : items.length === 0 ? (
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
            className={`hidden overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition-opacity lg:block ${
              pending ? "opacity-60" : ""
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-235 table-fixed border-collapse text-left text-xs">
                <colgroup>
                  <col className="w-[20%]" />
                  <col className="w-[12%]" />
                  <col className="w-[20%]" />
                  <col className="w-[12%]" />
                  <col className="w-[10%]" />
                  <col className="w-[11%]" />
                  <col className="w-[15%]" />
                </colgroup>
                <thead className="bg-surface-muted text-[9px] font-bold tracking-wide text-ink-2 uppercase">
                  <tr className="h-10">
                    <th className="pl-4">{t("applicant")}</th>
                    <th className="px-2">{t("submissionDate")}</th>
                    <th className="px-2">{t("category")}</th>
                    <th className="px-2">{t("amount")}</th>
                    <th className="px-2">{t("evidenceColumn")}</th>
                    <th className="px-2">{t("status")}</th>
                    <th className="pr-4">{t("rowActions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.idReimburse} className="h-16 border-t border-line">
                      <td className="py-2 pl-4">
                        <p className="truncate font-semibold" title={item.namaPemohon}>
                          {item.namaPemohon}
                        </p>
                        <p
                          className="mt-0.5 truncate text-[10px] text-ink-3"
                          title={`${item.jabatan} · ${item.namaPoli}`}
                        >
                          {item.jabatan} · {item.namaPoli}
                        </p>
                      </td>
                      <td className="px-2 whitespace-nowrap">{date(item.tglPengajuan)}</td>
                      <td className="px-2">
                        <p className="truncate font-semibold" title={categoryLabel(item.kategori)}>
                          {categoryLabel(item.kategori)}
                        </p>
                        <p
                          className="mt-0.5 max-w-48 truncate text-[10px] text-ink-3"
                          title={item.keterangan ?? ""}
                        >
                          {item.keterangan || t("notAvailable")}
                        </p>
                      </td>
                      <td className="px-2 whitespace-nowrap font-semibold tabular-nums">
                        {formatRupiah(item.nominal)}
                      </td>
                      <td className="px-2">
                        <ReimburseBuktiButton
                          idReimburse={item.idReimburse}
                          buktiPath={item.buktiPath}
                        />
                      </td>
                      <td className="px-2">
                        <StatusPill status={item.status} label={statusLabel(item.status)} />
                      </td>
                      <td className="py-2 pr-4">
                        {item.status === "diajukan"
                          ? actionButtons(item)
                          : verificationInfo(item)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section
            aria-busy={pending}
            className={`grid gap-3 lg:hidden ${pending ? "opacity-60" : ""}`}
          >
            {items.map((item) => (
              <article
                key={item.idReimburse}
                className="rounded-xl border border-line bg-surface p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.namaPemohon}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-3">
                      {item.jabatan} · {item.namaPoli}
                    </p>
                  </div>
                  <StatusPill status={item.status} label={statusLabel(item.status)} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-xs">
                  <InfoCell label={t("submissionDate")} value={date(item.tglPengajuan)} />
                  <div className="min-w-0">
                    <span className="mb-1 block text-ink-3">{t("category")}</span>
                    <p className="truncate font-semibold">{categoryLabel(item.kategori)}</p>
                    <p className="truncate text-[10px] text-ink-3" title={item.keterangan ?? ""}>
                      {item.keterangan || t("notAvailable")}
                    </p>
                  </div>
                  <InfoCell label={t("amount")} value={formatRupiah(item.nominal)} />
                  <div>
                    <span className="mb-1 block text-ink-3">{t("evidenceColumn")}</span>
                    <ReimburseBuktiButton
                      idReimburse={item.idReimburse}
                      buktiPath={item.buktiPath}
                    />
                  </div>
                </div>
                {item.status !== "diajukan" && (
                  <div className="mt-3 border-t border-line pt-3">
                    {verificationInfo(item)}
                  </div>
                )}
                {item.status === "diajukan" && (
                  <div className="mt-3 border-t border-line pt-3">
                    {actionButtons(item)}
                  </div>
                )}
              </article>
            ))}
          </section>
        </>
      )}

      {rejectItem && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !pending) setRejectItem(null);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-dialog-title"
            className="w-full max-w-lg rounded-xl border border-line bg-surface shadow-high"
          >
            <header className="flex items-start justify-between gap-3 border-b border-line p-5">
              <div>
                <h2 id="reject-dialog-title" className="text-[17px] font-bold">
                  {t("rejectDialogTitle")}
                </h2>
                <p className="mt-1 text-xs text-ink-3">
                  {rejectItem.namaPemohon} · {formatRupiah(rejectItem.nominal)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectItem(null)}
                disabled={pending}
                aria-label={t("cancel")}
                className="grid size-8 place-items-center rounded-lg hover:bg-surface-hover disabled:opacity-50"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </header>
            <form onSubmit={reject} className="space-y-4 p-5">
              <div>
                <label
                  htmlFor="reject-reason"
                  className="mb-1.5 block text-sm font-semibold text-ink-2"
                >
                  {t("rejectReasonLabel")} <span className="text-danger-ink">*</span>
                </label>
                <textarea
                  id="reject-reason"
                  value={reason}
                  onChange={(event) => {
                    setReason(event.target.value);
                    if (reasonError) setReasonError("");
                  }}
                  maxLength={255}
                  rows={4}
                  aria-invalid={Boolean(reasonError)}
                  aria-describedby={reasonError ? "reject-reason-error" : undefined}
                  placeholder={t("rejectReasonPlaceholder")}
                  className="w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
                <div className="mt-1 flex justify-between gap-2 text-xs">
                  {reasonError ? (
                    <p id="reject-reason-error" role="alert" className="text-danger-ink">
                      {reasonError}
                    </p>
                  ) : (
                    <span />
                  )}
                  <span className="shrink-0 text-ink-3">{reason.length}/255</span>
                </div>
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setRejectItem(null)}
                  disabled={pending}
                  className="h-10 rounded-lg border border-line px-5 text-sm font-semibold hover:bg-surface-hover disabled:opacity-50"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="h-10 rounded-lg bg-danger-ink px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"
                >
                  {pending ? t("processing") : t("confirmReject")}
                </button>
              </div>
            </form>
          </div>
        </div>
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
