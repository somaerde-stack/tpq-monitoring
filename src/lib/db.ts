import Database from "@tauri-apps/plugin-sql";

let dbInstance: Database | null = null;

export interface TpqProfile {
  id: number;
  nama_tpq: string;
  alamat: string;
  no_hp: string;
  nama_pimpinan: string;
  logo_path: string;
  catatan_footer_laporan: string;
}

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;
  dbInstance = await Database.load("sqlite:tpq_monitor.db");
  await initSchema(dbInstance);
  return dbInstance;
}

async function initSchema(db: Database) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS tpq_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      nama_tpq TEXT NOT NULL,
      alamat TEXT DEFAULT '',
      no_hp TEXT DEFAULT '',
      nama_pimpinan TEXT DEFAULT '',
      logo_path TEXT DEFAULT '',
      catatan_footer_laporan TEXT DEFAULT ''
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS academic_years (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      label TEXT NOT NULL,
      is_active INTEGER DEFAULT 0
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama_lengkap TEXT NOT NULL,
      kelas_kelompok TEXT DEFAULT '',
      nama_wali TEXT DEFAULT '',
      no_wa_wali TEXT DEFAULT '',
      status TEXT DEFAULT 'aktif'
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS curriculums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kategori TEXT NOT NULL,
      nama_target TEXT NOT NULL,
      target_nilai INTEGER NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS period_targets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      academic_year_id INTEGER,
      curriculum_id INTEGER,
      bulan INTEGER,
      nilai_target INTEGER NOT NULL,
      FOREIGN KEY (academic_year_id) REFERENCES academic_years(id),
      FOREIGN KEY (curriculum_id) REFERENCES curriculums(id)
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS attendances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      academic_year_id INTEGER,
      tanggal TEXT NOT NULL,
      status TEXT NOT NULL,
      catatan TEXT DEFAULT '',
      FOREIGN KEY (student_id) REFERENCES students(id)
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS student_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      academic_year_id INTEGER,
      curriculum_id INTEGER,
      tanggal TEXT NOT NULL,
      nilai_capaian INTEGER NOT NULL,
      catatan_ustadz TEXT DEFAULT '',
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (curriculum_id) REFERENCES curriculums(id)
    );
  `);

  // Seed default profile if empty
  const existing = await db.select<TpqProfile[]>("SELECT * FROM tpq_profile WHERE id = 1");
  if (existing.length === 0) {
    await db.execute(
      `INSERT INTO tpq_profile (id, nama_tpq, alamat, no_hp, nama_pimpinan, logo_path, catatan_footer_laporan)
       VALUES (1, $1, $2, $3, $4, '', $5)`,
      [
        "TPQ Al-Ikhlas (Dapat Diubah)",
        "Jl. Contoh Alamat No. 123",
        "0812-3456-7890",
        "Ustadz/Ustadzah Pimpinan",
        "Laporan ini dibuat secara otomatis oleh TPQ Monitor.",
      ]
    );
  }
}

export async function getTpqProfile(): Promise<TpqProfile> {
  const db = await getDb();
  const rows = await db.select<TpqProfile[]>("SELECT * FROM tpq_profile WHERE id = 1");
  return rows[0];
}

export async function updateTpqProfile(profile: Omit<TpqProfile, "id">) {
  const db = await getDb();
  await db.execute(
    `UPDATE tpq_profile
     SET nama_tpq = $1, alamat = $2, no_hp = $3, nama_pimpinan = $4, logo_path = $5, catatan_footer_laporan = $6
     WHERE id = 1`,
    [
      profile.nama_tpq,
      profile.alamat,
      profile.no_hp,
      profile.nama_pimpinan,
      profile.logo_path,
      profile.catatan_footer_laporan,
    ]
  );
}
