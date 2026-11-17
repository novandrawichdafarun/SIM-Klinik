"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

const OPTIONS = [
  { value: 3, key: "threeMonths" },
  { value: 6, key: "sixMonths" },
  { value: 12, key: "twelveMonths" },
] as const;

export default function PeriodeSelect({ value }: { value: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("Employee");

  return (
    <label
      className={`relative flex h-10 items-center gap-2 rounded-lg border border-line bg-surface pr-9 pl-3 text-sm font-medium shadow-sm ${
        isPending ? "opacity-60" : ""
      }`}
    >
      <CalendarDays aria-hidden="true" size={16} className="text-ink-2" />
      <span className="sr-only">{t("periodStats")}</span>
      <select
        value={value}
        onChange={(e) =>
          startTransition(() =>
            router.replace(`${pathname}?periode=${e.target.value}`, { scroll: false }),
          )
        }
        className="cursor-pointer appearance-none bg-transparent outline-none"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.key)}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute right-3" />
    </label>
  );
}
