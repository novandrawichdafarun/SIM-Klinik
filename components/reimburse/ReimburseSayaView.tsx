"use client";

import Image from "next/image";
import { useState, useTransition, type ChangeEvent, type FormEvent } from "react";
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
import ReimburseBuktiButton from "@/components/reimburse/ReimburseBukti";
import { KATEGORI_REIMBURSE } from "@/schemas/reimburse.schema";
import type {
  ReimburseSayaItem,
  StatusReimburse,
  StatusReimburseFilter,
} from "@/types/reimburse";
import { formatRupiah } from "@/utils/format";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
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
};

const EMPTY_FORM = (today: string): FormValues => ({
  tglPengajuan: today,
  kategori: KATEGORI_REIMBURSE[0],
  nominal: "",
  keterangan: "",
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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [removeExistingEvidence, setRemoveExistingEvidence] = useState(false);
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
    setSelectedFile(null);
    setImagePreview(null);
    setRemoveExistingEvidence(false);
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
    });
    setSelectedFile(null);
    setImagePreview(null);
    setRemoveExistingEvidence(false);
    setFormError("");
    setDialogOpen(true);
  }

  function fileValidationError(file: File): string {
    if (file.size > MAX_FILE_SIZE) return t("fileTooLarge");
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    const mimeByExtension: Record<string, string> = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".pdf": "application/pdf",
    };
    if (!mimeByExtension[extension] || file.type !== mimeByExtension[extension]) {
      return t("fileTypeInvalid");
    }
    return "";
  }

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;
    const error = fileValidationError(file);
    if (error) {
      setSelectedFile(null);
      setImagePreview(null);
      setRemoveExistingEvidence(false);
      setFormError(error);
      return;
    }
    setSelectedFile(file);
    setRemoveExistingEvidence(false);
    setFormError("");
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(typeof reader.result === "string" ? reader.result : null);
      };
      reader.onerror = () => setFormError(t("previewFailed"));
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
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
    if (selectedFile) {
      const error = fileValidationError(selectedFile);
      if (error) {
        setFormError(error);
        return false;
      }
    }
    setFormError("");
    return true;
  }

  function getActionError(message: string) {
    if (message === "REIMBURSE_BUKTI_TOO_LARGE") return t("fileTooLarge");
    if (message === "REIMBURSE_BUKTI_INVALID") return t("fileTypeInvalid");
    if (message === "Pengajuan sudah diproses atau tidak ditemukan.") {
      return t("alreadyProcessed");
    }
    return t("actionFailed");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm()) return;
    const formData = new FormData();
    formData.set("tglPengajuan", values.tglPengajuan);
    formData.set("kategori", values.kategori);
    formData.set("nominal", values.nominal);
    formData.set("keterangan", values.keterangan.trim());
    if (selectedFile) formData.set("bukti", selectedFile);
    if (editing) {
      formData.set("idReimburse", editing.idReimburse);
      formData.set("hapusBukti", String(removeExistingEvidence));
    }

    startTransition(async () => {
      const result = editing
        ? await ubahReimburseAction(formData)
        : await buatReimburseAction(formData);
      if (!result.success) {
        toast.error(getActionError(result.error));
        if (result.error === "Pengajuan sudah diproses atau tidak ditemukan.") {
          setDialogOpen(false);
          router.refresh();
        }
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
        toast.error(getActionError(result.error));
        router.refresh();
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
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[11px] font-semibold hover:bg-surface-hover disabled:opacity-50"
          >
            <Pencil aria-hidden="true" size={13} />
            {t("editRequest")}
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            onClick={() => cancelRequest(item)}
            disabled={pending}
            aria-label={t("cancelRequest")}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-danger-line bg-danger-soft px-2.5 text-[11px] font-semibold text-danger-ink hover:brightness-95 disabled:opacity-50"
          >
            <Trash2 aria-hidden="true" size={13} />
            {t("cancelRequest")}
          </button>
        )}
      </div>
    );
  }

  const hasFilter = status !== "semua";
  const showExistingEvidence =
    Boolean(editing?.buktiPath) && !removeExistingEvidence && !selectedFile;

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
            className={`hidden overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition-opacity lg:block ${
              pending ? "opacity-60" : ""
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-240 table-fixed border-collapse text-left text-xs">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[20%]" />
                  <col className="w-[13%]" />
                  <col className="w-[11%]" />
                  <col className="w-[13%]" />
                  <col className="w-[13%]" />
                  <col className="w-[15%]" />
                </colgroup>
                <thead className="bg-surface-muted text-[9px] font-bold tracking-wide text-ink-2 uppercase">
                  <tr className="h-10">
                    <th className="pl-4">{t("submissionDate")}</th>
                    <th className="px-2">{t("category")}</th>
                    <th className="px-2">{t("amount")}</th>
                    <th className="px-2">{t("evidenceColumn")}</th>
                    <th className="px-2">{t("status")}</th>
                    <th className="px-2">{t("verificationHistory")}</th>
                    <th className="pr-4 text-right">{t("myActions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.idReimburse} className="border-t border-line">
                      <td className="py-3 pl-4 whitespace-nowrap">{date(item.tglPengajuan)}</td>
                      <td className="px-2 py-3">
                        <p className="truncate font-semibold" title={categoryLabel(item.kategori)}>
                          {categoryLabel(item.kategori)}
                        </p>
                        <p
                          className="mt-0.5 truncate text-[10px] text-ink-3"
                          title={item.keterangan ?? ""}
                        >
                          {item.keterangan || t("notAvailable")}
                        </p>
                      </td>
                      <td className="px-2 py-3 whitespace-nowrap font-semibold tabular-nums">
                        {formatRupiah(item.nominal)}
                      </td>
                      <td className="px-2 py-3">
                        <ReimburseBuktiButton
                          idReimburse={item.idReimburse}
                          buktiPath={item.buktiPath}
                        />
                      </td>
                      <td className="px-2 py-3">
                        <StatusPill status={item.status} label={statusLabel(item.status)} />
                        {item.status === "ditolak" && (
                          <p
                            className="mt-1 max-w-36 truncate text-[10px] text-danger-ink"
                            title={item.alasanTolak ?? ""}
                          >
                            {item.alasanTolak || t("notAvailable")}
                          </p>
                        )}
                      </td>
                      <td className="px-2 py-3 text-[10px] leading-4 text-ink-3">
                        <ProcessedInfo item={item} dateTime={dateTime} />
                      </td>
                      <td className="py-3 pr-4 text-right">{actions(item)}</td>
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
                    <p className="font-semibold">{categoryLabel(item.kategori)}</p>
                    <p className="truncate text-xs text-ink-3" title={item.keterangan ?? ""}>
                      {item.keterangan || t("notAvailable")}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-3">{date(item.tglPengajuan)}</p>
                  </div>
                  <StatusPill status={item.status} label={statusLabel(item.status)} />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="font-bold tabular-nums">{formatRupiah(item.nominal)}</p>
                  <ReimburseBuktiButton
                    idReimburse={item.idReimburse}
                    buktiPath={item.buktiPath}
                  />
                </div>
                {item.status === "ditolak" && (
                  <p className="mt-2 text-xs text-danger-ink">
                    <span className="font-semibold">{t("rejectionReason")}: </span>
                    {item.alasanTolak || t("notAvailable")}
                  </p>
                )}
                {item.status !== "diajukan" && (
                  <div className="mt-3 border-t border-line pt-3">
                    <ProcessedInfo item={item} dateTime={dateTime} />
                  </div>
                )}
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
        <ReimburseFormDialog
          t={t}
          today={today}
          editing={editing}
          values={values}
          setValues={setValues}
          selectedFile={selectedFile}
          imagePreview={imagePreview}
          selectFile={selectFile}
          clearSelectedFile={() => {
            setSelectedFile(null);
            setImagePreview(null);
          }}
          showExistingEvidence={showExistingEvidence}
          removeExistingEvidence={() => setRemoveExistingEvidence(true)}
          formError={formError}
          pending={pending}
          onSubmit={save}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </>
  );
}

function ReimburseFormDialog({
  t,
  today,
  editing,
  values,
  setValues,
  selectedFile,
  imagePreview,
  selectFile,
  clearSelectedFile,
  showExistingEvidence,
  removeExistingEvidence,
  formError,
  pending,
  onSubmit,
  onClose,
}: {
  t: ReturnType<typeof useTranslations<"Reimburse">>;
  today: string;
  editing: ReimburseSayaItem | null;
  values: FormValues;
  setValues: (value: FormValues) => void;
  selectedFile: File | null;
  imagePreview: string | null;
  selectFile: (event: ChangeEvent<HTMLInputElement>) => void;
  clearSelectedFile: () => void;
  showExistingEvidence: boolean;
  removeExistingEvidence: () => void;
  formError: string;
  pending: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 px-4 py-6">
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
        <form onSubmit={onSubmit} className="space-y-4 p-5">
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
              onChange={(event) => setValues({ ...values, keterangan: event.target.value })}
              className={`${inputClass} resize-y`}
            />
          </FormField>
          <FormField label={t("evidenceUpload")}>
            <input
              id="reimburse-evidence-file"
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              onChange={selectFile}
              className="sr-only"
            />
            <label
              htmlFor="reimburse-evidence-file"
              className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-line bg-surface px-3 text-xs font-semibold hover:bg-surface-hover"
            >
              {t(selectedFile ? "replaceEvidence" : "chooseEvidence")}
            </label>
            <p className="mt-1 text-xs text-ink-3">{t("evidenceFileRules")}</p>
          </FormField>

          {selectedFile && (
            <div className="flex items-start justify-between gap-3 rounded-lg border border-line bg-surface-muted p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium" title={selectedFile.name}>
                  {selectedFile.name}
                </p>
                <p className="text-xs text-ink-3">
                  {t("fileSizeKilobytes", { size: (selectedFile.size / 1024).toFixed(0) })}
                </p>
                {imagePreview && (
                  <Image
                    src={imagePreview}
                    alt={t("previewEvidence")}
                    width={320}
                    height={240}
                    unoptimized
                    className="mt-2 h-28 w-auto max-w-full rounded-md border border-line object-contain"
                  />
                )}
              </div>
              <button
                type="button"
                onClick={clearSelectedFile}
                disabled={pending}
                className="shrink-0 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold hover:bg-surface-hover"
              >
                {t("removeSelectedFile")}
              </button>
            </div>
          )}

          {showExistingEvidence && editing?.buktiPath && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface-muted p-3">
              <div>
                <p className="text-sm font-medium">{t("currentEvidence")}</p>
                <ReimburseBuktiButton
                  idReimburse={editing.idReimburse}
                  buktiPath={editing.buktiPath}
                />
              </div>
              <button
                type="button"
                onClick={removeExistingEvidence}
                disabled={pending}
                className="shrink-0 rounded-lg border border-danger-line bg-danger-soft px-2.5 py-1.5 text-xs font-semibold text-danger-ink hover:brightness-95"
              >
                {t("removeEvidence")}
              </button>
            </div>
          )}

          {formError && (
            <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger-ink">
              {formError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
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
  if (item.status === "diajukan") return <span className="text-ink-3">{t("notProcessed")}</span>;
  return (
    <div className="space-y-1">
      <p className="truncate" title={item.diverifikasiOleh ?? t("notAvailable")}>
        {t("processedByAt", {
          name: item.diverifikasiOleh || t("notAvailable"),
          date: item.tglVerifikasi ? dateTime(item.tglVerifikasi) : t("notAvailable"),
        })}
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
