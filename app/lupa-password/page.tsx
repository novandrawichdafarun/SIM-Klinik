import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import LupaPasswordForm from "@/components/auth/LupaPasswordForm";
import ThemeToggle from "@/components/theme/ThemeToggle";

export const metadata = { title: "Lupa Kata Sandi - ERM Klinik Pratama" };

/** Halaman publik (tanpa login): atur ulang kata sandi lewat kode OTP email */
export default async function LupaPasswordPage() {
  const t = await getTranslations("LupaPassword");
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 flex h-17.5 shrink-0 items-center border-b border-foreground/5 bg-surface/80 px-5 shadow-low backdrop-blur md:h-13 md:px-6">
        <div className="mr-2 flex size-9 items-center justify-center rounded-lg bg-primary text-white">
          <Plus aria-hidden="true" size={22} strokeWidth={2.5} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-foreground">KlinikPulse SIM</p>
          <p className="text-[9px] font-medium tracking-wide text-foreground/65">
            {t("portalLabel")}
          </p>
        </div>
        <ThemeToggle className="ml-auto" />
      </header>

      <main
        className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-4 md:py-8"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 48%, rgba(0, 200, 179, 0.13), transparent 34%), radial-gradient(ellipse at 36% 45%, rgba(0, 192, 99, 0.10), transparent 28%)",
        }}
      >
        <LupaPasswordForm />
      </main>
    </div>
  );
}
