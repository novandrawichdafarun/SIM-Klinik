import { useTranslations } from "next-intl";

const footerLinkClass =
  "block py-1 text-sm text-foreground/75 transition-colors hover:text-primary";

export default function Footer() {
  const t = useTranslations("Footer");

  return (
    <footer className="shrink-0 bg-surface-muted px-6 py-8 md:px-7 md:py-7">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
            <span className="flex size-4 items-center justify-center rounded-sm border-2 border-accent-ink text-xs font-bold leading-none text-accent-ink">
              +
            </span>
            KlinikPulse SIM Faskes
          </h2>
          <p className="text-sm leading-5 text-foreground/75">{t("description")}</p>
          <span className="mt-3 inline-flex rounded-full bg-surface-hover px-3 py-1 text-[10px] font-medium">
            {t("badge")}
          </span>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-bold">{t("compliance")}</h2>
          <ul className="space-y-1">
            <li className={footerLinkClass}>{t("satusehat")}</li>
            <li className={footerLinkClass}>{t("security")}</li>
            <li className={footerLinkClass}>{t("privacy")}</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-bold">{t("shortcuts")}</h2>
          <ul>
            <li><a href="#" className={footerLinkClass}>{t("rme")}</a></li>
            <li><a href="#" className={footerLinkClass}>{t("quality")}</a></li>
            <li><a href="#" className={footerLinkClass}>{t("bpjs")}</a></li>
            <li><a href="#" className={footerLinkClass}>{t("helpdesk")}</a></li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-bold">{t("support")}</h2>
          <p className="text-sm leading-5 text-foreground/75">{t("supportDescription")}</p>
          <p className="mt-2 text-sm">Ext. Internal IT: 1044 / 1045</p>
          <p className="mt-1 text-sm text-foreground/75">it-medis@klinikpulse.sim.id</p>
        </section>
      </div>

      <div className="mx-auto mt-7 flex max-w-7xl flex-col gap-3 border-t border-foreground/10 pt-4 text-[10px] text-foreground/75 sm:flex-row sm:items-center sm:justify-between">
        <p>SatuSehat Verified ID: FSK-71029</p>
        <p>HL7 FHIR v4.0.1 | AES-256 EMR Encryption</p>
        <p>{t("copyright")}</p>
      </div>
    </footer>
  );
}
