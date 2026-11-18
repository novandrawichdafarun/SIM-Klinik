"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { requestOtpAction, resetPasswordAction, verifyOtpAction } from "@/actions/auth";
import { toast } from "@/components/feedback/toast";
import type { ActionResponse } from "@/types/action";

type Tahap = "email" | "otp" | "sandi";
const URUTAN: Tahap[] = ["email", "otp", "sandi"];
const JEDA_KIRIM_ULANG = 60; // detik, sama dengan batas di auth.service

const kotakInput =
  "flex h-11 items-center gap-3 rounded-lg bg-surface-muted px-3 text-foreground/70 focus-within:ring-2 focus-within:ring-primary/40";
const isian =
  "min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40";
const tombolUtama =
  "flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white shadow-mid transition hover:bg-[#00aa58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60";

/** Isian 6 kotak untuk kode OTP (bisa ketik, hapus, panah kiri/kanan, dan tempel) */
function OtpInput({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digit = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  function isi(mulai: number, teks: string) {
    const angka = teks.replace(/\D/g, "");
    if (!angka) return;
    const baru = digit.slice();
    for (let i = 0; i < angka.length && mulai + i < 6; i++) baru[mulai + i] = angka[i];
    onChange(baru.join("").slice(0, 6));
    refs.current[Math.min(mulai + angka.length, 5)]?.focus();
  }

  return (
    <div role="group" aria-label={label} className="flex justify-between gap-2">
      {digit.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`${label} ${i + 1}`}
          value={d}
          onChange={(e) => isi(i, e.target.value.slice(-1))}
          onPaste={(e) => {
            e.preventDefault();
            isi(i, e.clipboardData.getData("text"));
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !d && i > 0) {
              const baru = digit.slice();
              baru[i - 1] = "";
              onChange(baru.join(""));
              refs.current[i - 1]?.focus();
              e.preventDefault();
            } else if (e.key === "Backspace") {
              const baru = digit.slice();
              baru[i] = "";
              onChange(baru.join(""));
              e.preventDefault();
            } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            else if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
          }}
          className="h-13 w-full min-w-0 rounded-lg bg-surface-muted text-center text-xl font-bold text-foreground tabular-nums outline-none focus:ring-2 focus:ring-primary/50"
        />
      ))}
    </div>
  );
}

function SandiInput({
  id,
  label,
  placeholder,
  value,
  onChange,
  autoFocus,
  labelTampil,
  labelSembunyi,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
  labelTampil: string;
  labelSembunyi: string;
}) {
  const [tampil, setTampil] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold">
        {label}
      </label>
      <div className={kotakInput}>
        <LockKeyhole aria-hidden="true" size={16} />
        <input
          id={id}
          type={tampil ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={6}
          maxLength={50}
          autoFocus={autoFocus}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={isian}
        />
        <button
          type="button"
          onClick={() => setTampil((v) => !v)}
          aria-label={tampil ? labelSembunyi : labelTampil}
          className="shrink-0"
        >
          {tampil ? <Eye aria-hidden="true" size={16} /> : <EyeOff aria-hidden="true" size={16} />}
        </button>
      </div>
    </div>
  );
}

/**
 * Lupa kata sandi dalam 3 tahap: email → kode OTP → kata sandi baru.
 * Email & OTP disimpan di state (bukan URL); semua validasi tetap dilakukan di server.
 */
export default function LupaPasswordForm() {
  const t = useTranslations("LupaPassword");
  const router = useRouter();
  const [tahap, setTahap] = useState<Tahap>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sandi, setSandi] = useState({ baru: "", konfirmasi: "" });
  const [sisaDetik, setSisaDetik] = useState(0);
  const [pending, startTransition] = useTransition();

  // Hitung mundur tombol "Kirim ulang"
  useEffect(() => {
    if (sisaDetik <= 0) return;
    const timer = setTimeout(() => setSisaDetik((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [sisaDetik]);

  function jalankan(
    data: Record<string, string>,
    aksi: (fd: FormData) => Promise<ActionResponse>,
    lanjut: () => void,
  ) {
    startTransition(async () => {
      const fd = new FormData();
      for (const [k, v] of Object.entries(data)) fd.set(k, v);
      const res = await aksi(fd);
      if (!res.success) {
        toast.error(res.error || t("genericError"));
        return;
      }
      if (res.message) toast.success(res.message);
      lanjut();
    });
  }

  function kirimOtp() {
    jalankan({ email }, requestOtpAction, () => {
      setOtp("");
      setTahap("otp");
      setSisaDetik(JEDA_KIRIM_ULANG);
    });
  }

  const konfirmasiBeda = sandi.konfirmasi.length > 0 && sandi.baru !== sandi.konfirmasi;
  const nomorTahap = URUTAN.indexOf(tahap) + 1;
  const kepala = {
    email: { Ikon: Mail, judul: t("emailTitle"), desk: t("emailDesc") },
    otp: { Ikon: ShieldCheck, judul: t("otpTitle"), desk: t("otpDesc", { email }) },
    sandi: { Ikon: KeyRound, judul: t("passwordTitle"), desk: t("passwordDesc") },
  }[tahap];

  return (
    <section
      aria-labelledby="lupa-title"
      className="relative z-10 w-full max-w-100 rounded-xl bg-surface px-7 py-8 shadow-high sm:px-10 sm:py-9"
    >
      {/* Indikator tahap */}
      <div className="mb-5 flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {URUTAN.map((s, i) => (
            <span
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i < nomorTahap ? "bg-primary" : "bg-surface-muted"
              }`}
            />
          ))}
        </div>
        <span className="text-[11px] font-semibold text-foreground/60">
          {t("stepLabel", { step: nomorTahap })}
        </span>
      </div>

      <span className="mb-4 grid size-12 place-items-center rounded-full bg-success text-[#120b24]">
        <kepala.Ikon aria-hidden="true" size={22} />
      </span>
      <h1 id="lupa-title" className="text-[22px] font-bold tracking-tight sm:text-2xl">
        {kepala.judul}
      </h1>
      <p className="mt-1 text-sm break-words text-foreground/70">{kepala.desk}</p>

      {tahap === "email" && (
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            kirimOtp();
          }}
        >
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-semibold">
              {t("email")}
            </label>
            <div className={kotakInput}>
              <Mail aria-hidden="true" size={16} />
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                autoFocus
                placeholder={t("emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={isian}
              />
            </div>
          </div>
          <button type="submit" disabled={pending} className={tombolUtama}>
            <ArrowRight aria-hidden="true" size={16} />
            {pending ? t("sending") : t("sendOtp")}
          </button>
        </form>
      )}

      {tahap === "otp" && (
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            jalankan({ email, token: otp }, verifyOtpAction, () => setTahap("sandi"));
          }}
        >
          <OtpInput value={otp} onChange={setOtp} label={t("otp")} />
          <button type="submit" disabled={pending || otp.length !== 6} className={tombolUtama}>
            <ShieldCheck aria-hidden="true" size={16} />
            {pending ? t("verifying") : t("verify")}
          </button>
          <div className="flex items-center justify-between gap-3 text-xs">
            <button
              type="button"
              onClick={() => setTahap("email")}
              className="font-semibold text-foreground/70 hover:text-foreground"
            >
              {t("changeEmail")}
            </button>
            <button
              type="button"
              disabled={sisaDetik > 0 || pending}
              onClick={kirimOtp}
              className="font-semibold text-accent-ink hover:underline disabled:cursor-not-allowed disabled:text-foreground/50 disabled:no-underline"
            >
              {sisaDetik > 0 ? t("resendIn", { seconds: sisaDetik }) : t("resend")}
            </button>
          </div>
        </form>
      )}

      {tahap === "sandi" && (
        <form
          className="mt-5 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (sandi.baru !== sandi.konfirmasi) return;
            jalankan(
              {
                email,
                token: otp,
                newPassword: sandi.baru,
                confirmPassword: sandi.konfirmasi,
              },
              resetPasswordAction,
              () => router.replace("/"),
            );
          }}
        >
          <SandiInput
            id="newPassword"
            label={t("newPassword")}
            placeholder={t("newPasswordPlaceholder")}
            value={sandi.baru}
            onChange={(v) => setSandi((s) => ({ ...s, baru: v }))}
            autoFocus
            labelTampil={t("showPassword")}
            labelSembunyi={t("hidePassword")}
          />
          <SandiInput
            id="confirmPassword"
            label={t("confirmPassword")}
            placeholder={t("confirmPasswordPlaceholder")}
            value={sandi.konfirmasi}
            onChange={(v) => setSandi((s) => ({ ...s, konfirmasi: v }))}
            labelTampil={t("showPassword")}
            labelSembunyi={t("hidePassword")}
          />
          {konfirmasiBeda && (
            <p role="alert" className="text-xs text-danger-ink">
              {t("mismatch")}
            </p>
          )}
          <div className="pt-1">
            <button
              type="submit"
              disabled={pending || konfirmasiBeda || sandi.baru.length < 6}
              className={tombolUtama}
            >
              <KeyRound aria-hidden="true" size={16} />
              {pending ? t("saving") : t("save")}
            </button>
          </div>
        </form>
      )}

      <Link
        href="/"
        className="mt-6 flex items-center justify-center gap-1.5 text-xs font-semibold text-foreground/65 hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" size={14} />
        {t("backToLogin")}
      </Link>
    </section>
  );
}
