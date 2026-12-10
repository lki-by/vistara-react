import { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Image as ImageIcon,
  Settings,
  LogOut,
  ExternalLink,
  RefreshCw,
  Menu,
  X,
  Lock,
  Mail,
  CheckCircle2,
  AlertCircle,
  MapPin,
} from "lucide-react";
import { supabase } from "../supabase";
import LOGO from "../assets/logo.webp";
import OverviewTab from "./OverviewTab";
import MembersTab from "./MembersTab";
import TestimonialsTab from "./TestimonialsTab";
import MediaTab from "./MediaTab";
import LocationsTab from "./LocationsTab";
import LocationModal from "./LocationModal";
import SettingsTab from "./SettingsTab";
import MemberModal from "./MemberModal";
import "./admin.css";

const arr = (v) => {
  if (Array.isArray(v)) return v;
  if (typeof v === "string" && v.trim()) {
    try {
      const j = JSON.parse(v);
      if (Array.isArray(j)) return j;
    } catch (e) {}
    return v
      .replace(/^\{|\}$/g, "")
      .split(/",\s*"|\n/)
      .map((s) => s.replace(/^"|"$/g, "").trim())
      .filter(Boolean);
  }
  return [];
};

const obj = (v) => {
  if (v && typeof v === "object") return v;
  try {
    return JSON.parse(v) || {};
  } catch (e) {
    return {};
  }
};

const normalizeMember = (r, i) => ({
  ...r,
  id: r.id ?? i + 1,
  name: r.full_name || r.name || r.nama || "Tanpa Nama",
  full_name: r.full_name || r.name || r.nama || "",
  role: r.role || "Anggota VISTARA",
  quote: r.quote || "",
  skills: arr(r.skills),
  awards: arr(r.awards),
  sins: arr(r.sins),
  stats: obj(r.stats),
});

export default function AdminDashboard({ onMembersUpdated }) {
  const [session, setSession] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [members, setMembers] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [locations, setLocations] = useState([]);
  const [locationsTableMissing, setLocationsTableMissing] = useState(false);
  const [locationsPermissionDenied, setLocationsPermissionDenied] = useState(false);
  const [editingMember, setEditingMember] = useState(null); // null | {} (new) | member obj
  const [editingLocation, setEditingLocation] = useState(null); // null | {} (new) | location obj
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setAuthChecked(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_ev, nextSession) => {
      setSession(nextSession || null);
    });
    return () => listener?.subscription?.unsubscribe();
  }, []);

  const fetchAll = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const [mRes, tRes, lRes] = await Promise.all([
        supabase.from("members").select("*"),
        supabase.from("testimonials").select("*").order("created_at", { ascending: false }),
        supabase
          .from("member_locations")
          .select("*, member:members(id, full_name, nickname, role, photo_pencitraan, photo_asli)")
          .order("updated_at", { ascending: false }),
      ]);
      if (mRes.error) throw mRes.error;
      const sortedMembers = (mRes.data || [])
        .slice()
        .sort((a, b) => (a.sort ?? a.id) - (b.sort ?? b.id))
        .map(normalizeMember);
      setMembers(sortedMembers);

      if (tRes.error) {
        notify("Catatan tabel testimonials: " + tRes.error.message, "error");
      } else {
        setTestimonials(tRes.data || []);
      }

      if (lRes.error) {
        if (lRes.error.code === "PGRST205" || lRes.error.code === "42P01") {
          setLocationsTableMissing(true);
          setLocationsPermissionDenied(false);
          setLocations([]);
        } else if (
          lRes.error.code === "42501" ||
          (lRes.error.message || "").toLowerCase().includes("permission denied")
        ) {
          setLocationsTableMissing(false);
          setLocationsPermissionDenied(true);
          setLocations([]);
          notify("Izin tabel member_locations belum diberikan (jalankan GRANT di SQL Editor — lihat tab Persebaran Alumni).", "error");
        } else {
          setLocationsTableMissing(false);
          setLocationsPermissionDenied(false);
          notify("Catatan tabel member_locations: " + lRes.error.message, "error");
        }
      } else {
        setLocationsTableMissing(false);
        setLocationsPermissionDenied(false);
        setLocations(lRes.data || []);
      }
      if (onMembersUpdated) onMembersUpdated();
    } catch (err) {
      notify("Gagal memuat data Supabase: " + (err.message || err), "error");
    } finally {
      setLoading(false);
    }
  }, [notify, onMembersUpdated]);

  useEffect(() => {
    if (session) {
      fetchAll();
    }
  }, [session, fetchAll]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) return setAuthError("Supabase client belum siap.");
    setAuthLoading(true);
    setAuthError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      notify("Berhasil login ke VISTARA Admin!", "success");
    } catch (err) {
      setAuthError(err.message || "Autentikasi gagal.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (supabase && session) {
      await supabase.auth.signOut();
    }
    notify("Kamu telah keluar dari Admin Dashboard.", "info");
  };

  // Member Actions
  const handleDeleteMember = async (m) => {
    const name = m.full_name || m.name;
    if (!confirm(`Yakin ingin menghapus profil "${name}"? Aksi ini permanen.`)) return;
    try {
      const { error } = await supabase.from("members").delete().eq("id", m.id);
      if (error) throw error;
      notify(`Profil "${name}" dihapus.`, "success");
      await fetchAll();
    } catch (err) {
      notify("Gagal menghapus: " + (err.message || err), "error");
    }
  };

  const handleDuplicateMember = async (m) => {
    const maxSort = members.reduce((mx, x) => Math.max(mx, Number(x.sort) || 0), 0);
    const payload = {
      full_name: `${m.full_name || m.name} (Salinan)`,
      nickname: m.nickname || null,
      role: m.role || "Anggota VISTARA",
      sort: maxSort + 1,
      slug: m.slug ? `${m.slug}-copy-${Date.now().toString().slice(-4)}` : null,
      ttl_fake: m.ttl_fake || null,
      status_hubungan: m.status_hubungan || null,
      quote: m.quote || "",
      roasted_by: m.roasted_by || null,
      photo_pencitraan: m.photo_pencitraan || null,
      photo_asli: m.photo_asli || null,
      stats: m.stats || {},
      skills: m.skills || [],
      awards: m.awards || [],
      sins: m.sins || [],
    };
    try {
      const { error } = await supabase.from("members").insert(payload);
      if (error) throw error;
      notify(`Profil "${m.full_name || m.name}" berhasil diduplikat!`, "success");
      await fetchAll();
    } catch (err) {
      notify("Gagal duplikat: " + (err.message || err), "error");
    }
  };

  const handleSwapSort = async (a, b) => {
    if (!a || !b) return;
    const sortA = a.sort ?? a.id;
    const sortB = b.sort ?? b.id;
    const nextA = sortB === sortA ? sortA + 1 : sortB;
    const nextB = sortA;
    try {
      const [r1, r2] = await Promise.all([
        supabase.from("members").update({ sort: nextA }).eq("id", a.id),
        supabase.from("members").update({ sort: nextB }).eq("id", b.id),
      ]);
      if (r1.error) throw r1.error;
      if (r2.error) throw r2.error;
      notify("Urutan anggota diperbarui!", "success");
      await fetchAll();
    } catch (err) {
      notify("Gagal mengubah urutan: " + (err.message || err), "error");
    }
  };

  const handleQuickPhotoUpdate = async (memberId, slot, url) => {
    try {
      const { error } = await supabase.from("members").update({ [slot]: url }).eq("id", memberId);
      if (error) throw error;
      notify("Foto anggota berhasil diperbarui!", "success");
      await fetchAll();
    } catch (err) {
      notify("Gagal update foto: " + (err.message || err), "error");
    }
  };

  // Testimonial Actions
  const handleToggleApprove = async (id, nextApproved) => {
    try {
      const { error } = await supabase
        .from("testimonials")
        .update({ approved: nextApproved })
        .eq("id", id);
      if (error) throw error;
      notify(nextApproved ? "Testimoni disetujui & tayang!" : "Testimoni disembunyikan.", "success");
      setTestimonials((prev) =>
        prev.map((t) => (t.id === id ? { ...t, approved: nextApproved } : t))
      );
    } catch (err) {
      notify("Gagal update testimoni: " + (err.message || err), "error");
    }
  };

  const handleApproveAll = async () => {
    const pendingIds = testimonials.filter((t) => !t.approved).map((t) => t.id);
    if (!pendingIds.length) return;
    try {
      const { error } = await supabase
        .from("testimonials")
        .update({ approved: true })
        .in("id", pendingIds);
      if (error) throw error;
      notify(`${pendingIds.length} testimoni berhasil di-ACC!`, "success");
      setTestimonials((prev) => prev.map((t) => ({ ...t, approved: true })));
    } catch (err) {
      notify("Gagal ACC massal: " + (err.message || err), "error");
    }
  };

  const handleDeleteTesti = async (id) => {
    if (!confirm("Hapus testimoni ini?")) return;
    try {
      const { error } = await supabase.from("testimonials").delete().eq("id", id);
      if (error) throw error;
      notify("Testimoni dihapus.", "success");
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      notify("Gagal hapus testimoni: " + (err.message || err), "error");
    }
  };

  const handleUpdateTesti = async (id, fields) => {
    try {
      const { error } = await supabase.from("testimonials").update(fields).eq("id", id);
      if (error) throw error;
      notify("Testimoni diperbarui.", "success");
      setTestimonials((prev) => prev.map((t) => (t.id === id ? { ...t, ...fields } : t)));
    } catch (err) {
      notify("Gagal edit testimoni: " + (err.message || err), "error");
    }
  };

  const handleCreateTesti = async (payload) => {
    try {
      const { data, error } = await supabase.from("testimonials").insert(payload).select().single();
      if (error) throw error;
      notify("Testimoni baru ditambahkan!", "success");
      setTestimonials((prev) => [data, ...prev]);
    } catch (err) {
      notify("Gagal tambah testimoni: " + (err.message || err), "error");
    }
  };

  // Member Location Actions
  const handleDeleteLocation = async (loc) => {
    if (!confirm(`Hapus lokasi "${loc.memberName || "anggota"}" (${loc.city})?`)) return;
    try {
      const { error } = await supabase.from("member_locations").delete().eq("id", loc.id);
      if (error) throw error;
      notify("Data lokasi alumni dihapus.", "success");
      setLocations((prev) => prev.filter((x) => x.id !== loc.id));
    } catch (err) {
      notify("Gagal menghapus lokasi: " + (err.message || err), "error");
    }
  };

  const handleTogglePublishLocation = async (loc) => {
    const nextPublished = !loc.is_published;
    try {
      const { error } = await supabase
        .from("member_locations")
        .update({ is_published: nextPublished })
        .eq("id", loc.id);
      if (error) throw error;
      notify(
        nextPublished ? "Publikasi lokasi diaktifkan!" : "Publikasi lokasi dinonaktifkan.",
        "success",
      );
      setLocations((prev) =>
        prev.map((x) => (x.id === loc.id ? { ...x, is_published: nextPublished } : x)),
      );
    } catch (err) {
      notify("Gagal mengubah status publikasi: " + (err.message || err), "error");
    }
  };

  const handleApproveAndPublishLocation = async (loc) => {
    try {
      const { error } = await supabase
        .from("member_locations")
        .update({ is_approved: true, is_published: true })
        .eq("id", loc.id);
      if (error) throw error;
      notify("Lokasi disetujui & dipublikasikan ke peta!", "success");
      setLocations((prev) =>
        prev.map((x) =>
          x.id === loc.id ? { ...x, is_approved: true, is_published: true } : x,
        ),
      );
    } catch (err) {
      notify("Gagal menyetujui lokasi: " + (err.message || err), "error");
    }
  };

  // Backup Export / Import
  const handleExportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), members, testimonials, locations }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vistara-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Backup JSON berhasil diunduh!", "success");
  };

  const handleImportJson = async (file) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rows = Array.isArray(parsed) ? parsed : parsed.members;
      if (!Array.isArray(rows) || !rows.length) {
        throw new Error("Format JSON tidak valid (harus berisi array members).");
      }
      if (!confirm(`Import / update ${rows.length} data anggota ke Supabase?`)) return;
      const cleanRows = rows.map((r) => ({
        ...(r.id ? { id: r.id } : {}),
        sort: r.sort ?? r.id ?? 1,
        slug: r.slug || null,
        full_name: r.full_name || r.name || "Tanpa Nama",
        nickname: r.nickname || null,
        role: r.role || "Anggota VISTARA",
        ttl_fake: r.ttl_fake || null,
        status_hubungan: r.status_hubungan || null,
        skills: Array.isArray(r.skills) ? r.skills : [],
        awards: Array.isArray(r.awards) ? r.awards : [],
        sins: Array.isArray(r.sins) ? r.sins : [],
        quote: r.quote || "",
        stats: r.stats || {},
        photo_pencitraan: r.photo_pencitraan || null,
        photo_asli: r.photo_asli || null,
        roasted_by: r.roasted_by || null,
      }));
      const { error } = await supabase.from("members").upsert(cleanRows, { onConflict: "id" });
      if (error) throw error;
      notify(`${cleanRows.length} profil anggota berhasil di-import!`, "success");
      await fetchAll();
    } catch (err) {
      notify("Import gagal: " + (err.message || err), "error");
    }
  };

  const pendingCount = testimonials.filter((t) => !t.approved).length;
  const pendingLocationsCount = locations.filter((l) => !l.is_approved || !l.member_consented).length;
  const maxSort = members.reduce((mx, m) => Math.max(mx, Number(m.sort) || 0), 0);

  const TAB_META = {
    overview: ["Overview & Analitik", "Ringkasan statistik, leaderboard, dan antrean moderasi"],
    members: ["Profil Anggota", "Tambah, edit, atur urutan, foto, radar stats, dan aib anggota"],
    locations: ["Persebaran Alumni", "Kelola domisili kota, kampus, pekerjaan, dan publikasi peta alumni"],
    testimonials: ["Moderasi Testimoni", "Setujui, edit, sembunyikan, atau hapus pesan warga"],
    media: ["Galeri & Foto Storage", "Kelola bucket photos Supabase dan checklist foto anggota"],
    settings: ["Pengaturan & SQL", "Diagnostik koneksi, backup JSON, dan helper RLS Supabase"],
  };

  const [title, subtitle] = TAB_META[activeTab] || TAB_META.overview;

  if (!authChecked) {
    return (
      <div className="adm-root adm-auth-wrap">
        <div style={{ color: "var(--a-gold)", fontSize: 14 }}>Memeriksa sesi admin...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="adm-root">
        <div className="adm-auth-wrap">
          <div className="adm-auth-card">
            <div className="adm-auth-brand">
              <img src={LOGO} alt="VISTARA" />
              <h1>VISTARA ADMIN</h1>
              <p>Masuk dengan akun admin Supabase untuk mengelola profil</p>
            </div>

            <form onSubmit={handleAuthSubmit}>
              <div className="adm-field">
                <label>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Mail size={13} /> Email Admin
                  </span>
                </label>
                <input
                  type="email"
                  className="adm-input"
                  placeholder="admin@vistara.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="adm-field">
                <label>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Lock size={13} /> Password
                  </span>
                </label>
                <input
                  type="password"
                  className="adm-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {authError && (
                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "rgba(248, 113, 113, 0.12)",
                    border: "1px solid rgba(248, 113, 113, 0.35)",
                    color: "var(--a-red)",
                    fontSize: 12,
                    marginBottom: 14,
                  }}
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="adm-btn adm-btn-primary"
                style={{ width: "100%", padding: "12px 16px", marginBottom: 12 }}
                disabled={authLoading}
              >
                {authLoading ? "Memproses..." : "Masuk ke Dashboard"}
              </button>
            </form>

            <a
              href="#top"
              className="adm-btn"
              style={{ width: "100%", justifyContent: "center", borderColor: "transparent", color: "var(--a-muted)" }}
            >
              ← Kembali ke Website VISTARA
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-root">
      <div className="adm-shell">
        {/* Sidebar */}
        <aside className={`adm-sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="adm-brand">
            <img src={LOGO} alt="VISTARA" />
            <div>
              <strong>VISTARA</strong>
              <span>Admin Control</span>
            </div>
            <button
              type="button"
              className="adm-mobile-btn"
              style={{ marginLeft: "auto" }}
              onClick={() => setSidebarOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <div className="adm-nav" role="navigation" aria-label="Menu Admin">
            <button
              type="button"
              className={`adm-nav-item ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("overview");
                setSidebarOpen(false);
              }}
            >
              <span className="adm-nav-left">
                <LayoutDashboard size={17} /> Overview
              </span>
            </button>

            <button
              type="button"
              className={`adm-nav-item ${activeTab === "members" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("members");
                setSidebarOpen(false);
              }}
            >
              <span className="adm-nav-left">
                <Users size={17} /> Profil Anggota
              </span>
              <span className="adm-badge">{members.length}</span>
            </button>

            <button
              type="button"
              className={`adm-nav-item ${activeTab === "locations" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("locations");
                setSidebarOpen(false);
              }}
            >
              <span className="adm-nav-left">
                <MapPin size={17} /> Persebaran Alumni
              </span>
              {pendingLocationsCount > 0 ? (
                <span className="adm-badge warn">{pendingLocationsCount}</span>
              ) : (
                <span className="adm-badge">{locations.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`adm-nav-item ${activeTab === "testimonials" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("testimonials");
                setSidebarOpen(false);
              }}
            >
              <span className="adm-nav-left">
                <MessageSquare size={17} /> Testimoni
              </span>
              {pendingCount > 0 ? (
                <span className="adm-badge warn">{pendingCount}</span>
              ) : (
                <span className="adm-badge">{testimonials.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`adm-nav-item ${activeTab === "media" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("media");
                setSidebarOpen(false);
              }}
            >
              <span className="adm-nav-left">
                <ImageIcon size={17} /> Galeri & Foto
              </span>
            </button>

            <button
              type="button"
              className={`adm-nav-item ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("settings");
                setSidebarOpen(false);
              }}
            >
              <span className="adm-nav-left">
                <Settings size={17} /> Pengaturan & SQL
              </span>
            </button>
          </div>

          <div className="adm-sidebar-foot">
            <div className="adm-user-pill">
              <div className="adm-user-avatar">
                {(session?.user?.email?.[0] || "A").toUpperCase()}
              </div>
              <div className="adm-user-meta">
                <b>{session?.user?.email || "Admin"}</b>
                <small>Supabase Auth</small>
              </div>
            </div>

            <a href="#top" className="adm-btn" style={{ width: "100%" }}>
              <ExternalLink size={15} /> Lihat Website
            </a>

            <button
              type="button"
              className="adm-btn adm-btn-danger"
              style={{ width: "100%" }}
              onClick={handleLogout}
            >
              <LogOut size={15} /> Keluar
            </button>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="adm-main">
          <header className="adm-topbar">
            <div className="adm-topbar-left">
              <button
                type="button"
                className="adm-mobile-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Menu"
              >
                <Menu size={18} />
              </button>
              <div className="adm-topbar-title">
                <h2>{title}</h2>
                <p>{subtitle}</p>
              </div>
            </div>

            <div className="adm-topbar-actions">
              <div className="adm-status-pill">
                <span className={`adm-dot ${supabase ? "" : "warn"}`} />
                {supabase ? "Supabase Live" : "Offline"}
              </div>
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={fetchAll}
                disabled={loading}
              >
                <RefreshCw size={14} className={loading ? "spin" : ""} />
                {loading ? "Syncing..." : "Refresh"}
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-sm adm-btn-primary"
                onClick={() => setEditingMember({})}
              >
                + Anggota Baru
              </button>
            </div>
          </header>

          <div className="adm-content">
            {activeTab === "overview" && (
              <OverviewTab
                members={members}
                testimonials={testimonials}
                onEditMember={(m) => setEditingMember(m)}
                onApproveTesti={handleToggleApprove}
                onDeleteTesti={handleDeleteTesti}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === "members" && (
              <MembersTab
                members={members}
                onAdd={() => setEditingMember({})}
                onEdit={(m) => setEditingMember(m)}
                onDuplicate={handleDuplicateMember}
                onDelete={handleDeleteMember}
                onSwapSort={handleSwapSort}
                onExportJson={handleExportJson}
              />
            )}

            {activeTab === "locations" && (
              <LocationsTab
                members={members}
                locations={locations}
                tableMissing={locationsTableMissing}
                permissionDenied={locationsPermissionDenied}
                onAdd={() => setEditingLocation({})}
                onEdit={(loc) => setEditingLocation(loc)}
                onDelete={handleDeleteLocation}
                onTogglePublish={handleTogglePublishLocation}
                onApproveAndPublish={handleApproveAndPublishLocation}
                onRefresh={fetchAll}
                notify={notify}
              />
            )}

            {activeTab === "testimonials" && (
              <TestimonialsTab
                members={members}
                testimonials={testimonials}
                onToggleApprove={handleToggleApprove}
                onApproveAll={handleApproveAll}
                onDelete={handleDeleteTesti}
                onUpdate={handleUpdateTesti}
                onCreate={handleCreateTesti}
              />
            )}

            {activeTab === "media" && (
              <MediaTab
                members={members}
                onQuickPhotoUpdate={handleQuickPhotoUpdate}
                notify={notify}
              />
            )}

            {activeTab === "settings" && (
              <SettingsTab
                session={session}
                membersCount={members.length}
                testimonialsCount={testimonials.length}
                locationsCount={locations.length}
                locationsTableMissing={locationsTableMissing}
                onRefreshAll={fetchAll}
                onExportJson={handleExportJson}
                onImportJson={handleImportJson}
                notify={notify}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modal Tambah / Edit Member */}
      {editingMember && (
        <MemberModal
          member={editingMember}
          nextSort={maxSort + 1}
          onClose={() => setEditingMember(null)}
          onSaved={async () => {
            setEditingMember(null);
            await fetchAll();
          }}
          notify={notify}
        />
      )}

      {/* Modal Tambah / Edit Lokasi Alumni */}
      {editingLocation && (
        <LocationModal
          locationItem={editingLocation}
          members={members}
          existingLocations={locations}
          onClose={() => setEditingLocation(null)}
          onSaved={async () => {
            setEditingLocation(null);
            await fetchAll();
          }}
          notify={notify}
        />
      )}

      {/* Toasts */}
      <div className="adm-toast-wrap">
        {toasts.map((t) => (
          <div key={t.id} className={`adm-toast ${t.type}`}>
            {t.type === "error" ? (
              <AlertCircle size={17} style={{ color: "var(--a-red)", flex: "none", marginTop: 1 }} />
            ) : (
              <CheckCircle2 size={17} style={{ color: "var(--a-green)", flex: "none", marginTop: 1 }} />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
