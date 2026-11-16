"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  batalkanReimburseAction,
  buatReimburseAction,
  ubahReimburseAction,
} from "@/actions/reimburse-pengajuan";
import { konfirmasi } from "@/components/feedback/konfirmasi";
import { toast } from "@/components/feedback/toast";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { KATEGORI_REIMBURSE } from "@/schemas/reimburse.schema";
import type {
  ReimburseSayaItem,
  StatusReimburse,
  StatusReimburseFilter,
} from "@/types/reimburse";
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

type FormValues = {
  tglPengajuan: string;
  kategori: (typeof KATEGORI_REIMBURSE)[number];
  nominal: string;
  keterangan: string;
  buktiPath: string;
};

const EMPTY_FORM = (today: string): FormValues => ({
  tglPengajuan: today,
  kategori: KATEGORI_REIMBURSE[0],
  nominal: "",
  keterangan: "",
  buktiPath: "",
});

export default function ReimburseSayaView({
  items,
  status,
  failed,
  canCreate,
  canEdit,
  canDelete,
  today,
}: {
  items: ReimburseSayaItem[];
  status: StatusReimburseFilter;
  failed: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  today: string;
}) {
  const t = useTranslations("Reimburse");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState<ReimburseSayaItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [values, setValues] = useState<FormValues>(EMPTY_FORM(today));
  const [formError, setFormError] = useState("");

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
  const statusLabel = (value: StatusReimburse) =>
    t(value === "diajukan" ? "submitted" : value === "disetujui" ? "approved" : "rejected");
  const categoryLabel = (value: string) => {
    const key = CATEGORY_KEYS[value as keyof typeof CATEGORY_KEYS];
    return key ? t(key) : value;
  };

  function filterUrl(nextStatus: StatusReimburseFilter) {
    const next = new URLSearchParams(searchParams.toString());
    if (nextStatus === "semua") next.delete("status");
    else next.set("status", nextStatus);
    const url = next.toString() ? `${pathname}?${next}` : pathname;
    startTransition(() => router.push(url, { scroll: false }));
  }

  function openCreate() {
    setEditing(null);
    setValues(EMPTY_FORM(today));
    setFormError("");
    setDialogOpen(true);
  }

  function openEdit(item: ReimburseSayaItem) {
    setEditing(item);
    setValues({
      tglPengajuan: item.tglPengajuan.slice(0, 10),
      kategori: KATEGORI_REIMBURSE.includes(
        item.kategori as (typeof KATEGORI_REIMBURSE)[number],
      )
        ? (item.kategori as (typeof KATEGORI_REIMBURSE)[number])
        : KATEGORI_REIMBURSE[0],
      nominal: String(item.nominal),
      keterangan: item.keterangan ?? "",
      buktiPath: item.buktiPath ?? "",
    });
    setFormError("");
    setDialogOpen(true);
  }

  function validateForm(): boolean {
    if (!values.tglPengajuan) {
      setFormError(t("dateRequired"));
      return false;
    }
    if (values.tglPengajuan > today) {
      setFormError(t("futureDate"));
      return false;
    }
    if (!KATEGORI_REIMBURSE.includes(values.kategori)) {
      setFormError(t("categoryRequired"));
      return false;
    }
    const amount = Number(values.nominal);
    if (
      !/^\d{1,13}(?:\.\d{1,2})?$/.test(values.nominal.trim()) ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > 9999999999999.99
    ) {
      setFormError(t("amountRequired"));
      return false;
    }
    if (!values.keterangan.trim()) {
      setFormError(t("descriptionRequired"));
      return false;
    }
    if (values.buktiPath.trim()) {
      try {
        const url = new URL(values.buktiPath.trim());
        if (
          values.buktiPath.trim().length > 255 ||
          (url.protocol !== "http:" && url.protocol !== "https:")
        ) {
          setFormError(t("evidenceInvalid"));
          return false;
        }
      } catch {
        setFormError(t("evidenceInvalid"));
        return false;
      }
    }
    setFormError("");
    return true;
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm()) return;
    const payload = {
      ...values,
      keterangan: values.keterangan.trim(),
      buktiPath: values.buktiPath.trim(),
    };
    startTransition(async () => {
      const result = editing
        ? await ubahReimburseAction({ ...payload, idReimburse: editing.idReimburse })
        : await buatReimburseAction(payload);
      if (!result.success) {
        toast.error(t("actionFailed"));
        return;
      }
      setDialogOpen(false);
      toast.success(t(editing ? "updatedSuccess" : "createdSuccess"));
      router.refresh();
    });
  }

  async function cancelRequest(item: ReimburseSayaItem) {
    const confirmed = await konfirmasi({
      judul: t("cancelConfirmTitle"),
      pesan: t("cancelConfirmMessage"),
      teksYa: t("cancelRequest"),
      teksTidak: t("keepRequest"),
      tipe: "bahaya",
    });
    if (!confirmed) return;
    startTransition(async () => {
      const result = await batalkanReimburseAction({ idReimburse: item.idReimburse });
      if (!result.success) {
        toast.error(t("actionFailed"));
        return;
      }
      toast.success(t("cancelledSuccess"));
      router.refresh();
    });
  }

  function actions(item: ReimburseSayaItem) {
    if (item.status !== "diajukan") return null;
    return (
      <div className="flex items-center gap-2">
        {canEdit && (
          <button
            type="button"
            onClick={() => openEdit(item)}
            disabled={pending}
            aria-label={t("editRequest")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold hover:bg-surface-hover disabled:opacity-50"
          >
            <Pencil aria-hidden="true" size={14} />
            <span className="hidden sm:inline">{t("editRequest")}</span>
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            onClick={() => cancelRequest(item)}
            disabled={pending}
            aria-label={t("cancelRequest")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-danger-line bg-danger-soft px-3 text-xs font-semibold text-danger-ink hover:brightness-95 disabled:opacity-50"
          >
            <Trash2 aria-hidden="true" size={14} />
            <span className="hidden sm:inline">{t("cancelRequest")}</span>
          </button>
        )}
      </div>
    );
  }

  const hasFilter = status !== "semua";

  return (
    <>
      <Breadcrumb
        items={[
          { label: t("home"), href: "/dashboard" },
          { label: t("myTitle") },
        ]}
      />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[25px] font-bold tracking-tight md:text-[28px]">{t("myTitle")}</h1>
          <p className="mt-1 text-sm text-ink-3">{t("myDescription")}</p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
          >
            <Plus aria-hidden="true" size={17} />
            {t("newRequest")}
          </button>
        )}
      </div>

      <div className="mb-5">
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
            {hasFilter ? t("emptyFilteredTitle") : t("emptyTitle")}
          </h2>
          <p className="mt-1 text-sm text-ink-3">
            {hasFilter ? t("emptyFilteredDescription") : t("myEmptyDescription")}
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
              <table className="w-full min-w-220 border-collapse text-left text-sm">
                <thead className="bg-surface-muted text-[10px] font-bold tracking-wide text-ink-2 uppercase">
                  <tr className="h-10">
                    <th className="pl-5">{t("submissionDate")}</th>
                    <th className="px-3">{t("category")}</th>
                    <th className="px-3">{t("amount")}</th>
                    <th className="px-3">{t("status")}</th>
                    <th className="px-3">{t("verificationHistory")}</th>
                    <th className="pr-5 text-right">{t("myActions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.idReimburse} className="border-t border-line">
                      <td className="py-4 pl-5">{date(item.tglPengajuan)}</td>
                      <td className="px-3">{categoryLabel(item.kategori)}</td>
                      <td className="px-3 font-semibold tabular-nums">{formatRupiah(item.nominal)}</td>
                      <td className="px-3">
                        <StatusPill status={item.status} label={statusLabel(item.status)} />
                      </td>
                      <td className="px-3 py-3">
                        <ProcessedInfo item={item} dateTime={dateTime} />
                      </td>
                      <td className="py-3 pr-5 text-right">{actions(item)}</td>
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
              <article
                key={item.idReimburse}
                className="rounded-xl border border-line bg-surface p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{categoryLabel(item.kategori)}</p>
                    <p className="mt-1 text-xs text-ink-3">{date(item.tglPengajuan)}</p>
                  </div>
                  <StatusPill status={item.status} label={statusLabel(item.status)} />
                </div>
                <p className="mt-4 text-lg font-bold tabular-nums">{formatRupiah(item.nominal)}</p>
                <div className="mt-3 border-t border-line pt-3">
                  <ProcessedInfo item={item} dateTime={dateTime} />
                </div>
                {(canEdit || canDelete) && item.status === "diajukan" && (
                  <div className="mt-3 flex justify-end gap-2 border-t border-line pt-3">
                    {actions(item)}
                  </div>
                )}
              </article>
            ))}
          </section>
        </>
      )}

      {dialogOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !pending) setDialogOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reimburse-form-title"
            className="my-auto w-full max-w-xl rounded-xl border border-line bg-surface shadow-high"
          >
            <header className="border-b border-line p-5">
              <h2 id="reimburse-form-title" className="text-lg font-bold">
                {t(editing ? "editRequest" : "newRequest")}
              </h2>
            </header>
            <form onSubmit={save} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label={t("submissionDate")} required>
                  <input
                    type="date"
                    max={today}
                    value={values.tglPengajuan}
                    onChange={(event) =>
                      setValues({ ...values, tglPengajuan: event.target.value })
                    }
                    className={inputClass}
                  />
                </FormField>
                <FormField label={t("category")} required>
                  <select
                    value={values.kategori}
                    onChange={(event) =>
                      setValues({
                        ...values,
                        kategori: event.target.value as FormValues["kategori"],
                      })
                    }
                    className={inputClass}
                  >
                    {KATEGORI_REIMBURSE.map((category) => (
                      <option key={category} value={category}>
                        {t(CATEGORY_KEYS[category])}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
              <FormField label={t("amount")} required>
                <input
                  type="number"
                  min="0.01"
                  max="9999999999999.99"
                  step="any"
                  value={values.nominal}
                  onChange={(event) => setValues({ ...values, nominal: event.target.value })}
                  className={inputClass}
                />
              </FormField>
              <FormField label={t("description")} required>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={values.keterangan}
                  onChange={(event) =>
                    setValues({ ...values, keterangan: event.target.value })
                  }
                  className={`${inputClass} resize-y`}
                />
              </FormField>
              <FormField label={t("evidenceLink")}>
                <input
                  type="text"
                  inputMode="url"
                  maxLength={255}
                  value={values.buktiPath}
                  onChange={(event) => setValues({ ...values, buktiPath: event.target.value })}
                  placeholder={t("evidencePlaceholder")}
                  className={inputClass}
                />
              </FormField>
              {formError && (
                <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger-ink">
                  {formError}
                </p>
              )}
              <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  disabled={pending}
                  className="h-10 rounded-lg border border-line px-5 text-sm font-semibold hover:bg-surface-hover disabled:opacity-50"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="h-10 rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
                >
                  {pending ? t("processing") : t("saveRequest")}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

function FormField({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink-2">
        {label} {required && <span className="text-danger-ink">*</span>}
      </span>
      {children}
    </label>
  );
}

function ProcessedInfo({
  item,
  dateTime,
}: {
  item: ReimburseSayaItem;
  dateTime: (value: string) => string;
}) {
  const t = useTranslations("Reimburse");
  if (item.status === "diajukan") {
    return <span className="text-xs text-ink-3">{t("notProcessed")}</span>;
  }
  return (
    <div className="space-y-1 text-xs">
      {item.status === "ditolak" && (
        <p className="text-danger-ink">
          <span className="font-semibold">{t("rejectionReason")}: </span>
          {item.alasanTolak || t("notAvailable")}
        </p>
      )}
      <p className="text-ink-2">
        <span className="font-semibold">{t("verifiedBy")}: </span>
        {item.diverifikasiOleh || t("notAvailable")}
      </p>
      <p className="text-ink-3">
        <span className="font-semibold">{t("verifiedAt")}: </span>
        {item.tglVerifikasi ? dateTime(item.tglVerifikasi) : t("notAvailable")}
      </p>
    </div>
  );
}

function StatusPill({ status, label }: { status: StatusReimburse; label: string }) {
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
