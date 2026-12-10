import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Compass, MapPin, GraduationCap, Briefcase, Sparkles } from "lucide-react";
import { supabase } from "../supabase";
import PHOTO from "../assets/photo.webp";
import { DEMO_MEMBER_LOCATIONS } from "../data/cityCoordinates";
import AtlasStats from "./atlas/AtlasStats";
import AtlasFilters from "./atlas/AtlasFilters";
import AtlasMap from "./atlas/AtlasMap";
import AtlasProfileCard from "./atlas/AtlasProfileCard";
import "./AlumniAtlas.css";

function mergeLocationWithMember(loc, memberMap) {
  const joined = loc.member || {};
  const fallback = memberMap.get(String(loc.member_id)) || {};
  const name =
    joined.full_name ||
    fallback.full_name ||
    fallback.name ||
    `Anggota #${loc.member_id}`;
  const nickname = joined.nickname || fallback.nickname || "";
  const role = joined.role || fallback.role || "Anggota VISTARA";
  const photo =
    joined.photo_pencitraan ||
    fallback.photo_pencitraan ||
    fallback.photo ||
    PHOTO;

  return {
    ...loc,
    name,
    nickname,
    role,
    photo,
    city: loc.city || "",
    province: loc.province || "",
    country: loc.country || "Indonesia",
    status: loc.status || "Kuliah",
    institution: loc.institution || "",
    major_or_role: loc.major_or_role || "",
  };
}

export default function AlumniAtlas({ members = [] }) {
  const sectionRef = useRef(null);
  const [revealed, setRevealed] = useState(false);

  const [rawLocations, setRawLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [institutionFilter, setInstitutionFilter] = useState("ALL");

  const [selectedId, setSelectedId] = useState(null);
  const [flyTrigger, setFlyTrigger] = useState(0);

  // Scroll reveal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Load published & approved & consented locations from Supabase
  const loadLocations = useCallback(async () => {
    setLoading(true);
    setStatusMessage("");

    if (!supabase) {
      setRawLocations(DEMO_MEMBER_LOCATIONS);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("member_locations")
        .select("*, member:members(id, full_name, nickname, role, photo_pencitraan, photo_asli)")
        .eq("member_consented", true)
        .eq("is_approved", true)
        .eq("is_published", true)
        .order("updated_at", { ascending: false });

      if (error) {
        if (error.code === "PGRST205" || error.code === "42P01") {
          setStatusMessage("Peta alumni siap diaktifkan setelah tabel member_locations dibuat di Supabase.");
        } else {
          setStatusMessage("Belum dapat memuat data persebaran alumni saat ini.");
        }
        setRawLocations([]);
      } else {
        setRawLocations(data || []);
      }
    } catch (_err) {
      setStatusMessage("Terjadi kendala koneksi saat memuat peta alumni.");
      setRawLocations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  const memberMap = useMemo(() => {
    const map = new Map();
    members.forEach((m) => map.set(String(m.id), m));
    return map;
  }, [members]);

  const items = useMemo(() => {
    return rawLocations
      .filter(
        (loc) =>
          loc.member_consented === true &&
          loc.is_approved === true &&
          loc.is_published === true &&
          Number.isFinite(Number(loc.latitude)) &&
          Number.isFinite(Number(loc.longitude)),
      )
      .map((loc) => mergeLocationWithMember(loc, memberMap));
  }, [rawLocations, memberMap]);

  const cities = useMemo(() => {
    return Array.from(new Set(items.map((x) => x.city).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, "id"),
    );
  }, [items]);

  const institutions = useMemo(() => {
    return Array.from(new Set(items.map((x) => x.institution).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, "id"),
    );
  }, [items]);

  const statusCounts = useMemo(
    () => ({
      ALL: items.length,
      Kuliah: items.filter((x) => x.status === "Kuliah").length,
      Bekerja: items.filter((x) => x.status === "Bekerja").length,
      Lainnya: items.filter((x) => x.status === "Lainnya").length,
    }),
    [items],
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (cityFilter !== "ALL" && item.city !== cityFilter) return false;
      if (institutionFilter !== "ALL" && item.institution !== institutionFilter) return false;
      if (!q) return true;

      return [
        item.name,
        item.nickname,
        item.role,
        item.city,
        item.province,
        item.country,
        item.institution,
        item.major_or_role,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [items, query, statusFilter, cityFilter, institutionFilter]);

  // Keep selected card synchronized if filters hide the current member
  useEffect(() => {
    if (!selectedId) return;
    const stillVisible = filteredItems.some((x) => String(x.id) === String(selectedId));
    if (!stillVisible) {
      setSelectedId(null);
    }
  }, [filteredItems, selectedId]);

  const selectedIndex = useMemo(
    () => filteredItems.findIndex((x) => String(x.id) === String(selectedId)),
    [filteredItems, selectedId],
  );
  const selectedItem = selectedIndex >= 0 ? filteredItems[selectedIndex] : null;

  const handleSelectItem = useCallback((item) => {
    setSelectedId(item.id);
    setFlyTrigger((c) => c + 1);
  }, []);

  const handleStep = useCallback(
    (dir) => {
      if (!filteredItems.length) return;
      const base = selectedIndex >= 0 ? selectedIndex : 0;
      const nextIdx = (base + dir + filteredItems.length) % filteredItems.length;
      setSelectedId(filteredItems[nextIdx].id);
      setFlyTrigger((c) => c + 1);
    },
    [filteredItems, selectedIndex],
  );

  const handleResetFilters = () => {
    setQuery("");
    setStatusFilter("ALL");
    setCityFilter("ALL");
    setInstitutionFilter("ALL");
  };

  return (
    <section
      id="persebaran"
      ref={sectionRef}
      className={`atlas-sec ${revealed ? "is-revealed" : ""}`}
      aria-label="Di Mana Mereka Sekarang: Peta Persebaran Alumni VISTARA"
    >
      <div className="atlas-backdrop" aria-hidden="true" />

      <div className="wrap atlas-wrap">
        <div className="ab-topline atlas-anim" style={{ "--d": "0ms" }}>
          <span>VISTARA</span>
          <span className="ab-rule" />
          <span>ALUMNI ATLAS</span>
        </div>

        <header className="atlas-head atlas-anim" style={{ "--d": "90ms" }}>
          <div>
            <p className="ab-index">06 — PETA KENANGAN &amp; PERSEBARAN</p>
            <h2 className="atlas-title">
              Di Mana Mereka <em>Sekarang?</em>
            </h2>
          </div>

          <div className="atlas-head-right">
            <div className="atlas-tagline-pill">
              <Compass size={15} />
              <span>“Different Places, One Beginning.”</span>
            </div>
            <p className="atlas-lead">
              Dari satu kelas yang sama, langkah kita menyebar ke berbagai kota, kampus, dan ruang
              karya. Jelajahi peta perjalanan keluarga VISTARA setelah lulus sekolah.
            </p>
          </div>
        </header>

        <div className="atlas-anim" style={{ "--d": "170ms" }}>
          <AtlasStats items={items} />
        </div>

        <div className="atlas-anim" style={{ "--d": "240ms" }}>
          <AtlasFilters
            query={query}
            onQueryChange={setQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            cityFilter={cityFilter}
            onCityChange={setCityFilter}
            institutionFilter={institutionFilter}
            onInstitutionChange={setInstitutionFilter}
            cities={cities}
            institutions={institutions}
            statusCounts={statusCounts}
            totalFiltered={filteredItems.length}
            totalAll={items.length}
            onReset={handleResetFilters}
          />
        </div>

        <div className="atlas-stage-shell atlas-anim" style={{ "--d": "310ms" }}>
          <AtlasMap
            items={filteredItems}
            selectedId={selectedId}
            onSelect={handleSelectItem}
            flyTrigger={flyTrigger}
          />

          {selectedItem && (
            <div className="atlas-card-dock">
              <AtlasProfileCard
                item={selectedItem}
                index={selectedIndex}
                total={filteredItems.length}
                onClose={() => setSelectedId(null)}
                onPrev={() => handleStep(-1)}
                onNext={() => handleStep(1)}
              />
            </div>
          )}

          {!loading && filteredItems.length === 0 && (
            <div className="atlas-empty-overlay">
              <div className="atlas-empty-box">
                <MapPin size={22} />
                <strong>
                  {items.length === 0
                    ? "Belum ada lokasi alumni yang dipublikasikan"
                    : "Tidak ada alumni yang cocok dengan filter"}
                </strong>
                <p>
                  {statusMessage ||
                    (items.length === 0
                      ? "Admin dapat menambahkan dan menyetujui lokasi anggota melalui Admin Dashboard → Persebaran Alumni."
                      : "Coba ubah kata kunci pencarian atau reset filter kota dan universitas.")}
                </p>
                {items.length > 0 && (
                  <button type="button" className="atlas-empty-btn" onClick={handleResetFilters}>
                    Tampilkan Semua Pin
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {filteredItems.length > 0 && (
          <div className="atlas-directory atlas-anim" style={{ "--d": "380ms" }}>
            <div className="atlas-dir-head">
              <span>Klik anggota untuk terbang ke lokasinya di peta</span>
              <small>{filteredItems.length} titik aktif</small>
            </div>
            <div className="atlas-dir-strip">
              {filteredItems.map((item) => {
                const isSelected = String(item.id) === String(selectedId);
                const StatusIcon =
                  item.status === "Kuliah"
                    ? GraduationCap
                    : item.status === "Bekerja"
                      ? Briefcase
                      : Sparkles;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`atlas-dir-chip ${isSelected ? "active" : ""}`}
                    onClick={() => handleSelectItem(item)}
                  >
                    <img
                      src={item.photo || PHOTO}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = PHOTO;
                      }}
                    />
                    <span className="atlas-dir-meta">
                      <strong>{item.name}</strong>
                      <small>
                        <StatusIcon size={11} /> {item.city}
                        {item.institution ? ` · ${item.institution}` : ""}
                      </small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
