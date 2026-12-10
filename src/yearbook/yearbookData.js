/**
 * Struktur konten halaman Yearbook VISTARA.
 *
 * Catatan untuk pengelola konten:
 * - Profil anggota angkatan otomatis diambil dari data `members` (Supabase / App.jsx).
 * - Foto kelas, foto kenangan, kata pengantar, serta pesan & kesan di bawah ini
 *   disiapkan dengan struktur yang rapi agar mudah diganti dengan aset foto/teks asli.
 *   Isi properti `src` dengan import file gambar dari `src/assets/yearbook/...`
 *   atau URL publik Supabase Storage.
 */

export const YEARBOOK_FOREWORD = {
  eyebrow: "KATA PENGANTAR",
  title: "Dari Gerbang Pertama Menuju Puncak Bersama",
  paragraphs: [
    "Every Great Kingdom is Built upon a Long Journey. Dari gerbang pertama hingga menara tertinggi, kita melangkah sebagai VISTARA Gen 1 di jalan yang belum pernah ditempuh sebelumnya.",
    "Di antara tawa di bawah panji angkatan, lelah saat mendaki, dan persaudaraan yang menguat di setiap langkah, buku kenangan ini hadir sebagai gulungan kisah perjalanan kita.",
    "Perjalanan ini tidak pernah sekadar tentang mencapai puncak — perjalanan itu sendirilah yang menjadi puncak terbaik kita. Mazi Gia Panta.",
  ],
  signature: "Redaksi & Keluarga Besar VISTARA Gen 1",
  year: "2026",
};

export const YEARBOOK_CLASS_PHOTOS = [
  {
    id: "class-formal",
    slotLabel: "SLOT FOTO KELAS FORMAL",
    title: "Potret Resmi Angkatan VISTARA",
    caption: "Ganti slot ini dengan foto resmi angkatan / foto kelas formal.",
    year: "VISTARA GEN 1 · 2026",
    src: "",
  },
  {
    id: "class-candid",
    slotLabel: "SLOT FOTO KEBERSAMAAN",
    title: "Satu Keluarga, Satu Cerita",
    caption: "Ganti slot ini dengan foto bebas / kebersamaan seluruh anggota.",
    year: "MAZI GIA PANTA",
    src: "",
  },
];

export const YEARBOOK_MEMORIES_PAGES = [
  {
    chapter: "DOKUMENTASI & KENANGAN · BAGIAN I",
    title: "Langkah Awal & Hari-Hari Biasa",
    subtitle: "Ruang kelas, koridor, dan cerita kecil yang menjadi fondasi kebersamaan.",
    items: [
      { id: "mem-01", slot: "FOTO 01", caption: "Hari-hari awal bersama VISTARA", src: "" },
      { id: "mem-02", slot: "FOTO 02", caption: "Suasana kelas & kerja kelompok", src: "" },
      { id: "mem-03", slot: "FOTO 03", caption: "Momen istirahat & tawa bersama", src: "" },
      { id: "mem-04", slot: "FOTO 04", caption: "Di balik layar persiapan acara", src: "" },
    ],
  },
  {
    chapter: "DOKUMENTASI & KENANGAN · BAGIAN II",
    title: "Panggung, Perjalanan & Puncak",
    subtitle: "Setiap acara, perjalanan, dan selebrasi yang takkan terganti oleh waktu.",
    items: [
      { id: "mem-05", slot: "FOTO 05", caption: "Kebersamaan di kegiatan angkatan", src: "" },
      { id: "mem-06", slot: "FOTO 06", caption: "Potret candid terbaik angkatan", src: "" },
      { id: "mem-07", slot: "FOTO 07", caption: "Momen puncak perjalanan Gen 1", src: "" },
      { id: "mem-08", slot: "FOTO 08", caption: "Kenangan terakhir sebelum melangkah maju", src: "" },
    ],
  },
];

export const YEARBOOK_MESSAGES = {
  eyebrow: "PESAN & KESAN",
  title: "Untuk Masa Lalu yang Hangat & Masa Depan yang Luas",
  notes: [
    {
      from: "Untuk Seluruh VISTARA Gen 1",
      body: "Terima kasih telah menjadi rumah di tengah padatnya hari. Sejauh apa pun langkah kita nanti, cerita di buku ini akan selalu mengingatkan dari mana kita berangkat.",
    },
    {
      from: "Pesan Angkatan",
      body: "Jangan pernah takut bermimpi besar. Teruslah membawa nama baik, solidaritas, dan semangat MAZI GIA PANTA ke mana pun semesta membawa kita.",
    },
    {
      from: "Ruang Catatan Warga",
      body: "Slot pesan dan kesan tambahan dapat diisi dari testimoni resmi anggota atau kutipan berkesan menjelang kelulusan.",
    },
  ],
};

export const YEARBOOK_CLOSING = {
  eyebrow: "PENUTUP · EPILOGUE",
  headline: "Every Great Kingdom is Built upon a Long Journey.",
  body: "From the first gate to the highest tower, we are VISTARA the Gen 1. This book is the scroll of our journey. This journey was never just about reaching the peak — the journey itself was PEAK. A Peak Journey.",
  signoff: "— VISTARA —",
  footer: "MAZI GIA PANTA · BERSAMA UNTUK SELAMANYA · 2026",
};

/**
 * Membangun daftar halaman berurutan untuk FlipBook (jumlah halaman selalu genap
 * agar sampul depan & sampul belakang menutup rapi sebagai buku fisik).
 */
export function buildYearbookPages(members = []) {
  const safeMembers = Array.isArray(members) ? members : [];
  const membersPerPage = 2;
  const memberChunks = [];
  for (let i = 0; i < safeMembers.length; i += membersPerPage) {
    memberChunks.push({
      startIndex: i,
      items: safeMembers.slice(i, i + membersPerPage),
    });
  }

  // Hitung nomor halaman (1-based index di array pages)
  const pages = [];

  // 0: Front Cover (hard)
  pages.push({ id: "front-cover", type: "cover-front", label: "Sampul Depan", density: "hard" });
  // 1: Inside Title / Dedication
  pages.push({ id: "title-page", type: "title", label: "Halaman Judul", density: "soft" });
  // 2: Kata Pengantar
  pages.push({ id: "foreword", type: "foreword", label: "Kata Pengantar", density: "soft" });
  // 3: Daftar Isi (tocIndex diisi setelah semua halaman tersusun)
  pages.push({ id: "toc", type: "toc", label: "Daftar Isi", density: "soft" });
  // 4: Filosofi & Identitas VISTARA
  pages.push({ id: "identity", type: "identity", label: "Tentang & Semboyan", density: "soft" });
  // 5-6: Foto Kelas & Angkatan
  pages.push({
    id: "class-photo-1",
    type: "class-photo",
    label: "Foto Kelas Formal",
    density: "soft",
    photo: YEARBOOK_CLASS_PHOTOS[0],
  });
  pages.push({
    id: "class-photo-2",
    type: "class-photo",
    label: "Foto Kebersamaan",
    density: "soft",
    photo: YEARBOOK_CLASS_PHOTOS[1],
  });

  // Profil Anggota Angkatan
  const membersStartPage = pages.length;
  memberChunks.forEach((chunk, idx) => {
    pages.push({
      id: `members-${idx + 1}`,
      type: "members",
      label: `Profil Anggota #${String(chunk.startIndex + 1).padStart(2, "0")}-${String(
        chunk.startIndex + chunk.items.length,
      ).padStart(2, "0")}`,
      density: "soft",
      chunk,
    });
  });

  // Foto Kenangan & Dokumentasi
  const memoriesStartPage = pages.length;
  YEARBOOK_MEMORIES_PAGES.forEach((group, idx) => {
    pages.push({
      id: `memories-${idx + 1}`,
      type: "memories",
      label: group.title,
      density: "soft",
      group,
    });
  });

  // Pesan & Kesan
  const messagesStartPage = pages.length;
  pages.push({
    id: "messages",
    type: "messages",
    label: "Pesan & Kesan",
    density: "soft",
  });

  // Closing Page
  const closingPageIndex = pages.length;
  pages.push({
    id: "closing",
    type: "closing",
    label: "Halaman Penutup",
    density: "soft",
  });

  // Jika total halaman + 1 (Back Cover) masih ganjil, sisipkan lembar endpaper belakang
  // agar total halaman selalu genap (Front Cover tunggal di awal, Back Cover tunggal di akhir).
  if ((pages.length + 1) % 2 !== 0) {
    pages.push({
      id: "endpaper-back",
      type: "endpaper",
      label: "Lembar Akhir",
      density: "soft",
    });
  }

  pages.push({ id: "back-cover", type: "cover-back", label: "Sampul Belakang", density: "hard" });

  const tocSections = [
    { title: "Sampul & Halaman Judul", subtitle: "A Peak Journey · VISTARA Gen 1", pageIndex: 1 },
    { title: "Kata Pengantar", subtitle: "Dari Gerbang Pertama Menuju Puncak", pageIndex: 2 },
    { title: "Identitas & Semboyan", subtitle: "MAZI GIA PANTA · Bersama Untuk Selamanya", pageIndex: 4 },
    { title: "Foto Kelas & Angkatan", subtitle: "Potret Resmi & Kebersamaan", pageIndex: 5 },
    {
      title: "Profil Anggota Angkatan",
      subtitle: `${safeMembers.length} Anggota Keluarga VISTARA`,
      pageIndex: membersStartPage,
    },
    {
      title: "Foto Kenangan & Dokumentasi",
      subtitle: "Arsip Momen & Perjalanan",
      pageIndex: memoriesStartPage,
    },
    { title: "Pesan & Kesan", subtitle: "Catatan Hangat Angkatan", pageIndex: messagesStartPage },
    { title: "Closing Page", subtitle: "Epilogue & Sampul Belakang", pageIndex: closingPageIndex },
  ];

  return { pages, tocSections };
}
