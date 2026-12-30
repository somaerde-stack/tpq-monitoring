"use client";

import { useEffect, useState } from "react";
import { Save, Plus, Trash2, CheckCircle2 } from "lucide-react";
import {
  getTpqProfile,
  updateTpqProfile,
  getAcademicYears,
  addAcademicYear,
  setActiveAcademicYear,
  deleteAcademicYear,
  type AcademicYear,
} from "@/lib/db";

export default function PengaturanPage() {
  const [namaTpq, setNamaTpq] = useState("");
  const [alamat, setAlamat] = useState("");
  const [noHp, setNoHp] = useState("");
  const [namaPimpinan, setNamaPimpinan] = useState("");
  const [logoPath, setLogoPath] = useState("");
  const [footerLaporan, setFooterLaporan] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const [years, setYears] = useState<AcademicYear[]>([]);
  const [newYearLabel, setNewYearLabel] = useState("");

  const loadAll = async () => {
    try {
      const p = await getTpqProfile();
      setNamaTpq(p.nama_tpq || "");
      setAlamat(p.alamat || "");
      setNoHp(p.no_hp || "");
      setNamaPimpinan(p.nama_pimpinan || "");
      setLogoPath(p.logo_path || "");
      setFooterLaporan(p.catatan_footer_laporan || "");
      const ys = await getAcademicYears();
      setYears(ys);
    } catch (err) {
      console.error("Gagal memuat pengaturan:", err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateTpqProfile({
      nama_tpq: namaTpq,
      alamat,
      no_hp: noHp,
      nama_pimpinan: namaPimpinan,
      logo_path: logoPath,
      catatan_footer_laporan: footerLaporan,
    });
    setSavedMsg("Identitas TPQ berhasil disimpan!");
    setTimeout(() => setSavedMsg(""), 3000);
  };

  const handleAddYear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newYearLabel.trim()) return;
    await addAcademicYear(newYearLabel.trim());
    setNewYearLabel("");
    await loadAll();
  };

  const handleSetActive = async (id: number) => {
    await setActiveAcademicYear(id);
    await loadAll();
  };

  const handleDeleteYear = async (id: number) => {
    await deleteAcademicYear(id);
    await loadAll();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Identitas TPQ & Tahun Ajaran</h2>
        <p className="text-sm text-slate-500">
          Ubah nama TPQ, alamat, nama pimpinan, dan kelola tahun ajaran aktif secara dinamis.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Profil Lembaga / Kop Laporan</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nama TPQ</label>
            <input
              type="text"
              required
              value={namaTpq}
              onChange={(e) => setNamaTpq(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nomor HP / WhatsApp</label>
            <input
              type="text"
              value={noHp}
              onChange={(e) => setNoHp(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Kepala / Pengasuh TPQ</label>
            <input
              type="text"
              value={namaPimpinan}
              onChange={(e) => setNamaPimpinan(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">URL / Path Logo (Opsional)</label>
            <input
              type="text"
              value={logoPath}
              onChange={(e) => setLogoPath(e.target.value)}
              placeholder="Kosongkan jika tanpa logo"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Alamat Lengkap</label>
          <textarea
            rows={2}
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Catatan Footer Laporan</label>
          <input
            type="text"
            value={footerLaporan}
            onChange={(e) => setFooterLaporan(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Save className="w-4 h-4" />
            Simpan Identitas
          </button>
          {savedMsg && <span className="text-sm text-emerald-700 font-medium">{savedMsg}</span>}
        </div>
      </form>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Kelola Tahun Ajaran</h3>
        <form onSubmit={handleAddYear} className="flex gap-2">
          <input
            type="text"
            value={newYearLabel}
            onChange={(e) => setNewYearLabel(e.target.value)}
            placeholder="Contoh: 2027/2028 atau 1449 H"
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        </form>
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {years.map((y) => (
            <div key={y.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-900">{y.label}</span>
                {y.is_active === 1 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800 font-medium">
                    <CheckCircle2 className="w-3 h-3" /> Aktif
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {y.is_active !== 1 && (
                  <button
                    onClick={() => handleSetActive(y.id)}
                    className="px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md"
                  >
                    Jadikan Aktif
                  </button>
                )}
                <button
                  onClick={() => handleDeleteYear(y.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
