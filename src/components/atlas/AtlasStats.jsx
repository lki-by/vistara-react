import { useEffect, useRef, useState } from "react";
import { Users, MapPin, GraduationCap, Globe2, Briefcase, Sparkles } from "lucide-react";

function AnimatedNumber({ value }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);
  const prevRef = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEntered) return;
    const startVal = prevRef.current;
    const endVal = Number(value) || 0;
    if (startVal === endVal) {
      setDisplay(endVal);
      return;
    }

    const duration = 850;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = elapsed === 1 ? 1 : 1 - Math.pow(2, -10 * elapsed);
      const current = Math.round(startVal + (endVal - startVal) * eased);
      setDisplay(current);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, hasEntered]);

  return <span ref={ref}>{display}</span>;
}

export default function AtlasStats({ items }) {
  const totalMembers = items.length;
  const uniqueCities = new Set(items.map((x) => `${x.city}`.trim().toLowerCase()).filter(Boolean)).size;
  const uniqueInstitutions = new Set(
    items.map((x) => `${x.institution}`.trim().toLowerCase()).filter(Boolean),
  ).size;
  const uniqueUniversities = new Set(
    items
      .filter((x) => x.status === "Kuliah")
      .map((x) => `${x.institution}`.trim().toLowerCase())
      .filter(Boolean),
  ).size;
  const uniqueProvinces = new Set(
    items.map((x) => `${x.province || x.country}`.trim().toLowerCase()).filter(Boolean),
  ).size;
  const uniqueCountries = new Set(items.map((x) => `${x.country}`.trim().toLowerCase()).filter(Boolean)).size;

  const kuliahCount = items.filter((x) => x.status === "Kuliah").length;
  const bekerjaCount = items.filter((x) => x.status === "Bekerja").length;
  const lainnyaCount = items.filter((x) => x.status === "Lainnya").length;

  const pct = (n) => (totalMembers > 0 ? Math.round((n / totalMembers) * 100) : 0);

  return (
    <div className="atlas-stats-grid">
      <article className="atlas-stat-card">
        <div className="atlas-stat-top">
          <span className="atlas-stat-idx">01 · ALUMNI</span>
          <span className="atlas-stat-ico">
            <Users size={17} />
          </span>
        </div>
        <div className="atlas-stat-num">
          <AnimatedNumber value={totalMembers} />
        </div>
        <div className="atlas-stat-label">Anggota Terpetakan</div>
        <div className="atlas-stat-sub">
          <span>
            <GraduationCap size={12} /> {kuliahCount} Kuliah
          </span>
          <span>
            <Briefcase size={12} /> {bekerjaCount} Bekerja
          </span>
          {lainnyaCount > 0 && (
            <span>
              <Sparkles size={12} /> {lainnyaCount} Lainnya
            </span>
          )}
        </div>
      </article>

      <article className="atlas-stat-card">
        <div className="atlas-stat-top">
          <span className="atlas-stat-idx">02 · KOTA</span>
          <span className="atlas-stat-ico">
            <MapPin size={17} />
          </span>
        </div>
        <div className="atlas-stat-num">
          <AnimatedNumber value={uniqueCities} />
        </div>
        <div className="atlas-stat-label">Kota Domisili</div>
        <div className="atlas-stat-sub">
          <span>{uniqueProvinces} Provinsi / Wilayah</span>
        </div>
      </article>

      <article className="atlas-stat-card">
        <div className="atlas-stat-top">
          <span className="atlas-stat-idx">03 · KAMPUS &amp; KARIER</span>
          <span className="atlas-stat-ico">
            <GraduationCap size={17} />
          </span>
        </div>
        <div className="atlas-stat-num">
          <AnimatedNumber value={uniqueUniversities || uniqueInstitutions} />
        </div>
        <div className="atlas-stat-label">Universitas Tercatat</div>
        <div className="atlas-stat-sub">
          <span>{uniqueInstitutions} Total Kampus &amp; Tempat Kerja</span>
        </div>
      </article>

      <article className="atlas-stat-card">
        <div className="atlas-stat-top">
          <span className="atlas-stat-idx">04 · PERSEBARAN</span>
          <span className="atlas-stat-ico">
            <Globe2 size={17} />
          </span>
        </div>
        <div className="atlas-stat-num">
          <AnimatedNumber value={uniqueCountries} />
        </div>
        <div className="atlas-stat-label">Negara Jangkauan</div>
        <div className="atlas-dist-bar" aria-label="Proporsi status alumni">
          <span
            className="atlas-dist-seg kuliah"
            style={{ width: `${pct(kuliahCount)}%` }}
            title={`Kuliah: ${kuliahCount}`}
          />
          <span
            className="atlas-dist-seg bekerja"
            style={{ width: `${pct(bekerjaCount)}%` }}
            title={`Bekerja: ${bekerjaCount}`}
          />
          <span
            className="atlas-dist-seg lainnya"
            style={{ width: `${pct(lainnyaCount)}%` }}
            title={`Lainnya: ${lainnyaCount}`}
          />
        </div>
      </article>
    </div>
  );
}
