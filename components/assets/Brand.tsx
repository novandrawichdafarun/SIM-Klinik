import { useTranslations } from "next-intl";
import Link from "next/link";
import Logo from "./Logo";

export default function Brand() {
  const t = useTranslations("Brand");

  return (
    <Link href="/" className="flex items-center gap-2.5 text-ink">
      <Logo />
      <span>
        <strong className="block text-[16px] leading-4">PratamaPulse</strong>
        <small className="mt-1 block text-[10px] font-bold tracking-[0.08em] text-accent-ink">
          {t("subtitle")}
        </small>
      </span>
    </Link>
  );
}
