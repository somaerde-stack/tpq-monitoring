"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const targetDataBulanan = [
  { materi: "Iqro / Al-Qur'an", Target: 100, Capaian: 88 },
  { materi: "Tahfidz", Target: 100, Capaian: 82 },
  { materi: "Doa Harian", Target: 100, Capaian: 95 },
  { materi: "Praktik Sholat", Target: 100, Capaian: 90 },
];

const targetDataTahunan = [
  { materi: "Iqro / Al-Qur'an", Target: 100, Capaian: 91 },
  { materi: "Tahfidz", Target: 100, Capaian: 85 },
  { materi: "Doa Harian", Target: 100, Capaian: 96 },
  { materi: "Praktik Sholat", Target: 100, Capaian: 92 },
];

const absensiData = [
  { name: "Hadir", value: 92, color: "#10b981" },
  { name: "Izin", value: 4, color: "#3b82f6" },
  { name: "Sakit", value: 3, color: "#f59e0b" },
  { name: "Alpa", value: 1, color: "#ef4444" },
];

const trenTahunan = [
  { bulan: "Jul", Kehadiran: 89, Target: 80 },
  { bulan: "Agu", Kehadiran: 91, Target: 84 },
  { bulan: "Sep", Kehadiran: 90, Target: 86 },
  { bulan: "Okt", Kehadiran: 93, Target: 89 },
  { bulan: "Nov", Kehadiran: 92, Target: 90 },
  { bulan: "Des", Kehadiran: 94, Target: 92 },
];

export default function DashboardPage() {
  const [periode, setPeriode] = useState<"bulanan" | "tahunan">("bulanan");
  const currentTargetData = periode === "bulanan" ? targetDataBulanan : targetDataTahunan;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard Monitoring TPQ</h2>
          <p className="text-sm text-slate-500">
            Ringkasan kehadiran murid dan ketercapaian target kurikulum untuk orang tua & stakeholder.
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
          <button
            onClick={() => setPeriode("bulanan")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              periode === "bulanan"
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Per Bulan
          </button>
          <button
            onClick={() => setPeriode("tahunan")}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              periode === "tahunan"
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Per Tahun Ajaran
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Rata-rata Kehadiran</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-700">92%</span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Sangat Baik
            </span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Murid Sesuai Target</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">28 / 32</span>
            <span className="text-xs text-slate-500">Murid Aktif</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Periode Laporan Aktif</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-900">
              {periode === "bulanan" ? "Desember 2026" : "TA 2026/2027"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4">
            Perbandingan Target TPQ vs Capaian Murid ({periode === "bulanan" ? "Bulan Ini" : "Tahun Ajaran"})
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentTargetData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="materi" tick={{ fontSize: 12 }} />
                <YAxis unit="%" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Target" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Capaian" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Proporsi Kehadiran</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={absensiData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {absensiData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `${val}%`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {periode === "tahunan" && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4">
            Tren Perkembangan Kehadiran & Target (Tahun Ajaran)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trenTahunan}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="bulan" />
                <YAxis unit="%" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Kehadiran" stroke="#059669" strokeWidth={2.5} />
                <Line type="monotone" dataKey="Target" stroke="#3b82f6" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
