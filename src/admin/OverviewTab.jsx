import { useMemo, useState } from "react";
import {
  Users,
  MessageSquare,
  Camera,
  Activity,
  Trophy,
  CheckCircle2,
  Trash2,
  Edit3,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { STAT_KEYS } from "../profileData";
import PHOTO from "../assets/photo.webp";

export default function OverviewTab({
  members,
  testimonials,
  onEditMember,
  onApproveTesti,
  onDeleteTesti,
  onNavigate,
}) {
  const [leaderStat, setLeaderStat] = useState("kewarasan");

  const statsSummary = useMemo(() => {
    const total = members.length;
    const withAsli = members.filter((m) => Boolean(m.photo_asli)).length;
    const withPencitraan = members.filter((m) => Boolean(m.photo_pencitraan)).length;
    const pendingTesti = testimonials.filter((t) => !t.approved);
    const approvedTesti = testimonials.filter((t) => t.approved);

    const avgKewarasan = total
      ? Math.round(
          members.reduce((acc, m) => acc + (Number(m.stats?.kewarasan) || 0), 0) / total
        )
      : 0;
    const avgBeban = total
      ? Math.round(
          members.reduce((acc, m) => acc + (Number(m.stats?.beban_kelompok) || 0), 0) / total
        )
      : 0;

    return {
      total,
      withAsli,
      withPencitraan,
      pendingTesti,
      approvedCount: approvedTesti.length,
      avgKewarasan,
      avgBeban,
    };
  }, [members, testimonials]);

  const leaderboard = useMemo(() => {
    return members
      .slice()
      .sort((a, b) => (Number(b.stats?.[leaderStat]) || 0) - (Number(a.stats?.[leaderStat]) || 0))
      .slice(0, 6);
  }, [members, leaderStat]);

  const roleCounts = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      const r = m.role || "Anggota VISTARA";
      map[r] = (map[r] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [members]);

  const incompleteMembers = useMemo(() => {
    return members
      .filter((m) => !m.photo_asli || !m.skills?.length || !m.sins?.length)
      .slice(0, 5);
  }, [members]);

  const memberNameMap = useMemo(() => {
    const m = {};
    members.forEach((x) => {
      m[x.id] = x.full_name || x.name;
    });
    return m;
  }, [members]);

  return (
    <div>
      {/* KPI Cards */}
      <div className="adm-kpi-grid">
        <div className="adm-card adm-kpi">
          <div className="adm-kpi-head">
            <span>Total Anggota</span>
            <div className="adm-kpi-ico">
              <Users size={18} />
            </div>
          </div>
          <div className="adm-kpi-val">{statsSummary.total}</div>
          <div className="adm-kpi-sub">
            {statsSummary.withPencitraan} punya foto pencitraan
          </div>
        </div>

        <div className="adm-card adm-kpi">
          <div className="adm-kpi-head">
            <span>Foto Wujud Asli</span>
            <div className="adm-kpi-ico">
              <Camera size={18} />
            </div>
          </div>
          <div className="adm-kpi-val">
            {statsSummary.withAsli}/{statsSummary.total}
          </div>
          <div className="adm-kpi-sub">
            {statsSummary.total - statsSummary.withAsli} anggota masih mode glitch
          </div>
        </div>

        <div className="adm-card adm-kpi">
          <div className="adm-kpi-head">
            <span>Testimoni Pending</span>
            <div className="adm-kpi-ico">
              <MessageSquare size={18} />
            </div>
          </div>
          <div className="adm-kpi-val">{statsSummary.pendingTesti.length}</div>
          <div className="adm-kpi-sub">
            {statsSummary.approvedCount} testimoni sudah tayang
          </div>
        </div>

        <div className="adm-card adm-kpi">
          <div className="adm-kpi-head">
            <span>Rata-rata Kewarasan</span>
            <div className="adm-kpi-ico">
              <Activity size={18} />
            </div>
          </div>
          <div className="adm-kpi-val">{statsSummary.avgKewarasan}%</div>
          <div className="adm-kpi-sub">
            Rata-rata beban kelompok: {statsSummary.avgBeban}%
          </div>
        </div>
      </div>

      <div className="adm-grid-2">
        {/* Leaderboard */}
        <div className="adm-card">
          <div className="adm-card-head">
            <h3>
              <Trophy size={19} style={{ color: "var(--a-gold)" }} /> Top Statistik Anggota
            </h3>
            <select
              className="adm-select"
              style={{ width: "auto", padding: "6px 12px", fontSize: 13 }}
              value={leaderStat}
              onChange={(e) => setLeaderStat(e.target.value)}
            >
              {STAT_KEYS.map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {leaderboard.length === 0 ? (
            <p style={{ color: "var(--a-muted)", fontSize: 13 }}>Belum ada data anggota.</p>
          ) : (
            leaderboard.map((m, idx) => {
              const val = Number(m.stats?.[leaderStat]) || 0;
              return (
                <div key={m.id} className="adm-bar-row">
                  <div className="adm-bar-top">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="adm-badge" style={{ minWidth: 26, textAlign: "center" }}>
                        #{idx + 1}
                      </span>
                      <img
                        src={m.photo_pencitraan || PHOTO}
                        alt=""
                        style={{ width: 26, height: 26, borderRadius: "50%", objectFit: "cover" }}
                      />
                      <span style={{ fontWeight: 500 }}>{m.full_name || m.name}</span>
                      {m.nickname && (
                        <small style={{ color: "var(--a-muted)" }}>({m.nickname})</small>
                      )}
                    </div>
                    <strong style={{ color: "var(--a-gold)" }}>{val}%</strong>
                  </div>
                  <div className="adm-bar-track">
                    <div className="adm-bar-fill" style={{ width: `${val}%` }} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Distribusi Jabatan */}
        <div className="adm-card">
          <div className="adm-card-head">
            <h3>
              <Sparkles size={19} style={{ color: "var(--a-gold)" }} /> Distribusi Jabatan
            </h3>
            <button className="adm-btn adm-btn-sm" onClick={() => onNavigate("members")}>
              Kelola Anggota
            </button>
          </div>
          {roleCounts.map(([role, count]) => {
            const pct = statsSummary.total ? Math.round((count / statsSummary.total) * 100) : 0;
            return (
              <div key={role} className="adm-bar-row">
                <div className="adm-bar-top">
                  <span>{role}</span>
                  <span style={{ color: "var(--a-gold)", fontSize: 12 }}>
                    {count} orang ({pct}%)
                  </span>
                </div>
                <div className="adm-bar-track">
                  <div className="adm-bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="adm-grid-2">
        {/* Quick Moderation Queue */}
        <div className="adm-card">
          <div className="adm-card-head">
            <h3>
              <MessageSquare size={19} style={{ color: "var(--a-gold)" }} /> Antrean Moderasi Testimoni
            </h3>
            <button className="adm-btn adm-btn-sm" onClick={() => onNavigate("testimonials")}>
              Semua Testimoni
            </button>
          </div>

          {statsSummary.pendingTesti.length === 0 ? (
            <div style={{ padding: "22px 12px", textAlign: "center", color: "var(--a-muted)", fontSize: 13 }}>
              Semua testimoni sudah dimoderasi. Aman!
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {statsSummary.pendingTesti.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid var(--a-border)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    alignItems: "center",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, color: "var(--a-gold)", marginBottom: 3 }}>
                      Untuk: <strong>{memberNameMap[t.member_id] || `Member #${t.member_id}`}</strong> · dari{" "}
                      {t.author || "Anonim"}
                    </div>
                    <div style={{ fontSize: 13 }}>“{t.message}”</div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flex: "none" }}>
                    <button
                      className="adm-btn adm-btn-sm adm-btn-primary"
                      onClick={() => onApproveTesti(t.id, true)}
                      title="Setujui"
                    >
                      <CheckCircle2 size={14} /> ACC
                    </button>
                    <button
                      className="adm-btn adm-btn-sm adm-btn-danger"
                      onClick={() => onDeleteTesti(t.id)}
                      title="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kelengkapan Profil */}
        <div className="adm-card">
          <div className="adm-card-head">
            <h3>
              <AlertTriangle size={19} style={{ color: "var(--a-amber)" }} /> Profil Perlu Dilengkapi
            </h3>
            <button className="adm-btn adm-btn-sm" onClick={() => onNavigate("media")}>
              Kelola Foto
            </button>
          </div>
          {incompleteMembers.length === 0 ? (
            <div style={{ padding: "22px 12px", textAlign: "center", color: "var(--a-green)", fontSize: 13 }}>
              Semua profil sudah memiliki Foto Asli, Skills, dan Catatan Kriminal!
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {incompleteMembers.map((m) => (
                <div
                  key={m.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid var(--a-border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <img
                      src={m.photo_pencitraan || PHOTO}
                      alt=""
                      style={{ width: 38, height: 38, borderRadius: 10, objectFit: "cover" }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{m.full_name || m.name}</div>
                      <div style={{ fontSize: 11, color: "var(--a-amber)" }}>
                        {!m.photo_asli ? "Belum ada Foto Asli" : ""}
                        {!m.photo_asli && (!m.skills?.length || !m.sins?.length) ? " · " : ""}
                        {!m.skills?.length ? "Skills kosong" : ""}
                      </div>
                    </div>
                  </div>
                  <button className="adm-btn adm-btn-sm" onClick={() => onEditMember(m)}>
                    <Edit3 size={13} /> Lengkapi
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
