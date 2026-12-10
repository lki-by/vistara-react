import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  Edit3,
  Trash2,
  Eye,
  Download,
  ArrowUp,
  ArrowDown,
  Copy,
} from "lucide-react";
import PHOTO from "../assets/photo.webp";

export default function MembersTab({
  members,
  onAdd,
  onEdit,
  onDuplicate,
  onDelete,
  onSwapSort,
  onExportJson,
}) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [photoFilter, setPhotoFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("sort");
  const [viewMode, setViewMode] = useState("grid");

  const roles = useMemo(() => {
    const s = new Set(members.map((m) => m.role || "Anggota VISTARA"));
    return ["ALL", ...Array.from(s)];
  }, [members]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => {
        if (roleFilter !== "ALL" && (m.role || "Anggota VISTARA") !== roleFilter) return false;
        if (photoFilter === "NO_ASLI" && m.photo_asli) return false;
        if (photoFilter === "COMPLETE" && (!m.photo_asli || !m.photo_pencitraan)) return false;
        if (!q) return true;
        return [m.full_name, m.name, m.nickname, m.role, m.quote, m.roasted_by]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(q));
      })
      .sort((a, b) => {
        if (sortBy === "name") return (a.full_name || a.name).localeCompare(b.full_name || b.name);
        if (sortBy === "kewarasan") return (b.stats?.kewarasan ?? 0) - (a.stats?.kewarasan ?? 0);
        if (sortBy === "beban") return (b.stats?.beban_kelompok ?? 0) - (a.stats?.beban_kelompok ?? 0);
        return (a.sort ?? a.id) - (b.sort ?? b.id);
      });
  }, [members, query, roleFilter, photoFilter, sortBy]);

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <div className="adm-search">
            <Search size={15} />
            <input
              className="adm-input"
              placeholder="Cari nama, julukan, jabatan, quote..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="adm-select"
            style={{ width: "auto" }}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r === "ALL" ? "Semua Jabatan" : r}
              </option>
            ))}
          </select>

          <select
            className="adm-select"
            style={{ width: "auto" }}
            value={photoFilter}
            onChange={(e) => setPhotoFilter(e.target.value)}
          >
            <option value="ALL">Semua Kelengkapan</option>
            <option value="NO_ASLI">Belum Ada Foto Asli</option>
            <option value="COMPLETE">Foto Lengkap</option>
          </select>

          <select
            className="adm-select"
            style={{ width: "auto" }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="sort">Urutan Tampil (#Sort)</option>
            <option value="name">Nama (A–Z)</option>
            <option value="kewarasan">Kewarasan Tertinggi</option>
            <option value="beban">Beban Kelompok Tertinggi</option>
          </select>
        </div>

        <div className="adm-toolbar-group">
          <div style={{ display: "flex", gap: 4, background: "rgba(0,0,0,0.3)", padding: 4, borderRadius: 10, border: "1px solid var(--a-border)" }}>
            <button
              type="button"
              className={`adm-btn adm-btn-sm ${viewMode === "grid" ? "adm-btn-primary" : ""}`}
              style={{ border: 0 }}
              onClick={() => setViewMode("grid")}
              title="Tampilan Kartu"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              className={`adm-btn adm-btn-sm ${viewMode === "table" ? "adm-btn-primary" : ""}`}
              style={{ border: 0 }}
              onClick={() => setViewMode("table")}
              title="Tampilan Tabel"
            >
              <List size={14} />
            </button>
          </div>

          <button type="button" className="adm-btn" onClick={onExportJson}>
            <Download size={15} /> Export JSON
          </button>

          <button type="button" className="adm-btn adm-btn-primary" onClick={onAdd}>
            <Plus size={15} /> Tambah Anggota
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 12, fontSize: 12, color: "var(--a-muted)" }}>
        Menampilkan <strong style={{ color: "var(--a-gold)" }}>{filtered.length}</strong> dari{" "}
        {members.length} anggota
      </div>

      {filtered.length === 0 ? (
        <div className="adm-card" style={{ textAlign: "center", padding: 40, color: "var(--a-muted)" }}>
          Tidak ada anggota yang cocok dengan filter pencarian.
        </div>
      ) : viewMode === "grid" ? (
        <div className="adm-member-grid">
          {filtered.map((m, idx) => (
            <div key={m.id} className="adm-member-card">
              <div className="adm-mc-top">
                <span className="adm-mc-sort">#{String(m.sort ?? m.id).padStart(2, "0")}</span>
                <div className="adm-mc-avatar">
                  <img src={m.photo_pencitraan || PHOTO} alt={m.full_name || m.name} />
                </div>
                <div className="adm-mc-info">
                  <h4>{m.full_name || m.name}</h4>
                  <div className="adm-mc-nick">{m.nickname || "Belum ada julukan"}</div>
                  <span className="adm-mc-role">{m.role || "Anggota VISTARA"}</span>
                </div>
              </div>

              <div className="adm-mc-body">
                <div className="adm-mc-quote">“{m.quote || "Belum ada kutipan."}”</div>
                <div className="adm-mc-pills">
                  <span className={`adm-mini-pill ${m.photo_asli ? "has" : "miss"}`}>
                    {m.photo_asli ? "Foto Asli ✓" : "Foto Asli Kosong"}
                  </span>
                  <span className="adm-mini-pill">{(m.skills || []).length} Skills</span>
                  <span className="adm-mini-pill">{(m.sins || []).length} Aib</span>
                  <span className="adm-mini-pill">Waras {m.stats?.kewarasan ?? 0}%</span>
                </div>
              </div>

              <div className="adm-mc-foot">
                <div style={{ display: "flex", gap: 4 }}>
                  {sortBy === "sort" && (
                    <>
                      <button
                        type="button"
                        className="adm-btn adm-btn-icon adm-btn-sm"
                        disabled={idx === 0}
                        onClick={() => onSwapSort(filtered[idx], filtered[idx - 1])}
                        title="Naikkan urutan"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-icon adm-btn-sm"
                        disabled={idx === filtered.length - 1}
                        onClick={() => onSwapSort(filtered[idx], filtered[idx + 1])}
                        title="Turunkan urutan"
                      >
                        <ArrowDown size={13} />
                      </button>
                    </>
                  )}
                  <a
                    className="adm-btn adm-btn-icon adm-btn-sm"
                    href={`#/anggota/${m.id}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Lihat profil publik"
                  >
                    <Eye size={13} />
                  </a>
                  <button
                    type="button"
                    className="adm-btn adm-btn-icon adm-btn-sm"
                    onClick={() => onDuplicate(m)}
                    title="Duplikat profil"
                  >
                    <Copy size={13} />
                  </button>
                </div>

                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="adm-btn adm-btn-sm adm-btn-maroon"
                    onClick={() => onEdit(m)}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn-sm adm-btn-danger"
                    onClick={() => onDelete(m)}
                    title="Hapus anggota"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Sort</th>
                <th>Anggota</th>
                <th>Jabatan</th>
                <th>Status Hubungan</th>
                <th>Foto Asli</th>
                <th>Waras / Beban</th>
                <th style={{ textAlign: "right" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className="adm-badge">#{m.sort ?? m.id}</span>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <img
                        src={m.photo_pencitraan || PHOTO}
                        alt=""
                        style={{ width: 34, height: 34, borderRadius: 8, objectFit: "cover" }}
                      />
                      <div>
                        <div style={{ fontWeight: 500 }}>{m.full_name || m.name}</div>
                        <small style={{ color: "var(--a-gold)" }}>{m.nickname || "-"}</small>
                      </div>
                    </div>
                  </td>
                  <td>{m.role}</td>
                  <td style={{ maxWidth: 220, color: "var(--a-muted)" }}>{m.status_hubungan || "-"}</td>
                  <td>
                    <span className={`adm-badge ${m.photo_asli ? "ok" : "warn"}`}>
                      {m.photo_asli ? "Ada" : "Kosong"}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: "var(--a-gold)" }}>{m.stats?.kewarasan ?? 0}%</span> /{" "}
                    <span style={{ color: "var(--a-red)" }}>{m.stats?.beban_kelompok ?? 0}%</span>
                  </td>
                  <td>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                      <a
                        className="adm-btn adm-btn-icon adm-btn-sm"
                        href={`#/anggota/${m.id}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Lihat profil"
                      >
                        <Eye size={13} />
                      </a>
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm adm-btn-maroon"
                        onClick={() => onEdit(m)}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm adm-btn-danger"
                        onClick={() => onDelete(m)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
