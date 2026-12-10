export const STATUS_CHOICES = ["Kuliah", "Bekerja", "Lainnya"];

export const STATUS_META = {
  Kuliah: {
    label: "Kuliah",
    color: "#dbb581",
    ring: "rgba(219, 181, 129, 0.9)",
    bg: "rgba(219, 181, 129, 0.16)",
    institutionLabel: "Universitas / Kampus",
    detailLabel: "Jurusan / Program Studi",
    institutionPlaceholder: "Contoh: Institut Teknologi Bandung",
    detailPlaceholder: "Contoh: Teknik Informatika",
  },
  Bekerja: {
    label: "Bekerja",
    color: "#e28595",
    ring: "rgba(196, 86, 106, 0.92)",
    bg: "rgba(109, 45, 56, 0.34)",
    institutionLabel: "Perusahaan / Tempat Kerja",
    detailLabel: "Posisi / Bidang Pekerjaan",
    institutionPlaceholder: "Contoh: PT Teknologi Nusantara",
    detailPlaceholder: "Contoh: Product Designer",
  },
  Lainnya: {
    label: "Lainnya",
    color: "#9db4e8",
    ring: "rgba(130, 156, 214, 0.92)",
    bg: "rgba(53, 62, 84, 0.45)",
    institutionLabel: "Institusi / Aktivitas",
    detailLabel: "Fokus / Keterangan",
    institutionPlaceholder: "Contoh: Wirausaha / Gap Year / Kursus",
    detailPlaceholder: "Contoh: Persiapan Beasiswa / Studio Kreatif",
  },
};

export const CITY_PRESETS = [
  // Indonesia
  { city: "Jakarta", province: "DKI Jakarta", country: "Indonesia", lat: -6.208, lng: 106.845 },
  { city: "Bandung", province: "Jawa Barat", country: "Indonesia", lat: -6.917, lng: 107.619 },
  { city: "Depok", province: "Jawa Barat", country: "Indonesia", lat: -6.402, lng: 106.794 },
  { city: "Bogor", province: "Jawa Barat", country: "Indonesia", lat: -6.597, lng: 106.806 },
  { city: "Bekasi", province: "Jawa Barat", country: "Indonesia", lat: -6.238, lng: 106.975 },
  { city: "Tangerang", province: "Banten", country: "Indonesia", lat: -6.178, lng: 106.631 },
  { city: "Tangerang Selatan", province: "Banten", country: "Indonesia", lat: -6.288, lng: 106.717 },
  { city: "Serang", province: "Banten", country: "Indonesia", lat: -6.12, lng: 106.15 },
  { city: "Cirebon", province: "Jawa Barat", country: "Indonesia", lat: -6.732, lng: 108.552 },
  { city: "Yogyakarta", province: "DI Yogyakarta", country: "Indonesia", lat: -7.795, lng: 110.369 },
  { city: "Sleman", province: "DI Yogyakarta", country: "Indonesia", lat: -7.715, lng: 110.355 },
  { city: "Semarang", province: "Jawa Tengah", country: "Indonesia", lat: -6.966, lng: 110.419 },
  { city: "Surakarta", province: "Jawa Tengah", country: "Indonesia", lat: -7.575, lng: 110.824 },
  { city: "Purwokerto", province: "Jawa Tengah", country: "Indonesia", lat: -7.424, lng: 109.23 },
  { city: "Surabaya", province: "Jawa Timur", country: "Indonesia", lat: -7.257, lng: 112.752 },
  { city: "Malang", province: "Jawa Timur", country: "Indonesia", lat: -7.966, lng: 112.632 },
  { city: "Jember", province: "Jawa Timur", country: "Indonesia", lat: -8.172, lng: 113.702 },
  { city: "Denpasar", province: "Bali", country: "Indonesia", lat: -8.67, lng: 115.212 },
  { city: "Medan", province: "Sumatera Utara", country: "Indonesia", lat: 3.595, lng: 98.672 },
  { city: "Padang", province: "Sumatera Barat", country: "Indonesia", lat: -0.947, lng: 100.417 },
  { city: "Pekanbaru", province: "Riau", country: "Indonesia", lat: 0.507, lng: 101.447 },
  { city: "Batam", province: "Kepulauan Riau", country: "Indonesia", lat: 1.045, lng: 104.03 },
  { city: "Palembang", province: "Sumatera Selatan", country: "Indonesia", lat: -2.976, lng: 104.775 },
  { city: "Bandar Lampung", province: "Lampung", country: "Indonesia", lat: -5.429, lng: 105.261 },
  { city: "Banda Aceh", province: "Aceh", country: "Indonesia", lat: 5.548, lng: 95.323 },
  { city: "Pontianak", province: "Kalimantan Barat", country: "Indonesia", lat: -0.026, lng: 109.342 },
  { city: "Banjarmasin", province: "Kalimantan Selatan", country: "Indonesia", lat: -3.319, lng: 114.59 },
  { city: "Balikpapan", province: "Kalimantan Timur", country: "Indonesia", lat: -1.237, lng: 116.852 },
  { city: "Samarinda", province: "Kalimantan Timur", country: "Indonesia", lat: -0.502, lng: 117.153 },
  { city: "Makassar", province: "Sulawesi Selatan", country: "Indonesia", lat: -5.147, lng: 119.432 },
  { city: "Manado", province: "Sulawesi Utara", country: "Indonesia", lat: 1.474, lng: 124.842 },
  { city: "Palu", province: "Sulawesi Tengah", country: "Indonesia", lat: -0.891, lng: 119.87 },
  { city: "Mataram", province: "Nusa Tenggara Barat", country: "Indonesia", lat: -8.583, lng: 116.116 },
  { city: "Kupang", province: "Nusa Tenggara Timur", country: "Indonesia", lat: -10.177, lng: 123.607 },
  { city: "Ambon", province: "Maluku", country: "Indonesia", lat: -3.695, lng: 128.181 },
  { city: "Jayapura", province: "Papua", country: "Indonesia", lat: -2.591, lng: 140.668 },
  // Internasional
  { city: "Singapura", province: "Central Region", country: "Singapura", lat: 1.352, lng: 103.819 },
  { city: "Kuala Lumpur", province: "Wilayah Persekutuan", country: "Malaysia", lat: 3.139, lng: 101.686 },
  { city: "Tokyo", province: "Kanto", country: "Jepang", lat: 35.676, lng: 139.65 },
  { city: "Kyoto", province: "Kansai", country: "Jepang", lat: 35.011, lng: 135.768 },
  { city: "Osaka", province: "Kansai", country: "Jepang", lat: 34.693, lng: 135.502 },
  { city: "Seoul", province: "Seoul", country: "Korea Selatan", lat: 37.566, lng: 126.978 },
  { city: "Taipei", province: "Taipei", country: "Taiwan", lat: 25.033, lng: 121.565 },
  { city: "Beijing", province: "Beijing", country: "Tiongkok", lat: 39.904, lng: 116.407 },
  { city: "Melbourne", province: "Victoria", country: "Australia", lat: -37.813, lng: 144.963 },
  { city: "Sydney", province: "New South Wales", country: "Australia", lat: -33.868, lng: 151.209 },
  { city: "Perth", province: "Western Australia", country: "Australia", lat: -31.952, lng: 115.861 },
  { city: "London", province: "Greater London", country: "Inggris", lat: 51.507, lng: -0.127 },
  { city: "Manchester", province: "North West England", country: "Inggris", lat: 53.48, lng: -2.242 },
  { city: "Amsterdam", province: "North Holland", country: "Belanda", lat: 52.367, lng: 4.904 },
  { city: "Delft", province: "South Holland", country: "Belanda", lat: 52.011, lng: 4.357 },
  { city: "Berlin", province: "Berlin", country: "Jerman", lat: 52.52, lng: 13.405 },
  { city: "Munich", province: "Bavaria", country: "Jerman", lat: 48.135, lng: 11.582 },
  { city: "Paris", province: "Ile-de-France", country: "Prancis", lat: 48.856, lng: 2.352 },
  { city: "Kairo", province: "Cairo", country: "Mesir", lat: 30.044, lng: 31.235 },
  { city: "New York", province: "New York", country: "Amerika Serikat", lat: 40.712, lng: -74.006 },
  { city: "Toronto", province: "Ontario", country: "Kanada", lat: 43.653, lng: -79.383 },
];

/**
 * Membulatkan koordinat ke tingkat perkiraan kota (~110m-1km) untuk menjaga privasi alamat rumah.
 */
export function roundCityCoord(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.round(num * 1000) / 1000;
}

export function findCityPreset(cityName) {
  const target = (cityName || "").trim().toLowerCase();
  if (!target) return null;
  return (
    CITY_PRESETS.find((c) => c.city.toLowerCase() === target) ||
    CITY_PRESETS.find((c) => c.city.toLowerCase().includes(target)) ||
    null
  );
}

/**
 * Memberi sedikit offset spiral pada marker yang berada di koordinat kota yang sama
 * agar setiap foto profil anggota tetap terlihat dan mudah diklik.
 */
export function spreadOverlappingMarkers(items) {
  const groups = new Map();
  items.forEach((item) => {
    const key = `${Number(item.latitude).toFixed(2)}_${Number(item.longitude).toFixed(2)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });

  const result = [];
  groups.forEach((group) => {
    if (group.length === 1) {
      const it = group[0];
      result.push({
        ...it,
        displayLat: Number(it.latitude),
        displayLng: Number(it.longitude),
      });
      return;
    }

    group.forEach((it, idx) => {
      const angle = Math.PI / 4 + (idx / group.length) * Math.PI * 2;
      const radius = 0.045 + Math.floor(idx / 6) * 0.03;
      result.push({
        ...it,
        displayLat: Number(it.latitude) + Math.sin(angle) * radius * 0.85,
        displayLng: Number(it.longitude) + Math.cos(angle) * radius,
      });
    });
  });

  return result;
}

/**
 * Mencari koordinat perkiraan tingkat kota via OpenStreetMap Nominatim.
 */
export async function geocodeCityNominatim({ city, province, country }) {
  const parts = [city, province, country].map((s) => (s || "").trim()).filter(Boolean);
  if (!parts.length) {
    throw new Error("Isi nama kota terlebih dahulu.");
  }
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(parts.join(", "))}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Gagal mencari koordinat (${res.status}).`);
  }
  const data = await res.json();
  if (!Array.isArray(data) || !data.length) {
    throw new Error("Kota tidak ditemukan. Pilih dari daftar kota atau klik langsung di mini-peta.");
  }
  return {
    lat: roundCityCoord(data[0].lat),
    lng: roundCityCoord(data[0].lon),
    displayName: data[0].display_name,
  };
}

export const DEMO_MEMBER_LOCATIONS = [
  {
    id: 101,
    member_id: 1,
    city: "Bandung",
    province: "Jawa Barat",
    country: "Indonesia",
    latitude: -6.917,
    longitude: 107.619,
    status: "Kuliah",
    institution: "Institut Teknologi Bandung",
    major_or_role: "Teknik Informatika",
    batch_year: 2026,
    notes: "Masih sering kangen kantin sekolah.",
    member_consented: true,
    is_approved: true,
    is_published: true,
  },
  {
    id: 102,
    member_id: 2,
    city: "Yogyakarta",
    province: "DI Yogyakarta",
    country: "Indonesia",
    latitude: -7.795,
    longitude: 110.369,
    status: "Kuliah",
    institution: "Universitas Gadjah Mada",
    major_or_role: "Arsitektur",
    batch_year: 2026,
    notes: "Anak kos Jogja garis keras.",
    member_consented: true,
    is_approved: true,
    is_published: true,
  },
  {
    id: 103,
    member_id: 3,
    city: "Jakarta",
    province: "DKI Jakarta",
    country: "Indonesia",
    latitude: -6.208,
    longitude: 106.845,
    status: "Bekerja",
    institution: "Studio Kreatif Nusantara",
    major_or_role: "Visual Designer",
    batch_year: 2026,
    notes: "Siap ngopi kalau main ke Jakarta.",
    member_consented: true,
    is_approved: true,
    is_published: true,
  },
  {
    id: 104,
    member_id: 4,
    city: "Surabaya",
    province: "Jawa Timur",
    country: "Indonesia",
    latitude: -7.257,
    longitude: 112.752,
    status: "Kuliah",
    institution: "Institut Teknologi Sepuluh Nopember",
    major_or_role: "Sistem Informasi",
    batch_year: 2026,
    notes: "",
    member_consented: true,
    is_approved: true,
    is_published: true,
  },
  {
    id: 105,
    member_id: 5,
    city: "Singapura",
    province: "Central Region",
    country: "Singapura",
    latitude: 1.352,
    longitude: 103.819,
    status: "Kuliah",
    institution: "Nanyang Technological University",
    major_or_role: "Computer Science",
    batch_year: 2026,
    notes: "Mazi Gia Panta dari negeri tetangga.",
    member_consented: true,
    is_approved: true,
    is_published: true,
  },
];
