"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/language/LanguageSwitcher";
import Brand from "@/components/assets/Brand";
import DemoAccounts from "@/components/auth/DemoAccounts";

// Kata sandi bersama semua akun demo (isi lewat .env.local, jangan di-commit)
const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "";

export default function Login() {
  const t = useTranslations("Login");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailValue, setEmailValue] = useState("");
  const [passwordValue, setPasswordValue] = useState("");
  const router = useRouter();

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setErrorMessage(null);

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setErrorMessage(result.error);
      setIsLoading(false);
    } else if (result?.ok) {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="z-50 flex h-16.5 shrink-0 items-center justify-between border-b border-line bg-surface px-4 lg:px-6">
        <div className="flex items-center">
          <Brand />
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <main
        className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-4 md:py-8"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 48%, rgba(0, 200, 179, 0.13), transparent 34%), radial-gradient(ellipse at 36% 45%, rgba(0, 192, 99, 0.10), transparent 28%)",
        }}
      >
        <section
          aria-labelledby="login-title"
          className="relative z-10 w-full max-w-100 rounded-xl bg-surface px-7 py-8 shadow-high sm:px-10 sm:py-9"
        >
          <h1
            id="login-title"
            className="text-[22px] font-bold tracking-tight sm:text-2xl"
          >
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-foreground/70">{t("description")}</p>

          <form className="mt-5 space-y-3" action={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-xs font-semibold"
              >
                {t("email")}
              </label>
              <div className="flex h-11 items-center gap-3 rounded-lg bg-surface-muted px-3 text-foreground/70 focus-within:ring-2 focus-within:ring-primary/40">
                {/* Ikon email */}
                <Mail aria-hidden="true" size={16} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={emailValue}
                  onChange={(e) => setEmailValue(e.target.value)}
                  placeholder={t("emailPlaceholder")}
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-xs font-semibold"
              >
                {t("password")}
              </label>
              <div className="flex h-11 items-center gap-3 rounded-lg bg-surface-muted px-3 text-foreground/70 focus-within:ring-2 focus-within:ring-primary/40">
                {/* Ikon kata sandi */}
                <LockKeyhole aria-hidden="true" size={16} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={passwordValue}
                  onChange={(e) => setPasswordValue(e.target.value)}
                  placeholder={t("passwordPlaceholder")}
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="shrink-0"
                  aria-label={
                    showPassword ? t("hidePassword") : t("showPassword")
                  }
                >
                  {showPassword ? (
                    <Eye aria-hidden="true" size={16} />
                  ) : (
                    <EyeOff aria-hidden="true" size={16} />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-0.5 text-xs">
              <label className="flex items-center gap-2 text-foreground/75">
                <input
                  type="checkbox"
                  name="remember"
                  className="size-4 accent-primary"
                />
                {t("remember")}
              </label>
              <Link
                href="/lupa-password"
                className="shrink-0 font-semibold text-accent-ink hover:underline"
              >
                {t("forgotPassword")}
              </Link>
            </div>

            {errorMessage && (
              <div className="flex items-center gap-2 rounded-lg bg-danger-soft p-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  className="h-5 w-5 shrink-0 text-danger-ink"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                  />
                </svg>
                <p className="text-sm text-danger-ink">{errorMessage}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white shadow-mid transition hover:bg-[#00aa58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {/* Tombol masuk */}
              <ArrowRight aria-hidden="true" size={16} />
              {isLoading ? t("submitting") : t("submit")}
            </button>
          </form>
        </section>

        <DemoAccounts
          password={DEMO_PASSWORD}
          onSelect={({ email, password }) => {
            setEmailValue(email);
            setPasswordValue(password);
            setErrorMessage(null);
          }}
        />
      </main>
    </div>
  );
}
