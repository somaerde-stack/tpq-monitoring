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

export interface AcademicYear {
  id: number;
  label: string;
  is_active: number;
}

export interface Student {
  id: number;
  nama_lengkap: string;
  kelas_kelompok: string;
  nama_wali: string;
  no_wa_wali: string;
  status: string;
}

export interface Curriculum {
  id: number;
  kategori: string;
  nama_target: string;
  target_nilai: number;
}

export interface AttendanceRow {
  student_id: number;
  nama_lengkap: string;
  kelas_kelompok: string;
  status: "H" | "I" | "S" | "A" | "";
  catatan: string;
}

export interface ProgressRow {
  id: number;
  student_id: number;
  curriculum_id: number;
  tanggal: string;
  nilai_capaian: number;
  catatan_ustadz: string;
  nama_lengkap?: string;
  kategori?: string;
  nama_target?: string;
  target_nilai?: number;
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
    CREATE TABLE IF NOT EXISTS attendances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      academic_year_id INTEGER,
      tanggal TEXT NOT NULL,
      status TEXT NOT NULL,
      catatan TEXT DEFAULT '',
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS student_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      academic_year_id INTEGER,
      curriculum_id INTEGER NOT NULL,
      tanggal TEXT NOT NULL,
      nilai_capaian INTEGER NOT NULL,
      catatan_ustadz TEXT DEFAULT '',
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY (curriculum_id) REFERENCES curriculums(id) ON DELETE CASCADE
    );
  `);

  // Seed default profile
  const existingProfile = await db.select<TpqProfile[]>("SELECT * FROM tpq_profile WHERE id = 1");
  if (existingProfile.length === 0) {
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

  // Seed default academic year
  const existingYears = await db.select<AcademicYear[]>("SELECT * FROM academic_years");
  if (existingYears.length === 0) {
    await db.execute("INSERT INTO academic_years (label, is_active) VALUES ($1, 1)", ["2026/2027"]);
  }
}

// ---------- IDENTITAS TPQ ----------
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

// ---------- TAHUN AJARAN ----------
export async function getAcademicYears(): Promise<AcademicYear[]> {
  const db = await getDb();
  return db.select<AcademicYear[]>("SELECT * FROM academic_years ORDER BY id DESC");
}

export async function getActiveAcademicYear(): Promise<AcademicYear | null> {
  const db = await getDb();
  const rows = await db.select<AcademicYear[]>("SELECT * FROM academic_years WHERE is_active = 1 LIMIT 1");
  return rows[0] ?? null;
}

export async function addAcademicYear(label: string) {
  const db = await getDb();
  await db.execute("INSERT INTO academic_years (label, is_active) VALUES ($1, 0)", [label]);
}

export async function setActiveAcademicYear(id: number) {
  const db = await getDb();
  await db.execute("UPDATE academic_years SET is_active = 0");
  await db.execute("UPDATE academic_years SET is_active = 1 WHERE id = $1", [id]);
}

export async function deleteAcademicYear(id: number) {
  const db = await getDb();
  await db.execute("DELETE FROM academic_years WHERE id = $1", [id]);
}

// ---------- MURID ----------
export async function getStudents(): Promise<Student[]> {
  const db = await getDb();
  return db.select<Student[]>("SELECT * FROM students ORDER BY nama_lengkap ASC");
}

export async function addStudent(s: Omit<Student, "id">) {
  const db = await getDb();
  await db.execute(
    "INSERT INTO students (nama_lengkap, kelas_kelompok, nama_wali, no_wa_wali, status) VALUES ($1, $2, $3, $4, $5)",
    [s.nama_lengkap, s.kelas_kelompok, s.nama_wali, s.no_wa_wali, s.status]
  );
}

export async function updateStudent(s: Student) {
  const db = await getDb();
  await db.execute(
    "UPDATE students SET nama_lengkap = $1, kelas_kelompok = $2, nama_wali = $3, no_wa_wali = $4, status = $5 WHERE id = $6",
    [s.nama_lengkap, s.kelas_kelompok, s.nama_wali, s.no_wa_wali, s.status, s.id]
  );
}

export async function deleteStudent(id: number) {
  const db = await getDb();
  await db.execute("DELETE FROM attendances WHERE student_id = $1", [id]);
  await db.execute("DELETE FROM student_progress WHERE student_id = $1", [id]);
  await db.execute("DELETE FROM students WHERE id = $1", [id]);
}

// ---------- KURIKULUM & TARGET ----------
export async function getCurriculums(): Promise<Curriculum[]> {
  const db = await getDb();
  return db.select<Curriculum[]>("SELECT * FROM curriculums ORDER BY kategori ASC, nama_target ASC");
}

export async function addCurriculum(c: Omit<Curriculum, "id">) {
  const db = await getDb();
  await db.execute(
    "INSERT INTO curriculums (kategori, nama_target, target_nilai) VALUES ($1, $2, $3)",
    [c.kategori, c.nama_target, c.target_nilai]
  );
}

export async function updateCurriculum(c: Curriculum) {
  const db = await getDb();
  await db.execute(
    "UPDATE curriculums SET kategori = $1, nama_target = $2, target_nilai = $3 WHERE id = $4",
    [c.kategori, c.nama_target, c.target_nilai, c.id]
  );
}

export async function deleteCurriculum(id: number) {
  const db = await getDb();
  await db.execute("DELETE FROM student_progress WHERE curriculum_id = $1", [id]);
  await db.execute("DELETE FROM curriculums WHERE id = $1", [id]);
}

// ---------- ABSENSI ----------
export async function getAttendanceByDate(tanggal: string): Promise<AttendanceRow[]> {
  const db = await getDb();
  const students = await db.select<Student[]>("SELECT * FROM students WHERE status = 'aktif' ORDER BY nama_lengkap ASC");
  const records = await db.select<{ student_id: number; status: "H" | "I" | "S" | "A"; catatan: string }[]>(
    "SELECT student_id, status, catatan FROM attendances WHERE tanggal = $1",
    [tanggal]
  );
  const map = new Map(records.map((r) => [r.student_id, r]));
  return students.map((s) => {
    const rec = map.get(s.id);
    return {
      student_id: s.id,
      nama_lengkap: s.nama_lengkap,
      kelas_kelompok: s.kelas_kelompok,
      status: rec ? rec.status : "H",
      catatan: rec ? rec.catatan : "",
    };
  });
}

export async function saveAttendanceBatch(
  tanggal: string,
  academicYearId: number | null,
  rows: { student_id: number; status: string; catatan: string }[]
) {
  const db = await getDb();
  await db.execute("DELETE FROM attendances WHERE tanggal = $1", [tanggal]);
  for (const r of rows) {
    if (!r.status) continue;
    await db.execute(
      "INSERT INTO attendances (student_id, academic_year_id, tanggal, status, catatan) VALUES ($1, $2, $3, $4, $5)",
      [r.student_id, academicYearId, tanggal, r.status, r.catatan || ""]
    );
  }
}

// ---------- PENCAPAIAN MURID ----------
export async function getRecentProgress(): Promise<ProgressRow[]> {
  const db = await getDb();
  return db.select<ProgressRow[]>(`
    SELECT sp.*, s.nama_lengkap, c.kategori, c.nama_target, c.target_nilai
    FROM student_progress sp
    JOIN students s ON s.id = sp.student_id
    JOIN curriculums c ON c.id = sp.curriculum_id
    ORDER BY sp.tanggal DESC, sp.id DESC
    LIMIT 50
  `);
}

export async function addProgress(p: {
  student_id: number;
  academic_year_id: number | null;
  curriculum_id: number;
  tanggal: string;
  nilai_capaian: number;
  catatan_ustadz: string;
}) {
  const db = await getDb();
  await db.execute(
    `INSERT INTO student_progress (student_id, academic_year_id, curriculum_id, tanggal, nilai_capaian, catatan_ustadz)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [p.student_id, p.academic_year_id, p.curriculum_id, p.tanggal, p.nilai_capaian, p.catatan_ustadz]
  );
}

export async function deleteProgress(id: number) {
  const db = await getDb();
  await db.execute("DELETE FROM student_progress WHERE id = $1", [id]);
}

// ---------- REKAP LAPORAN ----------
export async function getStudentReportSummary(studentId: number, monthPrefix: string | null) {
  const db = await getDb();
  const dateFilter = monthPrefix ? "AND tanggal LIKE $2" : "";
  const params = monthPrefix ? [studentId, `${monthPrefix}%`] : [studentId];

  const attCounts = await db.select<{ status: string; total: number }[]>(
    `SELECT status, COUNT(*) as total FROM attendances WHERE student_id = $1 ${dateFilter} GROUP BY status`,
    params
  );

  const progressList = await db.select<{
    kategori: string;
    nama_target: string;
    target_nilai: number;
    max_capaian: number;
  }[]>(
    `SELECT c.kategori, c.nama_target, c.target_nilai, COALESCE(MAX(sp.nilai_capaian), 0) as max_capaian
     FROM curriculums c
     LEFT JOIN student_progress sp ON sp.curriculum_id = c.id AND sp.student_id = $1 ${dateFilter.replace("tanggal", "sp.tanggal")}
     GROUP BY c.id
     ORDER BY c.kategori ASC, c.nama_target ASC`,
    params
  );

  const counts = { H: 0, I: 0, S: 0, A: 0 };
  for (const row of attCounts) {
    if (row.status in counts) counts[row.status as keyof typeof counts] = row.total;
  }
  return { counts, progressList };
}
