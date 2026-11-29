"use client";

import { useState } from "react";
import { ChevronDown, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";

export type DemoRole = "super_admin" | "admin" | "dokter";

export type DemoAccount = {
  name: string;
  title: string;
  email: string;
  role: DemoRole;
};

// Sesuai Seed.sql. Yuli (yuli@gmail.com) tidak dimasukkan karena akunnya nonaktif.
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    name: "Budi Santoso",
    title: "Pimpinan Klinik",
    email: "budi@gmail.com",
    role: "super_admin",
  },
  {
    name: "drg. Sarah Ramadhani",
    title: "Dokter Gigi",
    email: "andi@gmail.com",
    role: "admin",
  },
  {
    name: "Siti Aminah",
    title: "Perawat",
    email: "siti@gmail.com",
    role: "admin",
  },
  {
    name: "dr. Farhan Maulana",
    title: "Dokter Umum",
    email: "farhan@gmail.com",
    role: "dokter",
  },
  {
    name: "dr. Maya Anggraini",
    title: "Dokter Umum",
    email: "maya@gmail.com",
    role: "dokter",
  },
  {
    name: "drg. Reza Pratama",
    title: "Dokter Gigi",
    email: "reza@gmail.com",
    role: "dokter",
  },
];

const ROLE_ORDER: DemoRole[] = ["super_admin", "admin", "dokter"];

const ROLE_KEY = {
  super_admin: "roleSuperAdmin",
  admin: "roleAdmin",
  dokter: "roleDokter",
} as const;

type Props = {
  /** Kata sandi bersama semua akun demo. Kosong = tidak ditampilkan dan tidak diisikan. */
  password: string;
  onSelect: (credentials: { email: string; password: string }) => void;
};

export default function DemoAccounts({ password, onSelect }: Props) {
  const t = useTranslations("DemoAccounts");
  const [open, setOpen] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  // Hanya tampil bila diaktifkan, supaya tidak ikut terbawa ke produksi.
  if (process.env.NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS !== "true") return null;

  const handleSelect = (account: DemoAccount) => {
    setSelected(account.email);
    onSelect({ email: account.email, password });
  };

  return (
    <section
      aria-labelledby="demo-accounts-title"
      className="relative z-10 mt-4 w-full max-w-100 rounded-xl bg-surface shadow-mid"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="demo-accounts-list"
        className="flex w-full items-center justify-between gap-3 rounded-xl px-5 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span className="min-w-0">
          <span id="demo-accounts-title" className="block text-sm font-bold">
            {t("title")}
          </span>
          <span className="block text-xs text-foreground/70">
            {t("description")}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          size={16}
          className={`shrink-0 text-foreground/70 transition-transform motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          id="demo-accounts-list"
          className="space-y-3 border-t border-line px-3 py-3"
        >
          {ROLE_ORDER.map((role) => {
            const accounts = DEMO_ACCOUNTS.filter((a) => a.role === role);
            if (accounts.length === 0) return null;

            return (
              <div key={role}>
                <p className="px-3 pb-1 text-xs font-semibold text-foreground/70">
                  {t(ROLE_KEY[role])}
                </p>
                <ul className="space-y-0.5">
                  {accounts.map((account) => {
                    const isSelected = selected === account.email;
                    return (
                      <li key={account.email}>
                        <button
                          type="button"
                          onClick={() => handleSelect(account)}
                          aria-pressed={isSelected}
                          aria-label={t("fillAccount", { name: account.name })}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none ${
                            isSelected
                              ? "bg-surface-muted ring-2 ring-primary/40"
                              : ""
                          }`}
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-foreground/70">
                            <UserRound aria-hidden="true" size={16} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">
                              {account.name}
                            </span>
                            <span className="block truncate text-xs text-foreground/70">
                              {account.email}
                            </span>
                          </span>
                          <span className="hidden shrink-0 text-xs font-semibold text-accent-ink sm:block">
                            {account.title}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
