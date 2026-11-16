"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Download, Paperclip, X } from "lucide-react";

export default function ReimburseBuktiButton({
  idReimburse,
  buktiPath,
}: {
  idReimburse: string;
  buktiPath: string | null;
}) {
  const t = useTranslations("Reimburse");
  const [open, setOpen] = useState(false);
  if (!buktiPath) return <span className="text-ink-3">-</span>;

  const endpoint = `/api/reimburse/${encodeURIComponent(idReimburse)}/bukti`;
  const isPdf = buktiPath.toLowerCase().endsWith(".pdf");

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line px-2.5 text-xs font-semibold text-ink-2 transition hover:bg-surface-hover"
      >
        <Paperclip aria-hidden="true" size={14} />
        {t("viewEvidence")}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reimburse-evidence-title"
            className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-high"
          >
            <header className="flex items-center justify-between gap-3 border-b border-line p-4">
              <h2 id="reimburse-evidence-title" className="font-bold">
                {t("evidence")}
              </h2>
              <div className="flex items-center gap-2">
                <a
                  href={`${endpoint}?download=1`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold hover:bg-surface-hover"
                >
                  <Download aria-hidden="true" size={14} />
                  {t("downloadEvidence")}
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t("closePreview")}
                  className="grid size-9 place-items-center rounded-lg border border-line hover:bg-surface-hover"
                >
                  <X aria-hidden="true" size={17} />
                </button>
              </div>
            </header>
            <div className="min-h-0 flex-1 overflow-auto bg-surface-muted p-3 md:p-5">
              {isPdf ? (
                <iframe
                  title={t("previewEvidence")}
                  src={endpoint}
                  className="h-[65vh] min-h-80 w-full rounded-lg border border-line bg-white"
                />
              ) : (
                <div className="flex min-h-64 justify-center">
                  <Image
                    src={endpoint}
                    alt={t("previewEvidence")}
                    width={1600}
                    height={1200}
                    unoptimized
                    className="h-auto max-h-[70vh] w-auto max-w-full object-contain"
                  />
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
