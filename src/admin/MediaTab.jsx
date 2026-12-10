import { useEffect, useState } from "react";
import { Upload, Copy, Trash2, RefreshCw, Image as ImageIcon, Check, UserCheck } from "lucide-react";
import { supabase } from "../supabase";
import PHOTO from "../assets/photo.webp";

export default function MediaTab({ members, onQuickPhotoUpdate, notify }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copiedName, setCopiedName] = useState("");
  const [assignTarget, setAssignTarget] = useState({}); // { fileName: { memberId, slot } }

  const loadFiles = async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.storage.from("photos").list("", {
        limit: 100,
        sortBy: { column: "created_at", order: "desc" },
      });
      if (error) throw error;
      const list = (data || [])
        .filter((f) => f.name && !f.name.endsWith("/"))
        .map((f) => {
          const { data: pub } = supabase.storage.from("photos").getPublicUrl(f.name);
          return { ...f, publicUrl: pub.publicUrl };
        });
      setFiles(list);
    } catch (err) {
      notify("Gagal memuat bucket photos: " + (err.message || err), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const handleMultiUpload = async (fileList) => {
    if (!fileList?.length || !supabase) return;
    setUploading(true);
    let ok = 0;
    try {
      for (const file of Array.from(fileList)) {
        const cleanName = file.name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "");
        const path = `${Date.now()}-${cleanName}`;
        const { error } = await supabase.storage.from("photos").upload(path, file, {
          cacheControl: "3600",
          upsert: true,
        });
        if (error) throw error;
        ok++;
      }
      notify(`${ok} foto berhasil diupload ke bucket photos!`, "success");
      await loadFiles();
    } catch (err) {
      notify("Upload gagal: " + (err.message || err), "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (name) => {
    if (!confirm(`Hapus file "${name}" dari Supabase Storage?`)) return;
    try {
      const { error } = await supabase.storage.from("photos").remove([name]);
      if (error) throw error;
      notify("File berhasil dihapus.", "success");
      setFiles((prev) => prev.filter((f) => f.name !== name));
    } catch (err) {
      notify("Gagal hapus file: " + (err.message || err), "error");
    }
  };

  const copyUrl = (url, name) => {
    navigator.clipboard.writeText(url);
    setCopiedName(name);
    notify("URL foto disalin ke clipboard!", "success");
    setTimeout(() => setCopiedName(""), 2000);
  };

  const handleAssign = async (file) => {
    const sel = assignTarget[file.name] || {
      memberId: members[0]?.id,
      slot: "photo_pencitraan",
    };
    if (!sel.memberId) return;
    await onQuickPhotoUpdate(Number(sel.memberId), sel.slot, file.publicUrl);
  };

  const handleDirectMemberUpload = async (member, slot, file) => {
    if (!file || !supabase) return;
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const safe = (member.full_name || member.name || "member")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const path = `${safe}-${slot}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("photos").upload(path, file, {
        cacheControl: "3600",
        upsert: true,
      });
      if (error) throw error;
      const { data: pub } = supabase.storage.from("photos").getPublicUrl(path);
      await onQuickPhotoUpdate(member.id, slot, pub.publicUrl);
      await loadFiles();
    } catch (err) {
      notify("Upload gagal: " + (err.message || err), "error");
    }
  };

  return (
    <div>
      {/* Bucket Storage Section */}
      <div className="adm-card" style={{ marginBottom: 22 }}>
        <div className="adm-card-head">
          <h3>
            <ImageIcon size={19} style={{ color: "var(--a-gold)" }} /> Supabase Storage (`photos`)
          </h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="adm-btn adm-btn-sm" onClick={loadFiles} disabled={loading}>
              <RefreshCw size={14} /> {loading ? "Memuat..." : "Refresh"}
            </button>
            <label className="adm-btn adm-btn-sm adm-btn-primary" style={{ cursor: "pointer" }}>
              <Upload size={14} /> {uploading ? "Mengupload..." : "Upload Banyak Foto"}
              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                disabled={uploading}
                onChange={(e) => handleMultiUpload(e.target.files)}
              />
            </label>
          </div>
        </div>

        {files.length === 0 ? (
          <div style={{ padding: "24px 12px", textAlign: "center", color: "var(--a-muted)", fontSize: 13 }}>
            Belum ada file yang terlihat di listing bucket <code>photos</code> (atau policy SELECT storage belum dibuka — upload langsung tetap bisa dicoba).
          </div>
        ) : (
          <div className="adm-gallery-grid">
            {files.map((f) => {
              const sel = assignTarget[f.name] || {
                memberId: members[0]?.id || "",
                slot: "photo_pencitraan",
              };
              return (
                <div key={f.name} className="adm-gallery-card">
                  <div className="adm-gallery-img">
                    <img src={f.publicUrl} alt={f.name} loading="lazy" />
                  </div>
                  <div className="adm-gallery-meta">
                    <div className="adm-gallery-name" title={f.name}>
                      {f.name}
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => copyUrl(f.publicUrl, f.name)}
                      >
                        {copiedName === f.name ? <Check size={13} /> : <Copy size={13} />}
                        {copiedName === f.name ? "Disalin" : "URL"}
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-sm adm-btn-danger"
                        onClick={() => handleDeleteFile(f.name)}
                        title="Hapus file"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    {members.length > 0 && (
                      <div style={{ display: "grid", gap: 6, marginTop: 4, paddingTop: 8, borderTop: "1px solid var(--a-border)" }}>
                        <select
                          className="adm-select"
                          style={{ padding: "5px 8px", fontSize: 11 }}
                          value={sel.memberId}
                          onChange={(e) =>
                            setAssignTarget((p) => ({
                              ...p,
                              [f.name]: { ...sel, memberId: e.target.value },
                            }))
                          }
                        >
                          {members.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.full_name || m.name}
                            </option>
                          ))}
                        </select>
                        <div style={{ display: "flex", gap: 4 }}>
                          <select
                            className="adm-select"
                            style={{ padding: "5px 8px", fontSize: 11, flex: 1 }}
                            value={sel.slot}
                            onChange={(e) =>
                              setAssignTarget((p) => ({
                                ...p,
                                [f.name]: { ...sel, slot: e.target.value },
                              }))
                            }
                          >
                            <option value="photo_pencitraan">Pencitraan</option>
                            <option value="photo_asli">Wujud Asli</option>
                          </select>
                          <button
                            type="button"
                            className="adm-btn adm-btn-sm adm-btn-maroon"
                            onClick={() => handleAssign(f)}
                            title="Pasang foto ke anggota"
                          >
                            <UserCheck size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Checklist Foto Anggota */}
      <div className="adm-card">
        <div className="adm-card-head">
          <h3>Checklist Foto Semua Anggota ({members.length})</h3>
          <span style={{ fontSize: 12, color: "var(--a-muted)" }}>
            Upload cepat langsung ke slot Pencitraan / Wujud Asli per anggota
          </span>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Anggota</th>
                <th>Foto Pencitraan</th>
                <th>Foto Wujud Asli</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className="adm-badge">#{m.sort ?? m.id}</span>
                  </td>
                  <td>
                    <strong>{m.full_name || m.name}</strong>
                    <div style={{ fontSize: 11, color: "var(--a-muted)" }}>{m.role}</div>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <img
                        src={m.photo_pencitraan || PHOTO}
                        alt=""
                        style={{ width: 42, height: 52, borderRadius: 8, objectFit: "cover", border: "1px solid var(--a-border)" }}
                      />
                      <label className="adm-btn adm-btn-sm" style={{ cursor: "pointer" }}>
                        <Upload size={13} /> Ganti
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => handleDirectMemberUpload(m, "photo_pencitraan", e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {m.photo_asli ? (
                        <img
                          src={m.photo_asli}
                          alt=""
                          style={{ width: 42, height: 52, borderRadius: 8, objectFit: "cover", border: "1px solid var(--a-border-strong)" }}
                        />
                      ) : (
                        <span className="adm-badge warn">Belum ada</span>
                      )}
                      <label className="adm-btn adm-btn-sm adm-btn-maroon" style={{ cursor: "pointer" }}>
                        <Upload size={13} /> {m.photo_asli ? "Ganti" : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => handleDirectMemberUpload(m, "photo_asli", e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
