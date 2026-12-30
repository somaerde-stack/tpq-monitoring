"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import {
  getCurriculums,
  addCurriculum,
  updateCurriculum,
  deleteCurriculum,
  getStudents,
  getActiveAcademicYear,
  getRecentProgress,
  addProgress,
  deleteProgress,
  type Curriculum,
  type Student,
  type ProgressRow,
} from "@/lib/db";

export default function KurikulumPage() {
  const [items, setItems] = useState<Curriculum[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [progressList, setProgressList] = useState<ProgressRow[]>([]);

  // Form kurikulum
  const [editingId, setEditingId] = useState<number | null>(null);
  const [kategori, setKategori] = useState("Iqro / Al-Qur'an");
  const [namaTarget, setNamaTarget] = useState("");
  const [targetNilai, setTargetNilai] = useState(100);

  // Form catat capaian murid
  const [studentId, setStudentId] = useState<number>(0);
  const [curriculumId, setCurriculumId] = useState<number>(0);
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [nilaiCapaian, setNilaiCapaian] = useState(0);
  const [catatanUstadz, setCatatanUstadz] = useState("");

  const loadAll = async () => {
    try {
      const [cList, sList, pList] = await Promise.all([
        getCurriculums(),
        getStudents(),
        getRecentProgress(),
      ]);
      setItems(cList);
      setStudents(sList);
      setProgressList(pList);
      if (sList.length > 0 && studentId === 0) setStudentId(sList[0].id);
      if (cList.length > 0 && curriculumId === 0) setCurriculumId(cList[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setKategori("Iqro / Al-Qur'an");
    setNamaTarget("");
    setTargetNilai(100);
  };

  const handleSaveCurriculum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaTarget.trim()) return;
    if (editingId !== null) {
      await updateCurriculum({
        id: editingId,
        kategori: kategori.trim(),
        nama_target: namaTarget.trim(),
        target_nilai: Number(targetNilai) || 100,
      });
    } else {
      await addCurriculum({
        kategori: kategori.trim(),
        nama_target: namaTarget.trim(),
        target_nilai: Number(targetNilai) || 100,
      });
    }
    resetForm();
    await loadAll();
  };

  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !curriculumId) return;
    const activeYear = await getActiveAcademicYear();
    await addProgress({
      student_id: studentId,
      academic_year_id: activeYear ? activeYear.id : null,
      curriculum_id: curriculumId,
      tanggal,
      nilai_capaian: Number(nilaiCapaian) || 0,
      catatan_ustadz: catatanUstadz.trim(),
    });
    setNilaiCapaian(0);
    setCatatanUstadz("");
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Kurikulum, Target & Pencapaian Murid</h2>
        <p className="text-sm text-slate-500">
          Atur target materi TPQ secara dinamis dan catat progres pencapaian tiap murid.
        </p>
      </div>

      {/* Form CRUD Target Kurikulum */}
      <form onSubmit={handleSaveCurriculum} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            {editingId !== null ? "Edit Target Kurikulum" : "Tambah Target Kurikulum TPQ"}
          </h3>
          {editingId !== null && (
            <button type="button" onClick={resetForm} className="text-xs text-slate-500 hover:text-slate-800 inline-flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Batal
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Kategori (mis. Tahfidz)"
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="text"
            required
            placeholder="Nama Materi / Target (mis. QS. An-Naba)"
            value={namaTarget}
            onChange={(e) => setNamaTarget(e.target.value)}
            className="md:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="number"
            required
            min={1}
            placeholder="Nilai Target (mis. 40)"
            value={targetNilai}
            onChange={(e) => setTargetNilai(Number(e.target.value))}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg"
        >
          <Plus className="w-4 h-4" />
          {editingId !== null ? "Simpan Perubahan" : "Tambah Target"}
        </button>
      </form>

      {/* Tabel Kurikulum */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 font-medium">Kategori</th>
              <th className="px-4 py-3 font-medium">Nama Materi / Target</th>
              <th className="px-4 py-3 font-medium">Target Nilai (Halaman/Ayat/Skor)</th>
              <th className="px-4 py-3 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                  Belum ada target kurikulum. Tambahkan di atas.
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-emerald-700">{c.kategori}</td>
                  <td className="px-4 py-3 text-slate-900">{c.nama_target}</td>
                  <td className="px-4 py-3 text-slate-600">{c.target_nilai}</td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button
                      onClick={() => {
                        setEditingId(c.id);
                        setKategori(c.kategori);
                        setNamaTarget(c.nama_target);
                        setTargetNilai(c.target_nilai);
                      }}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={async () => {
                        await deleteCurriculum(c.id);
                        await loadAll();
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Form Input Capaian Murid */}
      <form onSubmit={handleAddProgress} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Catat Pencapaian Target Murid</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <select
            value={studentId}
            onChange={(e) => setStudentId(Number(e.target.value))}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value={0}>-- Pilih Murid --</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.nama_lengkap}</option>
            ))}
          </select>
          <select
            value={curriculumId}
            onChange={(e) => setCurriculumId(Number(e.target.value))}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value={0}>-- Pilih Materi --</option>
            {items.map((c) => (
              <option key={c.id} value={c.id}>{c.kategori} - {c.nama_target}</option>
            ))}
          </select>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="number"
            min={0}
            placeholder="Capaian"
            value={nilaiCapaian}
            onChange={(e) => setNilaiCapaian(Number(e.target.value))}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            placeholder="Catatan Ustadz/ah"
            value={catatanUstadz}
            onChange={(e) => setCatatanUstadz(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-lg"
        >
          <Plus className="w-4 h-4" />
          Simpan Capaian
        </button>
      </form>

      {/* Riwayat Capaian */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-200 font-semibold text-sm text-slate-800">
          Riwayat Pencapaian Terbaru
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-2.5 font-medium">Tanggal</th>
              <th className="px-4 py-2.5 font-medium">Murid</th>
              <th className="px-4 py-2.5 font-medium">Materi</th>
              <th className="px-4 py-2.5 font-medium">Capaian / Target</th>
              <th className="px-4 py-2.5 font-medium">Catatan</th>
              <th className="px-4 py-2.5 font-medium text-right">Hapus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {progressList.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Belum ada catatan pencapaian murid.
                </td>
              </tr>
            ) : (
              progressList.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 text-slate-600">{p.tanggal}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{p.nama_lengkap}</td>
                  <td className="px-4 py-2.5 text-slate-600">{p.kategori} - {p.nama_target}</td>
                  <td className="px-4 py-2.5 font-medium text-emerald-700">
                    {p.nilai_capaian} / {p.target_nilai}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500">{p.catatan_ustadz || "-"}</td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={async () => {
                        await deleteProgress(p.id);
                        await loadAll();
                      }}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
