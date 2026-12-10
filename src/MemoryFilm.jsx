import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import "./MemoryFilm.css";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* =====================================================================
   DATA FOTO: ganti / tambah di sini.
   - src     : import gambar ATAU URL (mis. dari Supabase Storage)
               Kosongkan ("") untuk memakai placeholder bernomor.
   - caption : teks kecil di bawah frame (boleh dikosongkan)
   Contoh:
     import foto1 from "./assets/memories/01.webp";
     { src: foto1, caption: "The Beginning", alt: "Hari pertama masuk" }
   Tips performa: ekspor foto ~1200px lebar, format WebP, < 200 KB.
   ===================================================================== */
export const MEMORIES = [
  { src: "", caption: "The Beginning", alt: "Awal perjalanan angkatan" },
  { src: "", caption: "", alt: "Kegiatan sekolah" },
  { src: "", caption: "Our Best Days", alt: "Hari-hari terbaik" },
  { src: "", caption: "", alt: "Momen di kelas" },
  { src: "", caption: "Unforgettable Moments", alt: "Momen tak terlupakan" },
  { src: "", caption: "", alt: "Foto candid" },
  { src: "", caption: "Growing Together", alt: "Tumbuh bersama" },
  { src: "", caption: "", alt: "Acara sekolah" },
  { src: "", caption: "", alt: "Foto bersama" },
  { src: "", caption: "One Last Time", alt: "Perpisahan" },
];

const TONES = [["#6d2d38", "#353e54"], ["#353e54", "#2c2726"], ["#2c2726", "#6d2d38"], ["#8a5a3c", "#2c2726"]];
const placeholder = (i) => {
  const [a, b] = TONES[i % TONES.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='600'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='900' height='600' fill='url(#g)'/><text x='450' y='350' font-family='Georgia,serif' font-size='170' fill='#dbb581' fill-opacity='.5' text-anchor='middle'>${String(i + 1).padStart(2, "0")}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
};

/* ---------- Geometri pita film (dihitung ulang tiap ukuran layar berubah) ---------- */
export function build(W, H, count) {
  const fh = Math.min(H * 0.3, W * (W < 700 ? 0.42 : 0.3)); // tinggi frame
  const fw = fh * 1.5, S = fh * 1.46, pitch = fw + fh * 0.14; // 35mm: 36x24, strip 35
  const R = Math.min(H * 0.34, W * 0.3), Rs = R * 0.75;
  const rx = R * 1.05 + 16, y0 = H * 0.46, ry = y0 - R * 0.1, yMid = H * 0.63;
  const A = H * 0.055, lam = Math.max(900, W * 0.8);
  const cy = (x) => {
    const d = Math.max(0, x - rx);
    return yMid + (y0 - yMid) * Math.exp(-d / (R * 1.6)) + A * Math.sin((2 * Math.PI * d) / lam) * (1 - Math.exp(-d / (R * 1.2)));
  };
  const lead = rx + R + 60;
  const frames = Array.from({ length: count }, (_, i) => {
    const cx = lead + pitch * (i + 0.5), y = cy(cx);
    return { cx, cy: y, ang: (Math.atan2(cy(cx + 6) - cy(cx - 6), 12) * 180) / Math.PI };
  });
  const endX = frames[count - 1].cx + pitch / 2 + Rs * 1.1, sy = cy(endX);
  const worldW = endX + Rs + 40;
  const xs = rx - R * 0.5;
  const pts = [];
  for (let x = xs; x <= endX; x += 12) pts.push([x, cy(x)]);
  const off = (k) => pts.map(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [x - (dy / l) * k, y + (dx / l) * k];
  });
  const j = (P) => P.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L");
  const top = off(-S / 2), bot = off(S / 2), perf = S * 0.075;
  return {
    W, H, S, fh, fw, pitch, R, Rs, rx, ry, endX, sy, worldW, frames,
    body: "M" + j(top) + "L" + j([...bot].reverse()) + "Z",
    topEdge: "M" + j(top), botEdge: "M" + j(bot),
    p1: "M" + j(off(-(S / 2 - perf))), p2: "M" + j(off(S / 2 - perf)),
    hole: { w: S * 0.057, h: S * 0.08, pitch: pitch / 8 },
  };
}

/* ---------- Gulungan (reel) ---------- */
function Reel({ id, style, reelRef }) {
  return (
    <svg ref={reelRef} className="mf-reel" viewBox="0 0 300 300" style={style} aria-hidden="true">
      <defs>
        <radialGradient id={id + "g"} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#f6f3ec" /><stop offset=".5" stopColor="#bdb8ae" /><stop offset="1" stopColor="#68635c" />
        </radialGradient>
        <mask id={id + "m"}>
          <rect width="300" height="300" fill="#fff" />
          {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={150 + Math.cos((k * Math.PI) / 3) * 84} cy={150 + Math.sin((k * Math.PI) / 3) * 84} r="36" fill="#000" />)}
          <circle cx="150" cy="150" r="24" fill="#000" />
        </mask>
      </defs>
      <circle cx="150" cy="150" r="146" fill="#171210" />
      <g className="mf-wound">
        <circle cx="150" cy="150" r="130" fill="#0a0807" />
        {[44, 56, 68, 80, 92, 104, 116, 128].map((r) => <circle key={r} cx="150" cy="150" r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="1.4" />)}
        <circle cx="150" cy="150" r="130" fill="none" stroke="rgba(219,181,129,.35)" strokeWidth="1.5" />
      </g>
      <circle cx="150" cy="150" r="146" fill={`url(#${id}g)`} mask={`url(#${id}m)`} />
      <circle cx="150" cy="150" r="145" fill="none" stroke="rgba(0,0,0,.45)" strokeWidth="2" />
      <circle cx="150" cy="150" r="27" fill="#d9d5cb" stroke="#4a4640" strokeWidth="3" />
      {[0, 120, 240].map((a) => <rect key={a} x="146" y="128" width="8" height="12" rx="2" fill="#4a4640" transform={`rotate(${a} 150 150)`} />)}
    </svg>
  );
}

/* ---------- Lightbox ---------- */
function Lightbox({ items, index, onClose, onNav }) {
  const ref = useRef(null);
  useEffect(() => {
    const key = (e) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") onNav(1); if (e.key === "ArrowLeft") onNav(-1); };
    const stop = (e) => e.preventDefault();
    const el = ref.current;
    addEventListener("keydown", key);
    el.addEventListener("wheel", stop, { passive: false });
    el.addEventListener("touchmove", stop, { passive: false });
    return () => { removeEventListener("keydown", key); el.removeEventListener("wheel", stop); el.removeEventListener("touchmove", stop); };
  }, [onClose, onNav]);
  const it = items[index];
  return createPortal(
    <div ref={ref} data-lenis-prevent className="mfl" role="dialog" aria-modal="true" aria-label="Foto kenangan" onClick={onClose}>
      <button className="mfl-x" aria-label="Tutup" onClick={onClose}><X size={22} /></button>
      <button className="mfl-n mfl-p" aria-label="Sebelumnya" onClick={(e) => { e.stopPropagation(); onNav(-1); }}><ChevronLeft size={26} /></button>
      <button className="mfl-n mfl-r" aria-label="Berikutnya" onClick={(e) => { e.stopPropagation(); onNav(1); }}><ChevronRight size={26} /></button>
      <figure className="mfl-frame" key={index} onClick={(e) => e.stopPropagation()}>
        <img src={it.src} alt={it.alt || it.caption || ""} />
        <figcaption>
          <b>{String(index + 1).padStart(2, "0")}</b>
          <span>{it.caption || "VISTARA · 35MM"}</span>
          <i>{index + 1} / {items.length}</i>
        </figcaption>
      </figure>
    </div>,
    document.body,
  );
}

/* ---------- Komponen utama ---------- */
export default function MemoryFilm() {
  const sec = useRef(null), stage = useRef(null), cam = useRef(null), world = useRef(null);
  const reelA = useRef(null), reelB = useRef(null), bgText = useRef(null), hud = useRef(null), bar = useRef(null), hint = useRef(null);
  const [size, setSize] = useState(null), [open, setOpen] = useState(-1);
  const items = useMemo(() => MEMORIES.map((m, i) => ({ ...m, src: m.src || placeholder(i) })), []);
  const N = items.length;

  useEffect(() => {
    const el = stage.current;
    let t;
    const m = () => {
      const w = el.clientWidth, h = el.clientHeight;
      setSize((s) => (s && Math.abs(s.w - w) < 2 && Math.abs(s.h - h) / s.h < 0.12 ? s : { w, h }));
    };
    m();
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(m, 180); });
    ro.observe(el);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, []);

  const geo = useMemo(() => (size && size.w > 0 ? build(size.w, size.h, N + 1) : null), [size, N]);

  useLayoutEffect(() => {
    if (!geo) return;
    const segs = [...world.current.querySelectorAll(".mf-seg")];
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const travel = Math.max(0, geo.worldW - geo.W);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      segs.forEach((s) => { s.style.setProperty("--p", 1); s.style.setProperty("--f", 0); });
      sec.current.classList.add("mf-static");
      return () => sec.current && sec.current.classList.remove("mf-static");
    }
    const last = segs.map(() => -1);
    let lastHud = -2;
    const render = (p) => {
      const x = -p * travel;
      world.current.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      cam.current.style.transform = `rotateX(${(4 + 3 * Math.sin(p * Math.PI * 2)).toFixed(2)}deg) rotateY(${(-10 + 16 * p).toFixed(2)}deg)`;
      const spin = (-(p * travel) / geo.R) * 57.2958;
      reelA.current.style.transform = `rotate(${spin.toFixed(1)}deg)`;
      reelA.current.style.setProperty("--w", (1 - 0.45 * clamp(p / 0.3, 0, 1)).toFixed(3));
      reelB.current.style.transform = `rotate(${(spin * 0.8).toFixed(1)}deg)`;
      reelB.current.style.setProperty("--w", (0.35 + 0.65 * clamp((p - 0.6) / 0.4, 0, 1)).toFixed(3));
      bgText.current.style.transform = `translate3d(${(-p * geo.W * 0.35).toFixed(1)}px,-50%,0)`;
      bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      hint.current.style.opacity = clamp(1 - p * 14, 0, 1);
      let best = 0, bd = 1e9;
      segs.forEach((el, i) => {
        const sx = geo.frames[i].cx + x;
        const t = clamp((geo.W * 1.02 - sx) / (geo.W * 0.42), 0, 1), e = t * t * (3 - 2 * t);
        if (e !== last[i] && (Math.abs(e - last[i]) > 0.004 || e === 0 || e === 1)) {
          el.style.setProperty("--p", e.toFixed(3));
          el.style.setProperty("--f", (4 * e * (1 - e)).toFixed(3));
          last[i] = e;
        }
        const d = Math.abs(sx - geo.W / 2);
        if (d < bd) { bd = d; best = i; }
      });
      const no = Math.min(best + 1, N);
      if (no !== lastHud) { lastHud = no; hud.current.textContent = `FRAME ${String(no).padStart(2, "0")} / ${String(N).padStart(2, "0")}`; }
    };
    const state = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.to(state, {
        p: 1, ease: "none", onUpdate: () => render(state.p),
        scrollTrigger: { trigger: sec.current, start: "top top", end: "+=" + Math.round(Math.max(travel * 0.9, geo.H)), pin: true, scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true },
      });
    }, sec);
    render(0);
    return () => ctx.revert();
  }, [geo, N]);

  const closeBox = useMemo(() => () => setOpen(-1), []);
  const nav = useMemo(() => (d) => setOpen((i) => (i < 0 ? i : (i + d + N) % N)), [N]);

  return (
    <div className="mf-wrap">
    <section id="jejak" className="mf" ref={sec} aria-label="Perjalanan kami: film kenangan angkatan">
      <div className="mf-stage" ref={stage}>
        <div className="mf-bgtext" ref={bgText} aria-hidden="true">VISTARA · MAZI GIA PANTA · 2026</div>
        <div className="mf-cam" ref={cam}>
          {geo && (
            <div className="mf-world" ref={world} style={{ width: geo.worldW, "--S": geo.S + "px" }}>
              <svg className="mf-strip" width={geo.worldW} height={geo.H} aria-hidden="true">
                <path d={geo.body} fill="#0a0807" />
                <path d={geo.topEdge} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="1.5" />
                <path d={geo.botEdge} fill="none" stroke="rgba(0,0,0,.9)" strokeWidth="2" />
                {[geo.p1, geo.p2].map((d, k) => (
                  <path key={k} d={d} fill="none" stroke="#0d0a09" strokeWidth={geo.hole.h} strokeDasharray={`${geo.hole.w} ${geo.hole.pitch - geo.hole.w}`} />
                ))}
              </svg>
              {geo.frames.map((f, i) => {
                const end = i === N, it = items[i];
                return (
                  <div key={i} className="mf-seg" style={{ left: f.cx - geo.pitch / 2, top: f.cy - geo.S / 2, width: geo.pitch, height: geo.S, transform: `rotate(${f.ang.toFixed(2)}deg)` }}>
                    <span className="mf-edge mf-et">{end ? "END OF ROLL" : `VISTARA 400 ▸ ${i + 1}`}</span>
                    <span className="mf-edge mf-eb">{end ? "■" : `▶ ${i + 1}A`}</span>
                    {end ? (
                      <div className="mf-card mf-end" style={{ left: (geo.pitch - geo.fw) / 2, top: (geo.S - geo.fh) / 2, width: geo.fw, height: geo.fh }}>
                        <div className="mf-img"><b>VST</b><small>MAZI GIA PANTA</small><em>Cerita kita belum selesai.</em></div>
                      </div>
                    ) : (
                      <>
                        <button className="mf-card" style={{ left: (geo.pitch - geo.fw) / 2, top: (geo.S - geo.fh) / 2, width: geo.fw, height: geo.fh }} onClick={() => setOpen(i)} aria-label={`Buka foto ${i + 1}${it.caption ? ": " + it.caption : ""}`}>
                          <span className="mf-img"><img src={it.src} alt={it.alt || ""} loading="lazy" decoding="async" draggable="false" /></span>
                          <i className="mf-lk" />
                          <span className="mf-no">{String(i + 1).padStart(2, "0")}</span>
                        </button>
                        {it.caption && <span className="mf-cap">{it.caption}</span>}
                      </>
                    )}
                  </div>
                );
              })}
              <Reel id="mfa" reelRef={reelA} style={{ left: geo.rx - geo.R * 1.0274, top: geo.ry - geo.R * 1.0274, width: geo.R * 2.0548, height: geo.R * 2.0548 }} />
              <Reel id="mfb" reelRef={reelB} style={{ left: geo.endX - geo.Rs * 1.0274, top: geo.sy - geo.Rs * 1.0274, width: geo.Rs * 2.0548, height: geo.Rs * 2.0548 }} />
            </div>
          )}
        </div>

        <div className="mf-hud mf-title"><small>35MM · ARSIP VISTARA</small><h2>Perjalanan <em>kami</em></h2></div>
        <div className="mf-hud mf-count" ref={hud}>FRAME 00 / {String(N).padStart(2, "0")}</div>
        <div className="mf-hud mf-hint" ref={hint}>Scroll untuk memutar film ↓</div>
        <div className="mf-vig" /><div className="mf-flk" /><div className="mf-grain" /><i className="mf-scr" /><i className="mf-scr s2" />
        <div className="mf-track"><i ref={bar} /></div>
      </div>
      {open >= 0 && <Lightbox items={items} index={open} onClose={closeBox} onNav={nav} />}
    </section>
    </div>
  );
}