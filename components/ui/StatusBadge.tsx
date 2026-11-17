import { useTranslations } from "next-intl";

export default function StatusBadge({
  active,
  activeLabel,
  inactiveLabel,
}: {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  const t = useTranslations("Common");

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
        active ? "bg-accent-soft text-accent-ink" : "bg-neutral-soft text-ink-2"
      }`}
    >
      {active ? activeLabel ?? t("active") : inactiveLabel ?? t("inactive")}
    </span>
  );
}
