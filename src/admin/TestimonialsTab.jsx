import { useMemo, useState } from "react";
import {
  Search,
  CheckCircle2,
  EyeOff,
  Trash2,
  Plus,
  Edit3,
  Save,
  X,
  CheckCheck,
} from "lucide-react";

export default function TestimonialsTab({
  members,
  testimonials,
  onToggleApprove,
  onApproveAll,
  onDelete,
  onUpdate,
  onCreate,
}) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [memberFilter, setMemberFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ author: "", message: "" });
  const [showAdd, setShowAdd] = useState(false);
  const [newForm, setNewForm] = useState({
    member_id: members[0]?.id || "",
    author: "",
    message: "",
    approved: true,
  });

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m.full_name || m.name;
    });
    return map;
  }, [members]);

  const counts = useMemo(() => {
    const pending = testimonials.filter((t) => !t.approved).length;
    const approved = testimonials.filter((t) => t.approved).length;
    return { all: testimonials.length, pending, approved };
  }, [testimonials]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return testimonials.filter((t) => {
      if (statusFilter === "PENDING" && t.approved) return false;
      if (statusFilter === "APPROVED" && !t.approved) return false;
      if (memberFilter !== "ALL" && String(t.member_id) !== String(memberFilter)) return false;
      if (!q) return true;
      const mName = (memberMap[t.member_id] || "").toLowerCase();
      return (
        (t.author || "").toLowerCase().includes(q) ||
        (t.message || "").toLowerCase().includes(q) ||
        mName.includes(q)
      );
    });
  }, [testimonials, statusFilter, memberFilter, query, memberMap]);

  const startEdit = (t) => {
    setEditingId(t.id);
    setEditForm({ author: t.author || "", message: t.message || "" });
  };

  const saveEdit = async (id) => {
    await onUpdate(id, editForm);
    setEditingId(null);
  };

  const submitNew = async (e) => {
    e.preventDefault();
    if (!newForm.member_id || !newForm.message.trim()) return;
    await onCreate({
      member_id: Number(newForm.member_id),
      author: newForm.author.trim() || "Anonim",
      message: newForm.message.trim(),
      approved: newForm.approved,
    });
    setNewForm((p) => ({ ...p, author: "", message: "" }));
    setShowAdd(false);
  };

  return (
    <div>
      <div className="adm-toolbar">
        <div className="adm-toolbar-group">
          <button
            type="button"
            className={`adm-btn adm-btn-sm ${statusFilter === "ALL" ? "adm-btn-primary" : ""}`}
            onClick={() => setStatusFilter("ALL")}
          >
            Semua ({counts.all})
          </button>
          <button
            type="button"
            className={`adm-btn adm-btn-sm ${statusFilter === "PENDING" ? "adm-btn-primary" : ""}`}
            onClick={() => setStatusFilter("PENDING")}
          >
            Menunggu ACC ({counts.pending})
          </button>
          <button
            type="button"
            className={`adm-btn adm-btn-sm ${statusFilter === "APPROVED" ? "adm-btn-primary" : ""}`}
            onClick={() => setStatusFilter("APPROVED")}
          >
            Tayang ({counts.approved})
          </button>
        </div>

        <div className="adm-toolbar-group">
          {counts.pending > 0 && (
            <button type="button" className="adm-btn adm-btn-maroon" onClick={onApproveAll}>
              <CheckCheck size={15} /> ACC Semua ({counts.pending})
            </button>
          )}
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => {
              if (!newForm.member_id && members[0]?.id) {
                setNewForm((p) => ({ ...p, member_id: members[0].id }));
              }
              setShowAdd((s) => !s);
            }}
          >
            <Plus size={15} /> Tambah Testimoni
          </button>
        </div>
      </div>

      {showAdd && (
        <form className="adm-card" style={{ marginBottom: 18 }} onSubmit={submitNew}>
          <div className="adm-card-head">
            <h3>Tambah Testimoni Baru</h3>
            <button type="button" className="adm-btn adm-btn-icon adm-btn-sm" onClick={() => setShowAdd(false)}>
              <X size={14} />
            </button>
          </div>
          <div className="adm-form-grid">
            <div className="adm-field">
              <label>Untuk Anggota</label>
              <select
                className="adm-select"
                value={newForm.member_id}
                onChange={(e) => setNewForm((p) => ({ ...p, member_id: e.target.value }))}
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name || m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="adm-field">
              <label>Pengirim (Author)</label>
              <input
                className="adm-input"
                placeholder="Anonim / Nama teman"
                value={newForm.author}
                onChange={(e) => setNewForm((p) => ({ ...p, author: e.target.value }))}
              />
            </div>
          </div>
          <div className="adm-field">
            <label>Isi Testimoni</label>
            <textarea
              className="adm-textarea"
              placeholder="Tulis kesan, pesan, atau roast..."
              value={newForm.message}
              onChange={(e) => setNewForm((p) => ({ ...p, message: e.target.value }))}
              required
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={newForm.approved}
                onChange={(e) => setNewForm((p) => ({ ...p, approved: e.target.checked }))}
              />
              Langsung tayangkan (Approved)
            </label>
            <button type="submit" className="adm-btn adm-btn-primary">
              <Save size={14} /> Simpan Testimoni
            </button>
          </div>
        </form>
      )}

      <div className="adm-toolbar">
        <div className="adm-search" style={{ flex: 1, maxWidth: 360 }}>
          <Search size={15} />
          <input
            className="adm-input"
            placeholder="Cari isi pesan, pengirim, atau nama anggota..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="adm-select"
          style={{ width: "auto" }}
          value={memberFilter}
          onChange={(e) => setMemberFilter(e.target.value)}
        >
          <option value="ALL">Semua Anggota</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.full_name || m.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="adm-card" style={{ textAlign: "center", padding: 40, color: "var(--a-muted)" }}>
          Belum ada testimoni di kategori ini.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map((t) => {
            const isEditing = editingId === t.id;
            return (
              <div
                key={t.id}
                className="adm-card"
                style={{
                  padding: 16,
                  borderColor: t.approved ? "var(--a-border)" : "rgba(251, 191, 36, 0.45)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                      <span className={`adm-badge ${t.approved ? "ok" : "warn"}`}>
                        {t.approved ? "Tayang" : "Menunggu ACC"}
                      </span>
                      <span style={{ fontSize: 13, color: "var(--a-gold)" }}>
                        Untuk: <strong>{memberMap[t.member_id] || `Member #${t.member_id}`}</strong>
                      </span>
                      <span style={{ fontSize: 12, color: "var(--a-muted)" }}>
                        · Dari: {t.author || "Anonim"}
                      </span>
                      {t.created_at && (
                        <span style={{ fontSize: 11, color: "var(--a-muted)" }}>
                          · {new Date(t.created_at).toLocaleString("id-ID")}
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <div style={{ display: "grid", gap: 8 }}>
                        <input
                          className="adm-input"
                          value={editForm.author}
                          onChange={(e) => setEditForm((p) => ({ ...p, author: e.target.value }))}
                          placeholder="Pengirim"
                        />
                        <textarea
                          className="adm-textarea"
                          value={editForm.message}
                          onChange={(e) => setEditForm((p) => ({ ...p, message: e.target.value }))}
                        />
                      </div>
                    ) : (
                      <p style={{ fontSize: 15, lineHeight: 1.5 }}>“{t.message}”</p>
                    )}
                  </div>

                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8, flexWrap: "wrap" }}>
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm adm-btn-primary"
                          onClick={() => saveEdit(t.id)}
                        >
                          <Save size={14} /> Simpan
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm"
                          onClick={() => setEditingId(null)}
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className={`adm-btn adm-btn-sm ${t.approved ? "" : "adm-btn-primary"}`}
                          onClick={() => onToggleApprove(t.id, !t.approved)}
                        >
                          {t.approved ? (
                            <>
                              <EyeOff size={14} /> Sembunyikan
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={14} /> Setujui
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm"
                          onClick={() => startEdit(t)}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm adm-btn-danger"
                          onClick={() => onDelete(t.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
