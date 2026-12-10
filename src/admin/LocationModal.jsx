import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  X,
  Save,
  MapPin,
  Search,
  GraduationCap,
  Briefcase,
  Sparkles,
  ShieldCheck,
  Navigation,
} from "lucide-react";
import { supabase } from "../supabase";
import PHOTO from "../assets/photo.webp";
import {
  CITY_PRESETS,
  STATUS_CHOICES,
  STATUS_META,
  findCityPreset,
  geocodeCityNominatim,
  roundCityCoord,
} from "../data/cityCoordinates";
import "./locations.css";

export default function LocationModal({
  locationItem,
  members,
  existingLocations,
  onClose,
  onSaved,
  notify,
}) {
  const isNew = !locationItem?.id;

  const existingByMember = useMemo(() => {
    const map = new Map();
    (existingLocations || []).forEach((loc) => {
      map.set(String(loc.member_id), loc);
    });
    return map;
  }, [existingLocations]);

  const defaultMemberId = useMemo(() => {
    if (locationItem?.member_id) return String(locationItem.member_id);
    const available = members.find((m) => !existingByMember.has(String(m.id)));
    return available ? String(available.id) : String(members[0]?.id || "");
  }, [locationItem, members, existingByMember]);

  const [form, setForm] = useState({
    member_id: defaultMemberId,
    city: locationItem?.city || "Bandung",
    province: locationItem?.province || "Jawa Barat",
    country: locationItem?.country || "Indonesia",
    latitude: locationItem?.latitude ?? -6.917,
    longitude: locationItem?.longitude ?? 107.619,
    status: locationItem?.status || "Kuliah",
    institution: locationItem?.institution || "",
    major_or_role: locationItem?.major_or_role || "",
    batch_year: locationItem?.batch_year || "",
    notes: locationItem?.notes || "",
    member_consented: locationItem?.member_consented ?? true,
    is_approved: locationItem?.is_approved ?? true,
    is_published: locationItem?.is_published ?? true,
  });

  const [memberSearch, setMemberSearch] = useState("");
  const [cityPresetKey, setCityPresetKey] = useState("");
  const [geocoding, setGeocoding] = useState(false);
  const [saving, setSaving] = useState(false);

  const miniMapElRef = useRef(null);
  const miniMapRef = useRef(null);
  const miniPinRef = useRef(null);

  const selectedMember = useMemo(
    () => members.find((m) => String(m.id) === String(form.member_id)),
    [members, form.member_id],
  );

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) =>
      [m.full_name, m.name, m.nickname, m.role]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [members, memberSearch]);

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const applyPresetCity = (cityObj) => {
    if (!cityObj) return;
    setForm((prev) => ({
      ...prev,
      city: cityObj.city,
      province: cityObj.province,
      country: cityObj.country,
      latitude: cityObj.lat,
      longitude: cityObj.lng,
    }));
  };

  // Initialize Leaflet mini-map inside modal
  useEffect(() => {
    if (!miniMapElRef.current || miniMapRef.current) return;

    const lat = Number(form.latitude) || -6.208;
    const lng = Number(form.longitude) || 106.845;

    const map = L.map(miniMapElRef.current, {
      center: [lat, lng],
      zoom: 10,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
    }).addTo(map);

    const pin = L.circleMarker([lat, lng], {
      radius: 9,
      color: "#f6e3bf",
      weight: 2.5,
      fillColor: "#dbb581",
      fillOpacity: 0.9,
    }).addTo(map);

    map.on("click", (e) => {
      const nextLat = roundCityCoord(e.latlng.lat);
      const nextLng = roundCityCoord(e.latlng.lng);
      setForm((prev) => ({ ...prev, latitude: nextLat, longitude: nextLng }));
    });

    miniMapRef.current = map;
    miniPinRef.current = pin;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      miniMapRef.current = null;
      miniPinRef.current = null;
    };
  }, []);

  // Sync pin & view when lat/lng changes
  useEffect(() => {
    const map = miniMapRef.current;
    const pin = miniPinRef.current;
    const lat = Number(form.latitude);
    const lng = Number(form.longitude);
    if (!map || !pin || !Number.isFinite(lat) || !Number.isFinite(lng)) return;

    pin.setLatLng([lat, lng]);
    map.panTo([lat, lng], { animate: true });
  }, [form.latitude, form.longitude]);

  const handleGeocode = async () => {
    setGeocoding(true);
    try {
      const preset = findCityPreset(form.city);
      if (
        preset &&
        preset.city.toLowerCase() === form.city.trim().toLowerCase() &&
        (!form.country.trim() ||
          preset.country.toLowerCase() === form.country.trim().toLowerCase())
      ) {
        applyPresetCity(preset);
        notify(`Koordinat kota ${preset.city} diisi dari preset.`, "success");
        return;
      }
      const res = await geocodeCityNominatim({
        city: form.city,
        province: form.province,
        country: form.country,
      });
      setForm((prev) => ({ ...prev, latitude: res.lat, longitude: res.lng }));
      notify(`Koordinat tingkat kota ditemukan (${res.lat}, ${res.lng}).`, "success");
    } catch (err) {
      notify(err.message || "Gagal mencari koordinat kota.", "error");
    } finally {
      setGeocoding(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) {
      notify("Supabase belum tersambung.", "error");
      return;
    }
    if (!form.member_id) {
      notify("Pilih anggota dari tabel members terlebih dahulu.", "error");
      return;
    }
    if (!form.city.trim()) {
      notify("Nama kota wajib diisi.", "error");
      return;
    }

    const lat = roundCityCoord(form.latitude);
    const lng = roundCityCoord(form.longitude);
    if (lat === null || lng === null || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      notify("Koordinat latitude/longitude tidak valid.", "error");
      return;
    }

    const existingForMember = existingByMember.get(String(form.member_id));
    if (isNew && existingForMember) {
      notify(
        `Anggota ini sudah memiliki lokasi (${existingForMember.city}). Edit data yang sudah ada atau pilih anggota lain.`,
        "error",
      );
      return;
    }

    const payload = {
      member_id: Number(form.member_id),
      city: form.city.trim(),
      province: form.province.trim(),
      country: form.country.trim() || "Indonesia",
      latitude: lat,
      longitude: lng,
      status: STATUS_CHOICES.includes(form.status) ? form.status : "Kuliah",
      institution: form.institution.trim(),
      major_or_role: form.major_or_role.trim(),
      batch_year: form.batch_year ? Number(form.batch_year) : null,
      notes: form.notes.trim(),
      member_consented: Boolean(form.member_consented),
      is_approved: Boolean(form.is_approved),
      is_published: Boolean(form.is_published),
    };

    setSaving(true);
    try {
      let res;
      if (isNew) {
        res = await supabase.from("member_locations").insert(payload).select().single();
      } else {
        res = await supabase
          .from("member_locations")
          .update(payload)
          .eq("id", locationItem.id)
          .select()
          .single();
      }
      if (res.error) throw res.error;
      notify(
        isNew
          ? `Lokasi ${selectedMember?.full_name || "anggota"} berhasil ditambahkan!`
          : `Lokasi ${selectedMember?.full_name || "anggota"} diperbarui!`,
        "success",
      );
      onSaved(res.data);
    } catch (err) {
      notify("Gagal menyimpan lokasi: " + (err.message || err), "error");
    } finally {
      setSaving(false);
    }
  };

  const statusMeta = STATUS_META[form.status] || STATUS_META.Kuliah;

  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <form className="adm-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="adm-modal-head">
          <div>
            <h3>{isNew ? "Tambah Lokasi Alumni" : `Edit Lokasi: ${selectedMember?.full_name || "Anggota"}`}</h3>
            <p style={{ fontSize: 12, color: "var(--a-muted)" }}>
              Data nama &amp; foto diambil otomatis dari tabel <code>members</code>. Gunakan koordinat perkiraan tingkat kota.
            </p>
          </div>
          <button type="button" className="adm-btn adm-btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="adm-modal-body">
          {/* 1. Pilih Anggota */}
          <div className="adm-card" style={{ marginBottom: 16 }}>
            <div className="adm-card-head" style={{ marginBottom: 10 }}>
              <h4 className="adm-serif" style={{ fontSize: 20, color: "var(--a-gold-bright)" }}>
                1. Pilih Anggota (dari Tabel Members)
              </h4>
              <div className="adm-search" style={{ minWidth: 210 }}>
                <Search size={14} />
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Filter nama anggota..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                />
              </div>
            </div>

            {selectedMember && (
              <div className="adm-loc-member-preview">
                <img
                  src={selectedMember.photo_pencitraan || selectedMember.photo || PHOTO}
                  alt={selectedMember.full_name || selectedMember.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = PHOTO;
                  }}
                />
                <div>
                  <strong>{selectedMember.full_name || selectedMember.name}</strong>
                  <span>
                    {selectedMember.role || "Anggota VISTARA"}
                    {selectedMember.nickname ? ` · “${selectedMember.nickname}”` : ""}
                  </span>
                </div>
              </div>
            )}

            <div className="adm-field" style={{ marginBottom: 0 }}>
              <label>Anggota VISTARA</label>
              <select
                className="adm-select"
                value={form.member_id}
                onChange={(e) => setField("member_id", e.target.value)}
                disabled={!isNew}
              >
                {filteredMembers.map((m) => {
                  const hasExisting = existingByMember.has(String(m.id));
                  return (
                    <option key={m.id} value={m.id}>
                      {m.full_name || m.name} ({m.role || "Anggota"})
                      {hasExisting && isNew ? " — [Sudah ada lokasi]" : ""}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* 2. Lokasi Kota */}
          <div className="adm-card" style={{ marginBottom: 16 }}>
            <div className="adm-card-head" style={{ marginBottom: 12 }}>
              <h4 className="adm-serif" style={{ fontSize: 20, color: "var(--a-gold-bright)" }}>
                2. Lokasi Domisili (Tingkat Kota)
              </h4>
              <select
                className="adm-select"
                style={{ width: "auto", minWidth: 220 }}
                value={cityPresetKey}
                onChange={(e) => {
                  const val = e.target.value;
                  setCityPresetKey(val);
                  const found = CITY_PRESETS.find((c) => `${c.city}|${c.country}` === val);
                  if (found) applyPresetCity(found);
                }}
              >
                <option value="">Pilih cepat kota populer...</option>
                {CITY_PRESETS.map((c) => (
                  <option key={`${c.city}|${c.country}`} value={`${c.city}|${c.country}`}>
                    {c.city} — {c.country}
                  </option>
                ))}
              </select>
            </div>

            <div className="adm-form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
              <div className="adm-field">
                <label>Kota *</label>
                <input
                  className="adm-input"
                  placeholder="Contoh: Bandung"
                  value={form.city}
                  onChange={(e) => setField("city", e.target.value)}
                  required
                />
              </div>
              <div className="adm-field">
                <label>Provinsi / Wilayah</label>
                <input
                  className="adm-input"
                  placeholder="Contoh: Jawa Barat"
                  value={form.province}
                  onChange={(e) => setField("province", e.target.value)}
                />
              </div>
              <div className="adm-field">
                <label>Negara *</label>
                <input
                  className="adm-input"
                  placeholder="Contoh: Indonesia"
                  value={form.country}
                  onChange={(e) => setField("country", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="adm-form-grid" style={{ alignItems: "end" }}>
              <div className="adm-field">
                <label>
                  <span>Latitude Perkiraan Kota</span>
                  <small style={{ color: "var(--a-muted)", fontWeight: 400 }}>Dibulatkan 3 desimal</small>
                </label>
                <input
                  type="number"
                  step="0.001"
                  className="adm-input"
                  value={form.latitude}
                  onChange={(e) => setField("latitude", e.target.value)}
                  required
                />
              </div>
              <div className="adm-field">
                <label>
                  <span>Longitude Perkiraan Kota</span>
                  <button
                    type="button"
                    className="adm-btn adm-btn-sm"
                    style={{ padding: "2px 8px", fontSize: 11 }}
                    onClick={handleGeocode}
                    disabled={geocoding}
                  >
                    <Navigation size={11} />
                    {geocoding ? "Mencari..." : "Cari Koordinat Kota (OSM)"}
                  </button>
                </label>
                <input
                  type="number"
                  step="0.001"
                  className="adm-input"
                  value={form.longitude}
                  onChange={(e) => setField("longitude", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="adm-loc-minimap-wrap">
              <div ref={miniMapElRef} className="adm-loc-minimap" />
              <div className="adm-loc-minimap-bar">
                <span>
                  <MapPin size={12} style={{ verticalAlign: "-2px", color: "var(--a-gold)" }} /> Klik area pusat kota di peta untuk menyesuaikan titik perkiraan (bukan alamat rumah pribadi).
                </span>
                <code>
                  {roundCityCoord(form.latitude)}, {roundCityCoord(form.longitude)}
                </code>
              </div>
            </div>
          </div>

          {/* 3. Pendidikan / Pekerjaan */}
          <div className="adm-card" style={{ marginBottom: 16 }}>
            <div className="adm-card-head" style={{ marginBottom: 12 }}>
              <h4 className="adm-serif" style={{ fontSize: 20, color: "var(--a-gold-bright)" }}>
                3. Aktivitas &amp; Status Saat Ini
              </h4>
            </div>

            <div className="adm-field">
              <label>Status</label>
              <div className="adm-loc-status-group">
                {STATUS_CHOICES.map((st) => {
                  const Icon = st === "Kuliah" ? GraduationCap : st === "Bekerja" ? Briefcase : Sparkles;
                  return (
                    <button
                      key={st}
                      type="button"
                      className={`adm-loc-status-btn ${form.status === st ? "active" : ""}`}
                      onClick={() => setField("status", st)}
                    >
                      <Icon size={15} /> {st}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="adm-form-grid">
              <div className="adm-field">
                <label>{statusMeta.institutionLabel}</label>
                <input
                  className="adm-input"
                  placeholder={statusMeta.institutionPlaceholder}
                  value={form.institution}
                  onChange={(e) => setField("institution", e.target.value)}
                />
              </div>
              <div className="adm-field">
                <label>{statusMeta.detailLabel}</label>
                <input
                  className="adm-input"
                  placeholder={statusMeta.detailPlaceholder}
                  value={form.major_or_role}
                  onChange={(e) => setField("major_or_role", e.target.value)}
                />
              </div>
            </div>

            <div className="adm-form-grid">
              <div className="adm-field">
                <label>Tahun Mulai (Opsional)</label>
                <input
                  type="number"
                  className="adm-input"
                  placeholder="Contoh: 2026"
                  value={form.batch_year}
                  onChange={(e) => setField("batch_year", e.target.value)}
                />
              </div>
              <div className="adm-field">
                <label>Catatan Singkat (Opsional)</label>
                <input
                  className="adm-input"
                  placeholder="Pesan singkat atau sapaan di peta"
                  maxLength={140}
                  value={form.notes}
                  onChange={(e) => setField("notes", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 4. Persetujuan & Publikasi */}
          <div className="adm-card">
            <div className="adm-card-head" style={{ marginBottom: 10 }}>
              <h4 className="adm-serif" style={{ fontSize: 20, color: "var(--a-gold-bright)" }}>
                <ShieldCheck size={18} style={{ color: "var(--a-gold)" }} /> 4. Privasi, Persetujuan &amp; Publikasi
              </h4>
            </div>

            <div className="adm-loc-toggles">
              <label className={`adm-loc-toggle-card ${form.member_consented ? "checked" : ""}`}>
                <input
                  type="checkbox"
                  checked={form.member_consented}
                  onChange={(e) => setField("member_consented", e.target.checked)}
                />
                <div>
                  <b>Izin Anggota</b>
                  <small>Anggota menyetujui data lokasinya ditampilkan di peta publik.</small>
                </div>
              </label>

              <label className={`adm-loc-toggle-card ${form.is_approved ? "checked" : ""}`}>
                <input
                  type="checkbox"
                  checked={form.is_approved}
                  onChange={(e) => setField("is_approved", e.target.checked)}
                />
                <div>
                  <b>Persetujuan Admin</b>
                  <small>Data telah diverifikasi dan disetujui oleh admin.</small>
                </div>
              </label>

              <label className={`adm-loc-toggle-card ${form.is_published ? "checked" : ""}`}>
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setField("is_published", e.target.checked)}
                />
                <div>
                  <b>Publikasikan Aktif</b>
                  <small>Tampilkan pin di section “Di Mana Mereka Sekarang?”.</small>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="adm-modal-foot">
          <button type="button" className="adm-btn" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
            <Save size={15} />
            {saving ? "Menyimpan..." : isNew ? "Simpan Lokasi Alumni" : "Perbarui Lokasi"}
          </button>
        </div>
      </form>
    </div>
  );
}
