import type { Metadata } from "next";
import Link from "next/link";
import { LayoutDashboard, Users, BookOpen, CalendarCheck, FileText, Settings } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "TPQ Monitor - Aplikasi Monitoring TPQ",
  description: "Program monitoring kehadiran murid, kurikulum TPQ, dan pencapaian target secara dinamis.",
};

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/absensi", label: "Absensi Harian", icon: CalendarCheck },
  { href: "/kurikulum", label: "Kurikulum & Target", icon: BookOpen },
  { href: "/murid", label: "Data Murid", icon: Users },
  { href: "/laporan", label: "Laporan / Rapor", icon: FileText },
  { href: "/pengaturan", label: "Identitas & Pengaturan", icon: Settings },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-slate-50 text-slate-800 antialiased">
        <div className="flex min-h-screen">
          <aside className="no-print w-64 bg-emerald-900 text-emerald-50 flex flex-col shrink-0">
            <div className="p-6 border-b border-emerald-800">
              <h1 className="text-xl font-bold tracking-tight">TPQ Monitor</h1>
              <p className="text-xs text-emerald-300 mt-1">Sistem Dinamis Offline-First</p>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors"
                  >
                    <Icon className="w-4 h-4 text-emerald-300" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-emerald-800 text-xs text-emerald-300">
              v0.1.0 • Tauri v2 + Next.js
            </div>
          </aside>
          <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
