"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import {
  ClipboardList,
  FileBarChart,
  FileText,
  HandCoins,
  IdCard,
  KeyRound,
  LayoutDashboard,
  Shield,
  UsersRound,
  Wallet,
  X,
  type LucideIcon,
  Star,
  ReceiptText,
} from "lucide-react";
import Brand from "../assets/Brand";
import { getAksesMenuAction, type AksesMenu } from "@/actions/menu";

/**
 * Aturan tampil menu (harus sama dengan pengecekan di halaman/server action):
 *  - "semua"      : setiap akun yang login
 *  - "superAdmin" : hanya Pimpinan Klinik / Super Admin
 *  - fitur[]      : Super Admin, atau akun yang dicentang "Lihat" salah satu fitur di Hak Akses
 * Menyembunyikan menu hanya untuk tampilan; pengamanan tetap di proxy.ts & server action.
 */
type Aturan = "semua" | "superAdmin" | (keyof AksesMenu["lihat"])[];
type NavLink = {
  name: string;
  href: string;
  icon: LucideIcon;
  akses: Aturan;
  nameKey?: "myMenu";
  nonSuperAdmin?: boolean;
};
type NavGroup = { label: string; links: NavLink[] };

const navGroups: NavGroup[] = [
  {
    label: "menu",
    links: [
      {
        name: "dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        akses: "semua",
      },
    ],
  },
  {
    label: "patients",
    links: [
      {
        name: "patientRecords",
        href: "/rekap-pasien",
        icon: IdCard,
        akses: ["rekap_pasien", "input_pasien"],
      },
    ],
  },
  {
    // Data pribadi karyawan (termasuk Pimpinan Klinik yang juga menangani pasien)
    label: "myWork",
    links: [
      {
        name: "myPerformance",
        href: "/kinerja-saya",
        icon: Star,
        akses: "semua",
      },
      {
        name: "myServiceFees",
        href: "/jasa-pelayanan",
        icon: Wallet,
        akses: "semua",
      },
    ],
  },
  {
    label: "hr",
    links: [
      {
        name: "employees",
        href: "/karyawan",
        icon: UsersRound,
        akses: "superAdmin",
      },
      {
        name: "accounts",
        href: "/akun",
        icon: KeyRound,
        akses: "superAdmin",
      },
      {
        name: "accessRights",
        href: "/hak-akses",
        icon: Shield,
        akses: "superAdmin",
      },
    ],
  },
  {
    label: "services",
    links: [
      {
        name: "serviceRates",
        href: "/tarif-jasa",
        icon: HandCoins,
        akses: "superAdmin",
      },
      {
        name: "serviceCatalog",
        href: "/katalog-layanan",
        icon: ClipboardList,
        akses: ["katalog_layanan"],
      },
      {
        name: "serviceReports",
        href: "/laporan-layanan",
        icon: FileBarChart,
        akses: "superAdmin",
      },
    ],
  },
  {
    label: "finance",
    links: [
      {
        name: "financePage",
        href: "/keuangan",
        icon: FileText,
        akses: ["arus_kas"],
      },
      {
        name: "digitalInvoice",
        href: "/invoice-digital",
        icon: ReceiptText,
        akses: ["invoice_digital"],
      },
      {
        name: "reimbursements",
        href: "/verifikasi-reimburse",
        icon: Wallet,
        akses: "superAdmin",
      },
      {
        name: "Reimburse",
        nameKey: "myMenu",
        href: "/reimburse",
        icon: Wallet,
        akses: ["reimburse"],
        nonSuperAdmin: true,
      },
    ],
  },
];

function boleh(aturan: Aturan, akses: AksesMenu | null): boolean {
  if (aturan === "semua") return true;
  if (!akses) return false; // belum dimuat → sembunyikan dulu
  if (akses.isSuperAdmin) return true;
  if (aturan === "superAdmin") return false;
  return aturan.some((f) => akses.lihat[f]);
}

/** Cache per akun selama tab terbuka, supaya menu tidak berkedip tiap pindah halaman */
const cacheAkses = new Map<string, AksesMenu>();

function useAksesMenu(): AksesMenu | null {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const [state, setState] = useState<{
    userId: string;
    akses: AksesMenu;
  } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let batal = false;
    // Selalu ambil ulang di latar belakang: perubahan Hak Akses langsung terlihat
    getAksesMenuAction()
      .catch(() => null)
      .then((akses) => {
        if (batal || !akses) return;
        cacheAkses.set(userId, akses);
        setState({ userId, akses });
      });
    return () => {
      batal = true;
    };
  }, [userId]);

  if (!userId) return null;
  if (state?.userId === userId) return state.akses;
  return cacheAkses.get(userId) ?? null;
}

function NavList({
  pathname,
  onNavigate,
}: {
  pathname: string | null;
  onNavigate?: () => void;
}) {
  const tReimburse = useTranslations("Reimburse");
  const akses = useAksesMenu();
  const t = useTranslations("Navigation");
  // Grup tanpa menu yang boleh dibuka ikut disembunyikan
  const groups = navGroups
    .map((g) => ({
      ...g,
      links: g.links.filter(
        (l) =>
          boleh(l.akses, akses) && !(l.nonSuperAdmin && akses?.isSuperAdmin),
      ),
    }))
    .filter((g) => g.links.length > 0);

  return (
    <nav className="py-2" aria-label={t("mainMenu")}>
      {groups.map((group) => (
        <section className="mt-3" key={group.label}>
          <p className="px-4 pb-1.5 text-[10px] font-bold tracking-wide text-ink-3">
            {t(group.label)}
          </p>
          {group.links.map(({ name, nameKey, href, icon: Icon }) => {
            const active =
              pathname !== null &&
              href !== "#" &&
              (pathname === href || pathname.startsWith(`${href}/`));

            return (
              <Link
                key={name}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`mx-1 flex h-8.5 items-center gap-2.5 rounded-md px-3 text-[12px] ${
                  active
                    ? "bg-emerald-500 text-white font-semibold"
                    : "text-ink-3 hover:bg-surface-hover"
                }`}
              >
                <Icon aria-hidden="true" size={14} strokeWidth={1.8} />
                {nameKey ? tReimburse(nameKey) : t(name)}
              </Link>
            );
          })}
        </section>
      ))}
    </nav>
  );
}

function ActiveNavList({ onNavigate }: { onNavigate?: () => void }) {
  return <NavList pathname={usePathname()} onNavigate={onNavigate} />;
}

/** usePathname() dibaca di dalam Suspense (wajib di route dinamis dengan cacheComponents) */
function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavList pathname={null} onNavigate={onNavigate} />}>
      <ActiveNavList onNavigate={onNavigate} />
    </Suspense>
  );
}

export default function Sidebar({
  menuOpen,
  onClose,
}: {
  menuOpen: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("Navigation");

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-55 flex-col overflow-hidden border-r border-line bg-surface lg:flex print:hidden">
        <div className="flex h-16.5 shrink-0 items-center border-b border-line px-4">
          <Brand />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Navigation />
        </div>
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label={t("closeMenu")}
            className="absolute inset-0 size-full bg-black/30"
            onClick={onClose}
          />
          <aside className="relative flex h-full w-65 flex-col overflow-hidden bg-surface p-4">
            <div className="flex shrink-0 items-center justify-between border-b pb-4">
              <Brand />
              <button aria-label={t("closeMenu")} onClick={onClose}>
                <X size={20} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <Navigation onNavigate={onClose} />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
