"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { konfirmasi } from "@/components/feedback/konfirmasi";
import { toast } from "@/components/feedback/toast";
import Breadcrumb from "@/components/ui/Breadcrumb";
import {
  setujuiReimburseAction,
  tolakReimburseAction,
} from "@/actions/reimburse";
import type { ReimburseDetail } from "@/types/reimburse";
import { formatRupiah } from "@/utils/format";

export default function ReimburseDetailView({
  detail,
  notFound,
  backHref,
}: {
  detail: ReimburseDetail | null;
  notFound: boolean;
  backHref: string;
}) {
  const t = useTranslations("Reimburse");
  const locale = useLocale();
  const router = useRouter();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [pending, startTransition] = useTransition();
  const dialogRef = useRef<HTMLDivElement>(null);

  const date = (value: string) =>
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date(`${value.slice(0, 10)}T00:00:00Z`));
  const dateTime = (value: string) => {
    const normalized = value.replace(" ", "T");
    return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(`${normalized}Z`));
  };

  function getActionError(message: string) {
    if (message === "Pengajuan sudah diproses.") return t("alreadyProcessed");
    if (message === "Anda tidak dapat memverifikasi pengajuan reimburse milik sendiri.") {
      return t("cannotVerifyOwn");
    }
    if (message.startsWith("Alasan penolakan")) return t("rejectReasonRequired");
    return t("actionFailed");
  }

  async function approve() {
    if (!detail) return;
    const confirmed = await konfirmasi({
      judul: t("approveConfirmTitle"),
      pesan: t("approveConfirmMessage", {
        name: detail.namaPemohon,
        amount: formatRupiah(detail.nominal),
      }),
      teksYa: t("approve"),
      teksTidak: t("cancel"),
      tipe: "peringatan",
    });
    if (!confirmed) return;
    startTransition(async () => {
      const result = await setujuiReimburseAction({ idReimburse: detail.idReimburse });
      if (!result.success) {
        toast.error(getActionError(result.error));
        if (result.error === "Pengajuan sudah diproses.") router.refresh();
        return;
      }
      toast.success(t("approvedSuccess"));
      router.refresh();
    });
  }

  function reject(event: React.FormEvent<HTMLFormElement>) {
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
    if (!detail) return;

    startTransition(async () => {
      const result = await tolakReimburseAction({
        idReimburse: detail.idReimburse,
        alasanTolak: trimmed,
      });
      if (!result.success) {
        toast.error(getActionError(result.error));
        if (result.error === "Pengajuan sudah diproses.") {
          setRejectOpen(false);
          router.refresh();
        }
        return;
      }
      setRejectOpen(false);
      setReason("");
      setReasonError("");
      toast.success(t("rejectedSuccess"));
      router.refresh();
    });
  }

  const statusLabel = detail
    ? t(
        detail.status === "diajukan"
          ? "submitted"
          : detail.status === "disetujui"
            ? "approved"
            : "rejected",
      )
    : "";
  const evidenceHref = detail?.buktiPath
    ? safeEvidenceHref(detail.buktiPath)
    : null;

  return (
    <>
      <Breadcrumb
        items={[
          { label: t("home"), href: "/dashboard" },
          { label: t("title"), href: backHref },
          { label: t("detailTitle") },
        ]}
      />
      <div className="mb-5 flex items-center gap-3">
        <Link
          href={backHref}
          aria-label={t("backToList")}
          className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-surface hover:bg-surface-hover"
        >
          <ArrowLeft aria-hidden="true" size={17} />
        </Link>
        <div>
          <h1 className="text-[25px] font-bold tracking-tight md:text-[28px]">{t("detailTitle")}</h1>
          {detail && <p className="text-xs text-ink-3">#{detail.idReimburse}</p>}
        </div>
      </div>

      {!detail ? (
        <div role="alert" className="rounded-xl bg-danger-soft p-4 text-sm text-danger-ink">
          {notFound ? t("notFound") : t("detailLoadError")}
        </div>
      ) : (
        <>
          <section className="rounded-xl border border-line bg-surface p-4 shadow-sm md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="text-lg font-bold">{detail.namaPemohon}</p>
                <p className="mt-1 text-sm text-ink-3">
                  {detail.jabatan} · {detail.namaPoli}
                </p>
              </div>
              <StatusPill status={detail.status} label={statusLabel} />
            </div>

            <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <DetailField label={t("applicant")} value={detail.namaPemohon} />
              <DetailField label={t("employeePosition")} value={detail.jabatan} />
              <DetailField label={t("clinicUnit")} value={detail.namaPoli} />
              <DetailField label={t("submissionDate")} value={date(detail.tglPengajuan)} />
              <DetailField label={t("category")} value={detail.kategori} />
              <DetailField label={t("amount")} value={formatRupiah(detail.nominal)} strong />
              <DetailField label={t("description")} value={detail.keterangan || t("notAvailable")} wide />
              {detail.status === "ditolak" && (
                <DetailField
                  label={t("rejectionReason")}
                  value={detail.alasanTolak || t("notAvailable")}
                  wide
                />
              )}
              {detail.buktiPath && (
                <div className="sm:col-span-2 lg:col-span-3">
                  <dt className="text-xs text-ink-3">{t("evidence")}</dt>
                  {evidenceHref ? (
                    <dd className="mt-1">
                      <a
                        href={evidenceHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink hover:underline"
                      >
                        {t("viewEvidence")}
                        <ExternalLink aria-hidden="true" size={14} />
                      </a>
                    </dd>
                  ) : (
                    <dd className="mt-1 break-all text-sm text-ink-2">{detail.buktiPath}</dd>
                  )}
                </div>
              )}
            </dl>

            {detail.status !== "diajukan" && (
              <div className="mt-6 rounded-lg border border-line bg-surface-muted p-4">
                <h2 className="text-sm font-bold">{t("verificationHistory")}</h2>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  <DetailField
                    label={t("verifiedBy")}
                    value={detail.diverifikasiOleh || t("notAvailable")}
                  />
                  <DetailField
                    label={t("verifiedAt")}
                    value={detail.tglVerifikasi ? dateTime(detail.tglVerifikasi) : t("notAvailable")}
                  />
                </dl>
              </div>
            )}

            {detail.status === "diajukan" && (
              <div className="mt-6 border-t border-line pt-5">
                {detail.isPengajuanSendiri ? (
                  <p role="alert" className="rounded-lg bg-warning-soft p-3 text-sm text-warning-ink">
                    {t("selfWarning")}
                  </p>
                ) : (
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setReason("");
                        setReasonError("");
                        setRejectOpen(true);
                      }}
                      disabled={pending}
                      className="h-10 rounded-lg border border-danger-line bg-danger-soft px-5 text-sm font-semibold text-danger-ink hover:brightness-95 disabled:opacity-50"
                    >
                      {t("reject")}
                    </button>
                    <button
                      type="button"
                      onClick={approve}
                      disabled={pending}
                      className="h-10 rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600 disabled:opacity-50"
                    >
                      {pending ? t("processing") : t("approve")}
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>

          {rejectOpen && (
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget && !pending) setRejectOpen(false);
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
                      {detail.namaPemohon} · {formatRupiah(detail.nominal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRejectOpen(false)}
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
                      onClick={() => setRejectOpen(false)}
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
      )}
    </>
  );
}

function DetailField({
  label,
  value,
  wide = false,
  strong = false,
}: {
  label: string;
  value: string;
  wide?: boolean;
  strong?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2 lg:col-span-3" : ""}>
      <dt className="text-xs text-ink-3">{label}</dt>
      <dd className={`mt-1 whitespace-pre-wrap text-sm ${strong ? "font-bold" : "font-medium"}`}>
        {value}
      </dd>
    </div>
  );
}

function StatusPill({
  status,
  label,
}: {
  status: ReimburseDetail["status"];
  label: string;
}) {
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

function safeEvidenceHref(path: string): string | null {
  if (path.startsWith("/") && !path.startsWith("//")) return path;
  try {
    const url = new URL(path);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}
