"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import {
  getTpqProfile,
  getStudents,
  getActiveAcademicYear,
  getStudentReportSummary,
  type TpqProfile,
  type Student,
  type AcademicYear,
} from "@/lib/db";

export default function LaporanPage() {
  const [profile, setProfile] = useState<TpqProfile | null>(null);
  const [activeYear, setActiveYear] = useState<AcademicYear | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<number>(0);
  const [mode, setMode] = useState<"bulanan" | "tahunan">("bulanan");
  const [bulan, setBulan] = useState(() => new Date().toISOString().slice(0, 7));

  const [counts, setCounts] = useState({ H: 0, I: 0, S: 0, A: 0 });
  const [progressList, setProgressList] = useState<
    { kategori: string; nama_target: string; target_nilai: number; max_capaian: number }[]
  >([]);

  useEffect(() => {
    (async () => {
      const [p, y, s] = await Promise.all([
        getTpqProfile(),
        getActiveAcademicYear(),
        getStudents(),
      ]);
      setProfile(p);
      setActiveYear(y);
      setStudents(s);
      if (s.length > 0) setSelectedStudentId(s[0].id);
    })();
  }, []);

  useEffect(() => {
    if (!selectedStudentId) return;
    (async () => {
      const res = await getStudentReportSummary(
        selectedStudentId,
        mode === "bulanan" ? bulan : null
      );
      setCounts(res.counts);
      setProgressList(res.progressList);
    })();
  }, [selectedStudentId, mode, bulan]);

  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const totalPertemuan = counts.H + counts.I + counts.S + counts.A;
  const persenHadir = totalPertemuan > 0 ? Math.round((counts.H / totalPertemuan) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Laporan / Rapor Wali Murid</h2>
          <p className="text-sm text-slate-500">Siap cetak A4 atau simpan ke PDF lewat tombol Cetak.</p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg"
        >
          <Printer className="w-4 h-4" />
          Cetak / Simpan PDF
        </button>
      </div>

      {/* Filter */}
      <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-center">
        <select
          value={selectedStudentId}
          onChange={(e) => setSelectedStudentId(Number(e.target.value))}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          {students.length === 0 && <option value={0}>Belum ada data murid</option>}
          {students.map((s) => (
            <option key={s.id} value={s.id}>{s.nama_lengkap}</option>
          ))}
        </select>

        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as "bulanan" | "tahunan")}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="bulanan">Laporan Bulanan</option>
          <option value="tahunan">Laporan Tahun Ajaran</option>
        </select>

        {mode === "bulanan" && (
          <input
            type="month"
            value={bulan}
            onChange={(e) => setBulan(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          />
        )}
      </div>

      {/* Lembar Laporan A4 */}
      <div className="print-area bg-white p-8 rounded-xl border border-slate-200 shadow-sm max-w-3xl space-y-6">
        <div className="border-b-2 border-emerald-800 pb-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-emerald-900">
              {profile?.nama_tpq || "Nama TPQ"}
            </h1>
            <p className="text-sm text-slate-600">{profile?.alamat}</p>
            <p className="text-xs text-slate-500">Telp/WA: {profile?.no_hp || "-"}</p>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p className="font-semibold text-slate-700 uppercase">Laporan Perkembangan Murid</p>
            <p>Tahun Ajaran: {activeYear?.label || "-"}</p>
            <p>Periode: {mode === "bulanan" ? bulan : "Tahunan"}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Nama Murid</p>
            <p className="font-semibold text-slate-900">{selectedStudent?.nama_lengkap || "-"}</p>
          </div>
          <div>
            <p className="text-slate-500">Kelas / Kelompok</p>
            <p className="font-semibold text-slate-900">{selectedStudent?.kelas_kelompok || "-"}</p>
          </div>
          <div>
            <p className="text-slate-500">Wali Murid</p>
            <p className="font-semibold text-slate-900">{selectedStudent?.nama_wali || "-"}</p>
          </div>
          <div>
            <p className="text-slate-500">Persentase Kehadiran</p>
            <p className="font-bold text-emerald-700">{persenHadir}% ({counts.H} dari {totalPertemuan} pertemuan)</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 text-center">
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
            <p className="text-xs text-emerald-700">Hadir</p>
            <p className="text-xl font-bold text-emerald-800">{counts.H}</p>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-xs text-blue-700">Izin</p>
            <p className="text-xl font-bold text-blue-800">{counts.I}</p>
          </div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-xs text-amber-700">Sakit</p>
            <p className="text-xl font-bold text-amber-800">{counts.S}</p>
          </div>
          <div className="p-3 rounded-lg bg-red-50 border border-red-200">
            <p className="text-xs text-red-700">Alpa</p>
            <p className="text-xl font-bold text-red-800">{counts.A}</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Pencapaian Target Materi TPQ</h3>
          <table className="w-full text-sm border border-slate-200">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2 text-left border-b">Kategori</th>
                <th className="px-3 py-2 text-left border-b">Target Materi</th>
                <th className="px-3 py-2 text-center border-b">Capaian / Target</th>
                <th className="px-3 py-2 text-center border-b">Persentase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {progressList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-400">
                    Belum ada target kurikulum.
                  </td>
                </tr>
              ) : (
                progressList.map((row, i) => {
                  const pct = row.target_nilai > 0 ? Math.min(100, Math.round((row.max_capaian / row.target_nilai) * 100)) : 0;
                  return (
                    <tr key={i}>
                      <td className="px-3 py-2 font-medium text-emerald-800">{row.kategori}</td>
                      <td className="px-3 py-2 text-slate-800">{row.nama_target}</td>
                      <td className="px-3 py-2 text-center">{row.max_capaian} / {row.target_nilai}</td>
                      <td className="px-3 py-2 text-center font-semibold">{pct}%</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="pt-8 flex justify-between text-sm">
          <div className="text-center">
            <p className="text-slate-600 mb-14">Orang Tua / Wali Murid,</p>
            <p className="font-semibold border-t border-slate-400 pt-1 px-4">
              {selectedStudent?.nama_wali || "........................."}
            </p>
          </div>
          <div className="text-center">
            <p className="text-slate-600 mb-14">Kepala / Pengasuh TPQ,</p>
            <p className="font-semibold border-t border-slate-400 pt-1 px-4">
              {profile?.nama_pimpinan || "........................."}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400 text-center pt-4 border-t border-slate-100">
          {profile?.catatan_footer_laporan}
        </p>
      </div>
    </div>
  );
}
