import { useState, useEffect } from "react";
import {
  X,
  User,
  Camera,
  BarChart3,
  Award,
  Plus,
  Trash2,
  Upload,
  Shuffle,
  Save,
  Sparkles,
  Eye,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { supabase } from "../supabase";
import { STAT_KEYS, STATUS_OPTIONS } from "../profileData";
import LOGO from "../assets/logo.webp";
import PHOTO from "../assets/photo.webp";

const ROLE_PRESETS = [
  "Ketua Angkatan",
  "Wakil Ketua",
  "Sekretaris",
  "Bendahara",
  "Humas",
  "Kreatif",
  "Dokumentasi",
  "Acara",
  "Anggota VISTARA",
];

const DEFAULT_STATS = {
  kewarasan: 50,
  kelas_pagi: 50,
  ngetik_otw: 50,
  beban_kelompok: 50,
  nyontek: 50,
  makan_gratis: 50,
};

function RadarPreview({ stats }) {
  const C = 130;
  const R0 = 88;
  const K = STAT_KEYS;
  const N = K.length;
  const pt = (j, v) => {
    const a = -Math.PI / 2 + (j * 2 * Math.PI) / N;
    return [C + (Math.cos(a) * R0 * v) / 100, C + (Math.sin(a) * R0 * v) / 100];
  };
  const poly = K.map(([k], j) => pt(j, stats?.[k] ?? 0).join(",")).join(" ");

  return (
    <svg viewBox="-20 -10 300 280" style={{ width: "100%", maxWidth: 320, margin: "0 auto", display: "block" }}>
      {[25, 50, 75, 100].map((l) => (
        <polygon
          key={l}
          points={K.map((_, j) => pt(j, l).join(",")).join(" ")}
          fill="none"
          stroke="rgba(219,181,129,0.22)"
          strokeWidth="1"
        />
      ))}
      {K.map((_, j) => {
        const [x2, y2] = pt(j, 100);
        return (
          <line
            key={j}
            x1={C}
            y1={C}
            x2={x2}
            y2={y2}
            stroke="rgba(219,181,129,0.2)"
            strokeWidth="1"
          />
        );
      })}
      <polygon
        points={poly}
        fill="rgba(219,181,129,0.28)"
        stroke="#dbb581"
        strokeWidth="2"
      />
      {K.map(([k, , s], j) => {
        const [dx, dy] = pt(j, stats?.[k] ?? 0);
        const [lx, ly] = pt(j, 122);
        return (
          <g key={k}>
            <circle cx={dx} cy={dy} r="4.2" fill="#f6e3bf" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#d9ccb9"
              fontSize="11"
              fontFamily="Outfit, sans-serif"
            >
              {s} ({stats?.[k] ?? 0})
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ListEditor({ label, hint, items, onChange, placeholder }) {
  const [draft, setDraft] = useState("");

  const addItem = () => {
    const val = draft.trim();
    if (!val) return;
    onChange([...items, val]);
    setDraft("");
  };

  const updateAt = (idx, val) => {
    const next = [...items];
    next[idx] = val;
    onChange(next);
  };

  const removeAt = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const moveAt = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  return (
    <div className="adm-card" style={{ marginBottom: 16 }}>
      <div className="adm-card-head" style={{ marginBottom: 10 }}>
        <h4 className="adm-serif" style={{ fontSize: 20, color: "var(--a-gold-bright)" }}>
          {label} <span className="adm-badge" style={{ marginLeft: 6 }}>{items.length}</span>
        </h4>
        <span style={{ fontSize: 12, color: "var(--a-muted)" }}>{hint}</span>
      </div>

      {items.map((item, idx) => (
        <div key={idx} className="adm-list-item">
          <span className="adm-badge" style={{ minWidth: 28, textAlign: "center" }}>
            {idx + 1}
          </span>
          <input
            className="adm-input"
            value={item}
            onChange={(e) => updateAt(idx, e.target.value)}
          />
          <button
            type="button"
            className="adm-btn adm-btn-icon"
            onClick={() => moveAt(idx, -1)}
            disabled={idx === 0}
            title="Naikkan"
          >
            <ArrowUp size={14} />
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-icon"
            onClick={() => moveAt(idx, 1)}
            disabled={idx === items.length - 1}
            title="Turunkan"
          >
            <ArrowDown size={14} />
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-danger adm-btn-icon"
            onClick={() => removeAt(idx)}
            title="Hapus"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input
          className="adm-input"
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
        />
        <button type="button" className="adm-btn adm-btn-maroon" onClick={addItem}>
          <Plus size={15} /> Tambah
        </button>
      </div>
    </div>
  );
}

export default function MemberModal({ member, nextSort, onClose, onSaved, notify }) {
  const isNew = !member?.id;
  const [tab, setTab] = useState("identity");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({ pencitraan: false, asli: false });
  const [previewReal, setPreviewReal] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    nickname: "",
    role: "Anggota VISTARA",
    sort: nextSort || 1,
    slug: "",
    ttl_fake: "",
    status_hubungan: STATUS_OPTIONS[0],
    quote: "",
    roasted_by: "",
    photo_pencitraan: "",
    photo_asli: "",
    stats: { ...DEFAULT_STATS },
    skills: [],
    awards: [],
    sins: [],
  });

  useEffect(() => {
    if (member) {
      setForm({
        full_name: member.full_name || member.name || "",
        nickname: member.nickname || "",
        role: member.role || "Anggota VISTARA",
        sort: member.sort ?? member.id ?? nextSort ?? 1,
        slug: member.slug || "",
        ttl_fake: member.ttl_fake || "",
        status_hubungan: member.status_hubungan || STATUS_OPTIONS[0],
        quote: member.quote || "",
        roasted_by: member.roasted_by || "",
        photo_pencitraan: member.photo_pencitraan || "",
        photo_asli: member.photo_asli || "",
        stats: { ...DEFAULT_STATS, ...(member.stats || {}) },
        skills: Array.isArray(member.skills) ? member.skills : [],
        awards: Array.isArray(member.awards) ? member.awards : [],
        sins: Array.isArray(member.sins) ? member.sins : [],
      });
    }
  }, [member, nextSort]);

  const setField = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const setStat = (k, v) =>
    setForm((prev) => ({
      ...prev,
      stats: { ...prev.stats, [k]: Math.max(0, Math.min(100, Number(v) || 0)) },
    }));

  const applyPresetStats = (mode) => {
    const next = {};
    STAT_KEYS.forEach(([k]) => {
      if (mode === "random") next[k] = Math.floor(Math.random() * 86) + 12;
      else if (mode === "sultan") next[k] = k === "beban_kelompok" ? 15 : 88;
      else if (mode === "beban") next[k] = k === "beban_kelompok" || k === "nyontek" ? 96 : 25;
      else next[k] = 65;
    });
    setField("stats", next);
  };

  const autoSlug = () => {
    const base = (form.full_name || form.nickname || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    setField("slug", base);
  };

  const handleUploadPhoto = async (fieldKey, bucketSlot, file) => {
    if (!file || !supabase) return;
    setUploading((p) => ({ ...p, [bucketSlot]: true }));
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const safeName = (form.full_name || "member")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const path = `${safeName || "vistara"}-${bucketSlot}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("photos").upload(path, file, {
        cacheControl: "3600",
        upsert: true,
      });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from("photos").getPublicUrl(path);
      setField(fieldKey, pub.publicUrl);
      notify("Foto berhasil diupload ke Supabase Storage!", "success");
    } catch (err) {
      notify("Upload foto gagal: " + (err.message || err), "error");
    } finally {
      setUploading((p) => ({ ...p, [bucketSlot]: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim()) {
      notify("Nama lengkap wajib diisi!", "error");
      setTab("identity");
      return;
    }
    if (!supabase) {
      notify("Supabase belum tersambung.", "error");
      return;
    }

    setSaving(true);
    const payload = {
      full_name: form.full_name.trim(),
      nickname: form.nickname.trim() || null,
      role: form.role.trim() || "Anggota VISTARA",
      sort: Number(form.sort) || 1,
      slug: form.slug.trim() || null,
      ttl_fake: form.ttl_fake.trim() || null,
      status_hubungan: form.status_hubungan.trim() || null,
      quote: form.quote.trim() || "",
      roasted_by: form.roasted_by.trim() || null,
      photo_pencitraan: form.photo_pencitraan.trim() || null,
      photo_asli: form.photo_asli.trim() || null,
      stats: form.stats,
      skills: form.skills.map((s) => s.trim()).filter(Boolean),
      awards: form.awards.map((s) => s.trim()).filter(Boolean),
      sins: form.sins.map((s) => s.trim()).filter(Boolean),
    };

    try {
      let res;
      if (isNew) {
        res = await supabase.from("members").insert(payload).select().single();
      } else {
        res = await supabase
          .from("members")
          .update(payload)
          .eq("id", member.id)
          .select()
          .single();
      }
      if (res.error) throw res.error;
      notify(
        isNew
          ? `Anggota "${payload.full_name}" berhasil ditambahkan!`
          : `Profil "${payload.full_name}" berhasil diperbarui!`,
        "success"
      );
      onSaved(res.data);
    } catch (err) {
      const msg = err.message || String(err);
      const rlsHint =
        msg.toLowerCase().includes("row-level security") || err.code === "42501"
          ? " (Cek RLS Policy atau login di Supabase Auth — lihat tab Pengaturan)"
          : "";
      notify("Gagal menyimpan: " + msg + rlsHint, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-modal-backdrop" onClick={onClose}>
      <form className="adm-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="adm-modal-head">
          <div>
            <h3>{isNew ? "Tambah Anggota Baru" : `Edit Profil: ${member.full_name || member.name}`}</h3>
            <p style={{ fontSize: 12, color: "var(--a-muted)" }}>
              {isNew
                ? "Buat profil anggota baru langsung ke tabel members Supabase"
                : `ID #${member.id} · Urutan #${form.sort}`}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {!isNew && (
              <a
                className="adm-btn adm-btn-sm"
                href={`#/anggota/${member.id}`}
                target="_blank"
                rel="noreferrer"
              >
                <Eye size={14} /> Lihat Profil
              </a>
            )}
            <button type="button" className="adm-btn adm-btn-icon" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="adm-modal-tabs">
          <button
            type="button"
            className={`adm-tab-btn ${tab === "identity" ? "active" : ""}`}
            onClick={() => setTab("identity")}
          >
            <User size={15} /> Identitas & KTP
          </button>
          <button
            type="button"
            className={`adm-tab-btn ${tab === "photos" ? "active" : ""}`}
            onClick={() => setTab("photos")}
          >
            <Camera size={15} /> Foto Pencitraan & Asli
          </button>
          <button
            type="button"
            className={`adm-tab-btn ${tab === "stats" ? "active" : ""}`}
            onClick={() => setTab("stats")}
          >
            <BarChart3 size={15} /> Statistik Radar
          </button>
          <button
            type="button"
            className={`adm-tab-btn ${tab === "details" ? "active" : ""}`}
            onClick={() => setTab("details")}
          >
            <Award size={15} /> Skills, Awards & Aib
          </button>
        </div>

        <div className="adm-modal-body">
          {tab === "identity" && (
            <div className="adm-grid-2" style={{ alignItems: "start" }}>
              <div>
                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label>Nama Lengkap *</label>
                    <input
                      className="adm-input"
                      placeholder="Contoh: M. Delfa Tamerawan"
                      value={form.full_name}
                      onChange={(e) => setField("full_name", e.target.value)}
                      required
                    />
                  </div>
                  <div className="adm-field">
                    <label>Nama Panggung / Julukan</label>
                    <input
                      className="adm-input"
                      placeholder="Contoh: Sultan Kantin"
                      value={form.nickname}
                      onChange={(e) => setField("nickname", e.target.value)}
                    />
                  </div>
                </div>

                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label>Jabatan / Role</label>
                    <input
                      className="adm-input"
                      list="vistara-roles"
                      value={form.role}
                      onChange={(e) => setField("role", e.target.value)}
                    />
                    <datalist id="vistara-roles">
                      {ROLE_PRESETS.map((r) => (
                        <option key={r} value={r} />
                      ))}
                    </datalist>
                  </div>
                  <div className="adm-field">
                    <label>
                      Urutan Tampil (Sort)
                      <span style={{ fontWeight: 400, color: "var(--a-muted)" }}>Angka kecil = awal</span>
                    </label>
                    <input
                      className="adm-input"
                      type="number"
                      min={1}
                      value={form.sort}
                      onChange={(e) => setField("sort", e.target.value)}
                    />
                  </div>
                </div>

                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label>TTL (Versi Lucu / Fake)</label>
                    <input
                      className="adm-input"
                      placeholder="Bikini Bottom, 30 Februari 2005"
                      value={form.ttl_fake}
                      onChange={(e) => setField("ttl_fake", e.target.value)}
                    />
                  </div>
                  <div className="adm-field">
                    <label>
                      Slug URL (Opsional)
                      <button
                        type="button"
                        onClick={autoSlug}
                        style={{
                          background: "none",
                          border: 0,
                          color: "var(--a-gold)",
                          cursor: "pointer",
                          fontSize: 11,
                        }}
                      >
                        Auto-generate
                      </button>
                    </label>
                    <input
                      className="adm-input"
                      placeholder="ahmad-fairuz"
                      value={form.slug}
                      onChange={(e) => setField("slug", e.target.value)}
                    />
                  </div>
                </div>

                <div className="adm-field">
                  <label>Status Hubungan</label>
                  <input
                    className="adm-input"
                    list="vistara-status"
                    value={form.status_hubungan}
                    onChange={(e) => setField("status_hubungan", e.target.value)}
                  />
                  <datalist id="vistara-status">
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st} />
                    ))}
                  </datalist>
                </div>

                <div className="adm-field">
                  <label>Kutipan / Kesan & Pesan</label>
                  <textarea
                    className="adm-textarea"
                    placeholder="Untuk teman-teman, VISTARA is family."
                    value={form.quote}
                    onChange={(e) => setField("quote", e.target.value)}
                  />
                </div>

                <div className="adm-field">
                  <label>Roasted By (Siapa yang ngisi data aib)</label>
                  <input
                    className="adm-input"
                    placeholder="Contoh: Tim Kreatif / Teman Sebangku"
                    value={form.roasted_by}
                    onChange={(e) => setField("roasted_by", e.target.value)}
                  />
                </div>
              </div>

              {/* Live KTP Preview */}
              <div className="adm-card" style={{ background: "linear-gradient(135deg, rgba(53,62,84,0.8), rgba(44,39,38,0.92), rgba(109,45,56,0.7))", borderColor: "var(--a-border-strong)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 14, marginBottom: 12, borderBottom: "1px dashed rgba(219,181,129,0.4)" }}>
                  <img src={LOGO} alt="" style={{ height: 40 }} />
                  <div>
                    <div style={{ fontSize: 10, letterSpacing: "0.26em", color: "var(--a-gold)" }}>REPUBLIK VISTARA</div>
                    <div className="adm-serif" style={{ fontSize: 22, fontWeight: 700 }}>PREVIEW KARTU ANGGOTA</div>
                  </div>
                </div>
                {[
                  ["NIK", "3275" + String(member?.id || 99).padStart(4, "0") + "05200001"],
                  ["Nama", form.full_name || "-"],
                  ["Panggung", form.nickname || "-"],
                  ["TTL", form.ttl_fake || "-"],
                  ["Status", form.status_hubungan || "-"],
                  ["Jabatan", form.role || "-"],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "92px 1fr",
                      gap: 8,
                      padding: "8px 0",
                      fontSize: 13,
                      borderBottom: "1px solid rgba(219,181,129,0.12)",
                    }}
                  >
                    <span style={{ color: "var(--a-gold)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em" }}>{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
                <div style={{ marginTop: 14, textAlign: "center", fontSize: 11, letterSpacing: "0.2em", color: "var(--a-gold)" }}>
                  BERLAKU SEUMUR HIDUP · MAZI GIA PANTA
                </div>
              </div>
            </div>
          )}

          {tab === "photos" && (
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
                <p style={{ fontSize: 13, color: "var(--a-muted)" }}>
                  Upload foto langsung ke bucket <code>photos</code> di Supabase Storage atau tempel URL gambar.
                </p>
                <button
                  type="button"
                  className="adm-btn adm-btn-sm adm-btn-maroon"
                  onClick={() => setPreviewReal(!previewReal)}
                >
                  <Sparkles size={14} /> Simulasi Mode: {previewReal ? "WUJUD ASLI" : "PENCITRAAN"}
                </button>
              </div>

              <div className="adm-photo-grid">
                {/* Foto Pencitraan */}
                <div className="adm-photo-box">
                  <h4 className="adm-serif" style={{ fontSize: 20, color: "var(--a-gold-bright)", marginBottom: 10 }}>
                    Foto Pencitraan (Utama)
                  </h4>
                  <div className="adm-photo-preview">
                    <img src={form.photo_pencitraan || PHOTO} alt="Pencitraan" />
                  </div>
                  <div className="adm-field">
                    <label>URL Foto Pencitraan</label>
                    <input
                      className="adm-input"
                      placeholder="https://..."
                      value={form.photo_pencitraan}
                      onChange={(e) => setField("photo_pencitraan", e.target.value)}
                    />
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <label className="adm-btn adm-btn-primary" style={{ flex: 1, cursor: "pointer" }}>
                      <Upload size={15} />
                      {uploading.pencitraan ? "Mengupload..." : "Upload ke Supabase"}
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        disabled={uploading.pencitraan}
                        onChange={(e) => handleUploadPhoto("photo_pencitraan", "pencitraan", e.target.files?.[0])}
                      />
                    </label>
                    {form.photo_pencitraan && (
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger"
                        onClick={() => setField("photo_pencitraan", "")}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Foto Asli */}
                <div className="adm-photo-box">
                  <h4 className="adm-serif" style={{ fontSize: 20, color: "var(--a-gold-bright)", marginBottom: 10 }}>
                    Foto Wujud Asli (Aib / Candid)
                  </h4>
                  <div className="adm-photo-preview">
                    <img
                      src={form.photo_asli || form.photo_pencitraan || PHOTO}
                      alt="Wujud Asli"
                      style={
                        !form.photo_asli
                          ? { filter: "grayscale(1) contrast(1.6) sepia(0.45)", opacity: 0.7 }
                          : undefined
                      }
                    />
                  </div>
                  <div className="adm-field">
                    <label>URL Foto Wujud Asli (Opsional)</label>
                    <input
                      className="adm-input"
                      placeholder="Kosongkan jika pakai efek glitch otomatis"
                      value={form.photo_asli}
                      onChange={(e) => setField("photo_asli", e.target.value)}
                    />
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <label className="adm-btn adm-btn-maroon" style={{ flex: 1, cursor: "pointer" }}>
                      <Upload size={15} />
                      {uploading.asli ? "Mengupload..." : "Upload Foto Asli"}
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        disabled={uploading.asli}
                        onChange={(e) => handleUploadPhoto("photo_asli", "asli", e.target.files?.[0])}
                      />
                    </label>
                    {form.photo_asli && (
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger"
                        onClick={() => setField("photo_asli", "")}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "stats" && (
            <div className="adm-grid-2" style={{ alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
                  <button type="button" className="adm-btn adm-btn-sm" onClick={() => applyPresetStats("random")}>
                    <Shuffle size={14} /> Acak
                  </button>
                  <button type="button" className="adm-btn adm-btn-sm" onClick={() => applyPresetStats("sultan")}>
                    Mode Sultan
                  </button>
                  <button type="button" className="adm-btn adm-btn-sm" onClick={() => applyPresetStats("beban")}>
                    Mode Beban
                  </button>
                  <button type="button" className="adm-btn adm-btn-sm" onClick={() => applyPresetStats("balance")}>
                    Seimbang
                  </button>
                </div>

                {STAT_KEYS.map(([key, fullLabel]) => {
                  const val = form.stats?.[key] ?? 0;
                  return (
                    <div key={key} style={{ marginBottom: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                        <span>{fullLabel}</span>
                        <strong style={{ color: "var(--a-gold)" }}>{val}%</strong>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={val}
                        className="adm-range"
                        onChange={(e) => setStat(key, e.target.value)}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="adm-card" style={{ textAlign: "center" }}>
                <h4 className="adm-serif" style={{ fontSize: 22, color: "var(--a-gold-bright)", marginBottom: 8 }}>
                  Live Radar Chart
                </h4>
                <RadarPreview stats={form.stats} />
              </div>
            </div>
          )}

          {tab === "details" && (
            <div>
              <ListEditor
                label="Keahlian Khusus (Skills)"
                hint="Ditampilkan sebagai badge chips di profil"
                items={form.skills}
                onChange={(v) => setField("skills", v)}
                placeholder="Contoh: Fast respon kalau ada makanan gratis..."
              />
              <ListEditor
                label="Penghargaan Angkatan (Awards)"
                hint="Penghargaan kocak / prestasi anggota"
                items={form.awards}
                onChange={(v) => setField("awards", v)}
                placeholder="Contoh: Duta Titip Absen..."
              />
              <ListEditor
                label="Catatan Kriminal / Aib (Sins)"
                hint="Ditampilkan di bagian TERBUKTI"
                items={form.sins}
                onChange={(v) => setField("sins", v)}
                placeholder="Contoh: Pernah ketiduran di kelas guru killer..."
              />
            </div>
          )}
        </div>

        <div className="adm-modal-foot">
          <span style={{ fontSize: 12, color: "var(--a-muted)" }}>
            Perubahan akan langsung live di website VISTARA
          </span>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="adm-btn" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
              <Save size={15} />
              {saving ? "Menyimpan..." : isNew ? "Buat Profil" : "Simpan Perubahan"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
