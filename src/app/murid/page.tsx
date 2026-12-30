"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { getStudents, addStudent, updateStudent, deleteStudent, type Student } from "@/lib/db";

export default function MuridPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [namaLengkap, setNamaLengkap] = useState("");
  const [kelasKelompok, setKelasKelompok] = useState("");
  const [namaWali, setNamaWali] = useState("");
  const [noWaWali, setNoWaWali] = useState("");
  const [status, setStatus] = useState("aktif");

  const loadData = async () => {
    try {
      const list = await getStudents();
      setStudents(list);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setNamaLengkap("");
    setKelasKelompok("");
    setNamaWali("");
    setNoWaWali("");
    setStatus("aktif");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaLengkap.trim()) return;
    if (editingId !== null) {
      await updateStudent({
        id: editingId,
        nama_lengkap: namaLengkap.trim(),
        kelas_kelompok: kelasKelompok.trim(),
        nama_wali: namaWali.trim(),
        no_wa_wali: noWaWali.trim(),
        status,
      });
    } else {
      await addStudent({
        nama_lengkap: namaLengkap.trim(),
        kelas_kelompok: kelasKelompok.trim(),
        nama_wali: namaWali.trim(),
        no_wa_wali: noWaWali.trim(),
        status,
      });
    }
    resetForm();
    await loadData();
  };

  const handleEdit = (s: Student) => {
    setEditingId(s.id);
    setNamaLengkap(s.nama_lengkap);
    setKelasKelompok(s.kelas_kelompok);
    setNamaWali(s.nama_wali);
    setNoWaWali(s.no_wa_wali);
    setStatus(s.status);
  };

  const handleDelete = async (id: number) => {
    await deleteStudent(id);
    if (editingId === id) resetForm();
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Data Murid & Wali</h2>
        <p className="text-sm text-slate-500">Tambah, ubah, atau hapus data murid TPQ beserta kontak wali murid.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            {editingId !== null ? "Edit Data Murid" : "Tambah Murid Baru"}
          </h3>
          {editingId !== null && (
            <button type="button" onClick={resetForm} className="text-xs text-slate-500 hover:text-slate-800 inline-flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Batal Edit
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Nama Lengkap Murid"
            value={namaLengkap}
            onChange={(e) => setNamaLengkap(e.target.value)}
            className="md:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="text"
            placeholder="Kelas / Jilid (mis. Iqro 2)"
            value={kelasKelompok}
            onChange={(e) => setKelasKelompok(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="text"
            placeholder="Nama Wali"
            value={namaWali}
            onChange={(e) => setNamaWali(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="text"
            placeholder="No. WA Wali"
            value={noWaWali}
            onChange={(e) => setNoWaWali(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="aktif">Status: Aktif</option>
            <option value="lulus">Status: Lulus</option>
            <option value="nonaktif">Status: Nonaktif</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" />
            {editingId !== null ? "Simpan Perubahan" : "Tambah Murid"}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 font-medium">Nama Murid</th>
              <th className="px-4 py-3 font-medium">Kelas / Kelompok</th>
              <th className="px-4 py-3 font-medium">Wali Murid</th>
              <th className="px-4 py-3 font-medium">No. WA</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Belum ada data murid. Silakan tambahkan murid baru di form atas.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{s.nama_lengkap}</td>
                  <td className="px-4 py-3 text-slate-600">{s.kelas_kelompok || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{s.nama_wali || "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{s.no_wa_wali || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      s.status === "aktif"
                        ? "bg-emerald-100 text-emerald-800"
                        : s.status === "lulus"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-slate-200 text-slate-700"
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button onClick={() => handleEdit(s)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md" title="Edit">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(s.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-md" title="Hapus">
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
