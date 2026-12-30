"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
  getAttendanceByDate,
  saveAttendanceBatch,
  getActiveAcademicYear,
  type AttendanceRow,
} from "@/lib/db";

const STATUS_OPTS: { code: "H" | "I" | "S" | "A"; label: string; activeCls: string }[] = [
  { code: "H", label: "Hadir", activeCls: "bg-emerald-600 text-white border-emerald-600" },
  { code: "I", label: "Izin", activeCls: "bg-blue-600 text-white border-blue-600" },
  { code: "S", label: "Sakit", activeCls: "bg-amber-500 text-white border-amber-500" },
  { code: "A", label: "Alpa", activeCls: "bg-red-600 text-white border-red-600" },
];

export default function AbsensiPage() {
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [savedMsg, setSavedMsg] = useState("");

  const loadData = async (tgl: string) => {
    try {
      const data = await getAttendanceByDate(tgl);
      setRows(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData(tanggal);
  }, [tanggal]);

  const setRowStatus = (studentId: number, status: "H" | "I" | "S" | "A") => {
    setRows((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, status } : r))
    );
  };

  const setRowCatatan = (studentId: number, catatan: string) => {
    setRows((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, catatan } : r))
    );
  };

  const handleSave = async () => {
    const activeYear = await getActiveAcademicYear();
    await saveAttendanceBatch(
      tanggal,
      activeYear ? activeYear.id : null,
      rows.map((r) => ({ student_id: r.student_id, status: r.status || "H", catatan: r.catatan }))
    );
    setSavedMsg("Absensi berhasil disimpan!");
    setTimeout(() => setSavedMsg(""), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Absensi Harian Murid</h2>
          <p className="text-sm text-slate-500">Pilih tanggal, tandai kehadiran murid aktif, lalu simpan.</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          />
          <button
            onClick={handleSave}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-medium rounded-lg"
          >
            <Save className="w-4 h-4" />
            Simpan Absensi
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="px-4 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm font-medium">
          {savedMsg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 font-medium">Nama Murid</th>
              <th className="px-4 py-3 font-medium">Kelas</th>
              <th className="px-4 py-3 font-medium">Status Kehadiran</th>
              <th className="px-4 py-3 font-medium">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  Belum ada murid aktif. Tambahkan murid di menu <b>Data Murid</b> terlebih dahulu.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.student_id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{r.nama_lengkap}</td>
                  <td className="px-4 py-3 text-slate-500">{r.kelas_kelompok || "-"}</td>
                  <td className="px-4 py-3">
                    <div className="inline-flex gap-1.5">
                      {STATUS_OPTS.map((opt) => (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => setRowStatus(r.student_id, opt.code)}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                            r.status === opt.code
                              ? opt.activeCls
                              : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={r.catatan}
                      onChange={(e) => setRowCatatan(r.student_id, e.target.value)}
                      placeholder="Opsional"
                      className="w-full max-w-xs px-2.5 py-1 border border-slate-300 rounded-md text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
