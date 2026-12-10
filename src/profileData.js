// [kolom di jsonb stats, label lengkap, label pendek untuk radar]
export const STAT_KEYS = [
  ["kewarasan", "Tingkat Kewarasan", "Waras"],
  ["kelas_pagi", "Kehadiran Kelas Pagi", "Pagi"],
  ["ngetik_otw", "Kecepatan Ngetik “Otw”", "Otw"],
  ["beban_kelompok", "Beban Kelompok", "Beban"],
  ["nyontek", "Skill Nyontek", "Nyontek"],
  ["makan_gratis", "Respon Makanan Gratis", "Makan"],
];

// Pilihan dropdown untuk form pengumpulan data (biar tinggal render)
export const STATUS_OPTIONS = [
  "HTS (Hubungan Tanpa Status)",
  "Lagi Fokus Karir (Padahal Nggak Ada yang Mau)",
  "Menunggu Kepastian dari Dia",
  "Sudah Di-booking Mbak-Mbak SCBD",
];

const NICK = ["Slebew", "Kang Gorengan", "Si Paling Sibuk", "Sultan Kantin"];
const TTL = [
  "Bikini Bottom, 30 Februari 2005",
  "London, 31 April 2005",
  "Cabang Mars Bagian Selatan, 1 Januari 2005",
  "Atlantis, 32 Desember 2004",
  "Hogwarts, 31 September 2005",
];
const SKILL = [
  ["Bisa tidur dengan mata terbuka", "Fast respon kalau ada makanan gratis"],
  ["Ahli meminjam pulpen tanpa mengembalikan", "Ngetik “otw” padahal baru bangun"],
  ["Menghilang saat kerja kelompok", "Jago pura-pura paham"],
];
const AWARDS = [
  ["Duta Titip Absen", "Donatur Wi-Fi Sekolah"],
  ["Paling Sering Hilang Pas Kerja Kelompok"],
  ["Raja Telat Sejagat", "Master Pura-pura Sakit"],
];
const SINS = [
  ["Pernah ketiduran di kelas guru killer baris paling depan", "Masih utang Rp5.000 ke bendahara sejak kelas 10"],
  ["Pura-pura sakit pas ada ulangan", "Ngaku “otw” padahal masih di kasur"],
  ["Menghapus nama sendiri dari daftar piket"],
];

// Data demo, dipakai selama Supabase belum tersambung.
export function demoProfile(i) {
  const stats = {};
  STAT_KEYS.forEach(([k], j) => (stats[k] = ((i * 37 + j * 53) % 88) + 8));
  return {
    nickname: NICK[i % NICK.length],
    ttl_fake: TTL[i % TTL.length],
    status_hubungan: STATUS_OPTIONS[i % STATUS_OPTIONS.length],
    skills: SKILL[i % SKILL.length],
    awards: AWARDS[i % AWARDS.length],
    sins: SINS[i % SINS.length],
    stats,
    photo_asli: null,
  };
}

export const DEMO_TESTI = [
  { id: 1, author: "Anonim", message: "Orang paling santai se-angkatan, tapi selalu ada pas butuh.", created_at: "" },
  { id: 2, author: "Temen sebangku", message: "Masih utang gorengan dari kelas 10, saksi hidup.", created_at: "" },
];