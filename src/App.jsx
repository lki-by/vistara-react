import {
  useState,
  useEffect,
  useRef,
  useCallback,
  lazy,
  Suspense,
  createElement as h,
  Fragment,
} from "react";
import * as Lucide from "lucide-react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LOGO from "./assets/logo.webp";
import PHOTO from "./assets/photo.webp";
import DELFA_PHOTO from "./assets/delfa-tamerawan.png";
import "./App.css";
import { supabase } from "./supabase";
import { STAT_KEYS, demoProfile, DEMO_TESTI } from "./profileData";

let lenisInst = null;
const AdminDashboard = lazy(() => import("./admin/AdminDashboard.jsx"));
const MemoryFilm = lazy(() => import("./MemoryFilm.jsx"));
const AlumniAtlas = lazy(() => import("./components/AlumniAtlas.jsx"));
const YearbookLanding = lazy(() => import("./yearbook/YearbookLanding.jsx"));
const YearbookReader = lazy(() => import("./yearbook/YearbookReader.jsx"));

const QU = [
  "Untuk teman-teman, VISTARA is family.",
  "Live it, love it, learn.",
  "Kita mulai bareng, kita bersinar bareng.",
  "Angkatan ini bukan sekadar nama.",
  "Terima kasih sudah jadi rumah.",
  "Mimpi besar dimulai dari kelas kecil kita.",
  "Satu angkatan, satu cerita.",
  "Sampai bintang terakhir.",
];
const ROLES = [
  "Ketua Angkatan",
  "Wakil Ketua",
  "Sekretaris",
  "Bendahara",
  "Humas",
  "Kreatif",
  "Dokumentasi",
  "Acara",
];
const MEMBERS = Array.from({ length: 20 }, (_, i) => ({
  name: i === 0 ? "M.Delfa Tamerawan" : "Alby Nizam Pradana",
  role: ROLES[i] || "Anggota VISTARA",
  quote: QU[i % QU.length],
  photo: i === 0 ? DELFA_PHOTO : PHOTO,
}));
const MENU = [
  ["Beranda", "top", "House", "⌂"],
  ["Tentang", "about", "Sparkles", "✦"],
  ["Semboyan", "semboyan", "Infinity", "∞"],
  ["Anggota", "anggota", "Users", "☻"],
  ["Jejak", "jejak", "Route", "➜"],
  ["Persebaran", "persebaran", "Compass", "⌖"],
  ["Yearbook", "/yearbook", "BookOpen", "📖"],
];

function Reveal({ children, d = 0 }) {
  const r = useRef(),
    [s, S] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          S(true);
          o.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    o.observe(r.current);
    return () => o.disconnect();
  }, []);
  return h(
    "div",
    {
      ref: r,
      className: "rv" + (s ? " in" : ""),
      style: { transitionDelay: d + "ms" },
    },
    children,
  );
}

function Ic({ n, s = 20, f = null }) {
  const C = Lucide[n];
  return C ? h(C, { size: s, strokeWidth: 1.8, "aria-hidden": true }) : f;
}
function Stars({ dens = 1 }) {
  const r = useRef();
  useEffect(() => {
    const c = r.current,
      x = c.getContext("2d"),
      dp = Math.min(devicePixelRatio || 1, 2);
    let w,
      H,
      D = [],
      S = [],
      M = [],
      SH = [],
      B = [],
      id,
      vis = true,
      m = { x: -999, y: -999 };
    const rs = () => {
      w = c.offsetWidth;
      H = c.offsetHeight;
      c.width = w * dp;
      c.height = H * dp;
      x.setTransform(dp, 0, 0, dp, 0, 0);
      const n = Math.min(90, (((w * H) / 17000) * dens) | 0),
        R = Math.random;
      D = Array.from({ length: n }, () => ({
        x: R() * w,
        y: R() * H,
        vx: (R() - 0.5) * 0.3,
        vy: -R() * 0.45 - 0.08,
        r: R() * 1.8 + 0.5,
      }));
      S = Array.from({ length: Math.max(6, (n / 5) | 0) }, () => ({
        x: R() * w,
        y: R() * H,
        s: R() * 7 + 4,
        p: R() * 6,
        sp: 0.02 + R() * 0.03,
        c: R() < 0.25 ? "246,227,191" : "219,181,129",
      }));
      M = Array.from({ length: Math.max(4, (n / 9) | 0) }, () => ({
        x: R() * w,
        y: R() * H,
        s: R() * 9 + 6,
        a: R() * 6,
        va: (R() - 0.5) * 0.03,
        vy: -R() * 0.25 - 0.05,
        c: R() < 0.5 ? "219,181,129" : "176,84,100",
      }));
    };
    const spk = (px, py, s) => {
      x.beginPath();
      x.moveTo(px, py - s);
      x.quadraticCurveTo(px, py, px + s, py);
      x.quadraticCurveTo(px, py, px, py + s);
      x.quadraticCurveTo(px, py, px - s, py);
      x.quadraticCurveTo(px, py, px, py - s);
      x.fill();
    };
    const pm = (e) => {
        const b = c.getBoundingClientRect();
        m.x = e.clientX - b.left;
        m.y = e.clientY - b.top;
      },
      pd = (e) => {
        const b = c.getBoundingClientRect(),
          px = e.clientX - b.left,
          py = e.clientY - b.top;
        if (px < 0 || py < 0 || px > b.width || py > b.height) return;
        for (let k = 0; k < 18; k++) {
          const a = Math.random() * 6.28,
            v = Math.random() * 3 + 1;
          B.push({
            x: px,
            y: py,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            l: 1,
          });
        }
      };
    rs();
    addEventListener("resize", rs);
    addEventListener("pointermove", pm);
    addEventListener("pointerdown", pd);
    const io = new IntersectionObserver(([e]) => {
      vis = e.isIntersecting;
    });
    io.observe(c);
    const L = () => {
      id = requestAnimationFrame(L);
      if (!vis) return;
      x.clearRect(0, 0, w, H);
      D.forEach((p, i) => {
        const dx = p.x - m.x,
          dy = p.y - m.y,
          d = Math.hypot(dx, dy);
        if (d < 120 && d > 0) {
          const f = (120 - d) / 120;
          p.x += (dx / d) * f * 2.4;
          p.y += (dy / d) * f * 2.4;
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -5) {
          p.y = H + 5;
          p.x = Math.random() * w;
        }
        if (p.x < -5) p.x = w + 5;
        if (p.x > w + 5) p.x = -5;
        x.fillStyle = "rgba(219,181,129,.14)";
        x.beginPath();
        x.arc(p.x, p.y, p.r * 3, 0, 7);
        x.fill();
        x.fillStyle = "rgba(246,227,191,.85)";
        x.beginPath();
        x.arc(p.x, p.y, p.r, 0, 7);
        x.fill();
        for (let j = i + 1; j < D.length; j++) {
          const q = D[j],
            e = Math.hypot(p.x - q.x, p.y - q.y);
          if (e < 105) {
            x.strokeStyle = "rgba(219,181,129," + (0.2 - e / 600) + ")";
            x.beginPath();
            x.moveTo(p.x, p.y);
            x.lineTo(q.x, q.y);
            x.stroke();
          }
        }
        if (d < 150) {
          x.strokeStyle = "rgba(246,227,191," + (0.5 - d / 320) + ")";
          x.beginPath();
          x.moveTo(p.x, p.y);
          x.lineTo(m.x, m.y);
          x.stroke();
        }
      });
      S.forEach((p) => {
        p.p += p.sp;
        p.y -= 0.08;
        if (p.y < -10) p.y = H + 10;
        const a = (Math.sin(p.p) + 1) / 2;
        x.fillStyle = "rgba(" + p.c + "," + a * 0.95 + ")";
        spk(p.x, p.y, p.s * (0.4 + a * 0.6));
      });
      M.forEach((p) => {
        p.a += p.va;
        p.y += p.vy;
        if (p.y < -20) {
          p.y = H + 20;
          p.x = Math.random() * w;
        }
        x.save();
        x.translate(p.x, p.y);
        x.scale(Math.cos(p.a), 1);
        x.strokeStyle = "rgba(" + p.c + ",.45)";
        x.lineWidth = 1.2;
        x.beginPath();
        x.moveTo(0, -p.s * 1.4);
        x.lineTo(p.s * 0.8, 0);
        x.lineTo(0, p.s * 1.4);
        x.lineTo(-p.s * 0.8, 0);
        x.closePath();
        x.stroke();
        x.restore();
      });
      if (Math.random() < 0.007)
        SH.push({
          x: Math.random() * w + w * 0.2,
          y: Math.random() * H * 0.4,
          vx: -(7 + Math.random() * 5),
          vy: 3 + Math.random() * 3,
          l: 1,
        });
      SH = SH.filter((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.l -= 0.016;
        const g = x.createLinearGradient(
          s.x,
          s.y,
          s.x - s.vx * 7,
          s.y - s.vy * 7,
        );
        g.addColorStop(0, "rgba(255,240,205," + s.l + ")");
        g.addColorStop(1, "rgba(219,181,129,0)");
        x.strokeStyle = g;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(s.x, s.y);
        x.lineTo(s.x - s.vx * 7, s.y - s.vy * 7);
        x.stroke();
        return s.l > 0;
      });
      B = B.filter((b) => {
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy = b.vy * 0.96 + 0.05;
        b.l -= 0.018;
        x.fillStyle = "rgba(246,227,191," + b.l + ")";
        spk(b.x, b.y, 3 + b.l * 3);
        return b.l > 0;
      });
    };
    L();
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      removeEventListener("resize", rs);
      removeEventListener("pointermove", pm);
      removeEventListener("pointerdown", pd);
    };
  }, []);
  return h("canvas", { ref: r, className: "pc" });
}
function Slogan() {
  const r = useRef(),
    [p, setP] = useState(0.5);
  useEffect(() => {
    const f = () => {
      const b = r.current.getBoundingClientRect();
      setP(
        Math.min(
          1,
          Math.max(0, (innerHeight - b.top) / (innerHeight + b.height)),
        ),
      );
    };
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return h(
    "section",
    { id: "semboyan", className: "slo", ref: r },
    h(Stars, { dens: 0.8 }),
    h(
      "div",
      { style: { position: "relative", zIndex: 2 } },
      h(
        Reveal,
        null,
        h(
          "p",
          {
            className: "lead",
            style: { margin: "0 auto 20px", textAlign: "center" },
          },
          "Semboyan angkatan kami",
        ),
      ),
      ["MAZI", "GIA", "PANTA"].map((l, i) =>
        h(
          "div",
          {
            key: l,
            className: "sw" + (i == 1 ? " fill" : ""),
            style: {
              transform:
                "translateX(" + (p - 0.5) * (i % 2 ? -1 : 1) * 26 + "vw)",
            },
          },
          h("span", null, l),
        ),
      ),
      h(
        Reveal,
        null,
        h(
          "p",
          { className: "mean" },
          h("b", null, "Μαζί για πάντα"),
          " (Mazi Gia Panta) berarti bersama untuk selamanya.",
        ),
      ),
    ),
  );
}
function Count({ to, suffix = "" }) {
  const r = useRef(),
    [n, N] = useState(0);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      let t = 0;
      const f = () => {
        t += 1 / 50;
        N(Math.round(to * Math.min(t, 1)));
        if (t < 1) requestAnimationFrame(f);
      };
      f();
    });
    o.observe(r.current);
    return () => o.disconnect();
  }, []);
  return h("b", { ref: r }, n + suffix);
}

function Card({ m, i, onOpen }) {
  const mv = (e) => {
    const b = e.currentTarget.getBoundingClientRect(),
      px = (e.clientX - b.left) / b.width - 0.5,
      py = (e.clientY - b.top) / b.height - 0.5;
    e.currentTarget.style.setProperty("--ry", px * 14 + "deg");
    e.currentTarget.style.setProperty("--rx", -py * 14 + "deg");
  };
  const lv = (e) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };
  return h(
    Reveal,
    { d: (i % 4) * 90 },
    h(
      "div",
      {
        className: "c",
        onMouseMove: mv,
        onMouseLeave: lv,
        onClick: () => onOpen(m, i),
        tabIndex: 0,
        onKeyDown: (e) => e.key === "Enter" && onOpen(m, i),
      },
      h("span", { className: "n" }, String(i + 1).padStart(2, "0")),
      h("img", { className: "p", src: m.photo || PHOTO, alt: m.name }),
      h(
        "div",
        { className: "t" },
        h("b", null, m.name),
        h("small", null, m.role),
      ),
    ),
  );
}

function Divider() {
  return h(
    "div",
    { className: "dv", "aria-hidden": true },
    h("i", { className: "l" }),
    h("b", null, h(Ic, { n: "Gem", s: 15, f: "◆" })),
    h("i", { className: "l r" }),
  );
}
function Typer({ t }) {
  const [s, S] = useState("");
  useEffect(() => {
    S("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      S(t.slice(0, i));
      if (i >= t.length) clearInterval(id);
    }, 38);
    return () => clearInterval(id);
  }, [t]);
  return h("span", null, s, h("i", { className: "cur" }));
}
function Showcase({ members }) {
  const [i, setI] = useState(0),
    [dir, setDir] = useState(1),
    tx = useRef(0),
    N = members.length;
  const [ph, setPh] = useState(() => {
      try {
        return sessionStorage.getItem("vs") ? 3 : 0;
      } catch (e) {
        return 0;
      }
    }),
    sec = useRef();
  useEffect(() => {
    if (ph) return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          o.disconnect();
          setPh(1);
          setTimeout(() => setPh(2), 3000);
          setTimeout(() => {
            setPh(3);
            try {
              sessionStorage.setItem("vs", "1");
            } catch (e) {}
          }, 4100);
        }
      },
      { threshold: 0.55 },
    );
    o.observe(sec.current);
    return () => o.disconnect();
  }, []);
  const go = (d) => {
    setDir(d);
    setI((v) => (v + d + N) % N);
  };
  useEffect(() => {
    const k = (e) => {
      const r = document.getElementById("anggota").getBoundingClientRect();
      if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);
  const m = members[i],
    w = m.name.split(" "),
    f = w[0],
    rest = w.slice(1).join(" ");
  return h(
    "section",
    {
      id: "anggota",
      ref: sec,
      className: "sc2",
      onTouchStart: (e) => {
        tx.current = e.touches[0].clientX;
      },
      onTouchEnd: (e) => {
        const d = e.changedTouches[0].clientX - tx.current;
        if (Math.abs(d) > 50) go(d < 0 ? 1 : -1);
      },
    },
    h(Stars, { dens: 0.9 }),
    h("div", { className: "deco" }, h("img", { src: LOGO, alt: "" })),
    ph < 3 &&
      h(
        "div",
        { className: "si" + (ph === 0 ? " w" : ph === 2 ? " out" : "") },
        h(Stars, { dens: 0.7 }),
        h(
          "div",
          { className: "ld" },
          h("i", { className: "o1" }),
          h("i", { className: "o2" }),
          h("div", { className: "orbit" }, h("b")),
          h(
            "div",
            { className: "spin" },
            h("img", { src: LOGO, alt: "VISTARA" }),
          ),
        ),
        h(
          "div",
          { className: "sk" },
          "ANGKATAN"
            .split("")
            .map((c, k) =>
              h(
                "span",
                { key: k, style: { animationDelay: 0.3 + k * 0.07 + "s" } },
                c,
              ),
            ),
        ),
        h(
          "div",
          { className: "sv" },
          "VISTARA"
            .split("")
            .map((c, k) =>
              h(
                "span",
                { key: k, style: { animationDelay: 0.9 + k * 0.1 + "s" } },
                c,
              ),
            ),
        ),
        h(
          "p",
          { className: "ss" },
          "20 wajah · satu keluarga · MAZI GIA PANTA",
        ),
      ),
    ph >= 2 &&
      h(
        Fragment,
        null,
        h("div", { className: "ph2" }, "Anggota Angkatan VISTARA"),
        h("div", { key: "a" + i, className: "fn d" + dir }, f.toUpperCase()),
        h("div", { key: "b" + i, className: "ln d" + dir }, rest.toUpperCase()),
        h("img", {
          key: "p" + i,
          className: "sp d" + dir,
          src: m.photo || PHOTO,
          alt: m.name,
        }),
        h(
          "div",
          { className: "cnt" },
          h("small", null, "Anggota"),
          h(
            "div",
            { className: "num" },
            h("b", null, String(i + 1).padStart(2, "0")),
            " / " + N,
          ),
          h(
            "div",
            { className: "pr" },
            h("i", { style: { width: ((i + 1) / N) * 100 + "%" } }),
          ),
          h("small", null, m.role),
          h(
            "div",
            { className: "ar" },
            h(
              "button",
              { onClick: () => go(-1), "aria-label": "Sebelumnya" },
              h(Ic, { n: "ChevronLeft", s: 18, f: "←" }),
            ),
            h(
              "button",
              { onClick: () => go(1), "aria-label": "Berikutnya" },
              h(Ic, { n: "ChevronRight", s: 18, f: "→" }),
            ),
          ),
          h("small", { className: "hint" }, "Geser untuk anggota lain"),
        ),
        h(
          "div",
          { className: "inf" },
          h("small", null, m.role + " / VISTARA"),
          h("h4", null, "Angkatan VISTARA 2026"),
          h("div", { className: "ln2" }),
          h("p", null, "Satu dari 20 orang yang membuat angkatan ini hidup."),
        ),
        h(
          "a",
          {
            className: "prof",
            href: "#/anggota/" + encodeURIComponent(m.id),
            onClick: (e) => {
              e.preventDefault();
              e.stopPropagation();
              location.hash = "/anggota/" + encodeURIComponent(m.id);
            },
          },
          h("span", { className: "pa" }, h("img", { src: m.photo || PHOTO, alt: "" })),
          h(
            "span",
            { className: "pt2" },
            h("small", null, "Profil lengkap"),
            h("b", null, "Lihat detail " + (m.nickname || w[0])),
          ),
          h("span", { className: "pg" }, h(Ic, { n: "ArrowUpRight", s: 20 })),
        ),
        h(
          "div",
          { className: "ks" },
          h("small", null, h(Ic, { n: "Quote", s: 12 }), " Kesan & Pesan"),
          h("p", null, h(Typer, { t: m.quote })),
        ),
      ),
  );
}
function Nav({ act, out }) {
  const [sc, setSc] = useState(false),
    [o, setO] = useState(false),
    [pg, setPg] = useState(0),
    [pl, setPl] = useState({ l: 0, w: 0 }),
    refs = useRef({});
  useEffect(() => {
    const f = () => {
      setSc(scrollY > 40);
      const d = document.documentElement;
      setPg(Math.min(1, scrollY / (d.scrollHeight - innerHeight || 1)));
    };
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    const mv = () => {
      const e = refs.current[act];
      if (e) setPl({ l: e.offsetLeft, w: e.offsetWidth });
    };
    mv();
    const t = setTimeout(mv, 400);
    addEventListener("resize", mv);
    return () => {
      clearTimeout(t);
      removeEventListener("resize", mv);
    };
  }, [act, out]);
  return h(
    Fragment,
    null,
    h(
      "header",
      { className: "nv" + (sc ? " sc" : "") + (out ? " go" : "") },
      h("div", {
        className: "nprog",
        style: { transform: "scaleX(" + pg + ")" },
      }),
      h(
        "a",
        { className: "nlogo", href: "#top", onClick: () => setO(false) },
        h("img", { src: LOGO, alt: "VISTARA" }),
        h("span", null, "VISTARA"),
      ),
      h(
        "div",
        { className: "nlinks", role: "navigation" },
        h("i", {
          className: "pill",
          style: { transform: "translateX(" + pl.l + "px)", width: pl.w },
        }),
        MENU.map(([n, id, ic, gl]) =>
          h(
            "a",
            {
              key: id,
              href: "#" + id,
              ref: (e) => {
                refs.current[id] = e;
              },
              className: act === id ? "on" : "",
            },
            h(Ic, { n: ic, s: 16, f: gl }),
            h("span", null, n),
          ),
        ),
      ),
      h(
        "button",
        {
          className: "nbg" + (o ? " x" : ""),
          "aria-label": "Menu",
          onClick: () => setO(!o),
        },
        h("i"),
        h("i"),
        h("i"),
      ),
    ),
    h(
      "div",
      { className: "nmob" + (o ? " o" : "") },
      MENU.map(([n, id, ic, gl], k) =>
        h(
          "a",
          {
            key: id,
            href: "#" + id,
            style: { transitionDelay: o ? k * 70 + 250 + "ms" : "0ms" },
            onClick: () => setO(false),
          },
          h(Ic, { n: ic, s: 28, f: gl }),
          n,
        ),
      ),
      h("p", null, "MAZI GIA PANTA · Bersama untuk selamanya"),
    ),
  );
}
function App({ members }) {
  const [sc, setSc] = useState(false),
    [o, setO] = useState(false),
    [sel, setSel] = useState(null),
    [g, setG] = useState({ x: -999, y: -999 }),
    [top, setTop] = useState(false);
  useEffect(() => {
    const f = () => {
        setSc(scrollY > 40);
        setTop(scrollY > 700);
      },
      m = (e) => setG({ x: e.clientX, y: e.clientY });
    addEventListener("scroll", f);
    addEventListener("pointermove", m);
    return () => {
      removeEventListener("scroll", f);
      removeEventListener("pointermove", m);
    };
  }, []);
  const [act, setAct] = useState("top"),
    [out, setOut] = useState(false),
    [done, setDone] = useState(false),
    [pr, setPr] = useState(0);
  useEffect(() => {
    document.body.style.overflow = sel || !done ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sel, done]);
  useEffect(() => {
    const f = () => {
      let a = "top";
      MENU.forEach(([, id]) => {
        const e = document.getElementById(id);
        if (e && e.getBoundingClientRect().top < innerHeight * 0.5) a = id;
      });
      setAct(a);
    };
    addEventListener("scroll", f);
    return () => removeEventListener("scroll", f);
  }, []);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("vz")) {
        setPr(1);
        setOut(true);
        setDone(true);
        return;
      }
    } catch (e) {}
    let n = 0,
      fin = false,
      raf,
      v = 0;
    const T = 3,
      bump = () => {
        n = Math.min(T, n + 1);
      };
    [LOGO, PHOTO, DELFA_PHOTO].forEach((s) => {
      const im = new Image();
      im.onload = im.onerror = bump;
      im.src = s;
    });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(bump);
    const fb = setTimeout(() => {
        n = T;
      }, 6000),
      t0 = performance.now();
    const tick = () => {
      const tg = Math.min((performance.now() - t0) / 2600, n / T);
      v += (tg - v) * 0.12 + (tg > v ? 0.0015 : 0);
      if (v > tg) v = tg;
      setPr(v);
      if (v > 0.995 && n >= T) {
        setPr(1);
        if (!fin) {
          fin = true;
          setTimeout(() => setOut(true), 350);
          setTimeout(() => {
            setDone(true);
            try {
              sessionStorage.setItem("vz", "1");
            } catch (e) {}
          }, 1500);
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fb);
    };
  }, []);
  const T = "VISTARA".split("");
  const mq = [...Array(2)].map((_, k) =>
    h(
      "div",
      { key: k },
      ...[
        "MAZI GIA PANTA",
        "VISTARA",
        "Satu Angkatan",
        "Bersama untuk selamanya",
        "Bersinar Selamanya",
      ].flatMap((t, j) => [t, h("i", { key: j }, "◆")]),
    ),
  );
  return h(
    "div",
    null,
    h("div", { className: "glow", style: { left: g.x, top: g.y } }),
    !done &&
      h(
        "div",
        { className: "intro" + (out ? " out" : "") },
        h(Stars, { dens: 0.7 }),
        h(
          "div",
          { className: "ld" },
          h("i", { className: "o1" }),
          h("i", { className: "o2" }),
          h("div", { className: "orbit" }, h("b")),
          h(
            "div",
            { className: "spin" },
            h("img", { src: LOGO, alt: "VISTARA" }),
          ),
        ),
        h("div", { className: "pcnt" }, Math.round(pr * 100) + "%"),
        h(
          "div",
          { className: "pbar" },
          h("i", { style: { width: pr * 100 + "%" } }),
        ),
        h(
          "p",
          { className: "ls" },
          pr < 0.4
            ? "Memuat aset VISTARA…"
            : pr < 0.85
              ? "Menyiapkan animasi…"
              : "Hampir siap, MAZI GIA PANTA",
        ),
      ),
    h(Nav, { act, out }),
    h(
      "header",
      { id: "top", className: "hero" + (out ? " go" : "") },
      h(Stars, { dens: 1.4 }),
      h(
        "div",
        { className: "in" },
        h(
          "div",
          { className: "lg" },
          h("img", { src: LOGO, alt: "Logo VISTARA" }),
        ),
        h(
          "h1",
          { className: "ttl" },
          T.map((l, i) =>
            h(
              "span",
              { key: i, style: { animationDelay: 0.5 + i * 0.09 + "s" } },
              l,
            ),
          ),
        ),
        h("p", { className: "sub slg" }, "MAZI GIA PANTA"),
        h("p", { className: "tr" }, "Bersama untuk selamanya"),
        h(
          "div",
          { className: "btns" },
          h(
            "a",
            { className: "b b1", href: "#anggota" },
            h(Ic, { n: "Users", s: 18 }),
            "Kenali kami",
          ),
          h(
            "a",
            { className: "b b2", href: "#semboyan" },
            h(Ic, { n: "Sparkles", s: 18 }),
            "Semboyan kami",
          ),
        ),
      ),
    ),
    h(
      "section",
      { id: "about", className: "about-page" },
      h(
        "div",
        { className: "about-orbit", "aria-hidden": true },
        h("img", { src: LOGO, alt: "" }),
      ),
      h(
        "div",
        { className: "wrap ab-wrap" },
        h(
          "div",
          { className: "ab-topline" },
          h("span", null, "VISTARA"),
          h("span", { className: "ab-rule" }),
          h("span", null, "TENTANG KAMI"),
        ),
        h(
          "div",
          { className: "ab-layout" },
        h(
          Reveal,
          null,
          h(
            "div",
            { className: "ab-copy" },
            h("p", { className: "ab-index" }, "01 — IDENTITAS"),
            h(
              "h2",
              { className: "ab-title" },
              "Kami bukan sekadar angkatan. ",
              h("em", null, "Kami VISTARA."),
            ),
            h(
              "p",
              { className: "lead ab-lead" },
              "VISTARA berarti pandangan luas ke depan. Dua puluh orang dengan karakter berbeda, berjalan ke arah yang sama: tumbuh, saling menjaga, dan meninggalkan jejak di sekolah ini.",
            ),
          ),
        ),
        h(
          Reveal,
          { d: 200 },
          h(
            "div",
            { className: "st" },
            h(
              "div",
              { className: "sx sx-main" },
              h(
                "div",
                { className: "sx-head" },
                h("span", { className: "sx-index" }, "01"),
                h(Ic, { n: "Users", s: 19 }),
              ),
              h(
                "div",
                { className: "sx-value" },
                h(Count, { to: 20 }),
                h("span", null, "Anggota"),
              ),
            ),
            h(
              "div",
              { className: "sx" },
              h(
                "div",
                { className: "sx-head" },
                h("span", { className: "sx-index" }, "02"),
                h(Ic, { n: "Heart", s: 19 }),
              ),
              h(
                "div",
                { className: "sx-value" },
                h(Count, { to: 1 }),
                h("span", null, "Keluarga besar"),
              ),
            ),
            h(
              "div",
              { className: "sx" },
              h(
                "div",
                { className: "sx-head" },
                h("span", { className: "sx-index" }, "03"),
                h(Ic, { n: "Flame", s: 19 }),
              ),
              h(
                "div",
                { className: "sx-value" },
                h(Count, { to: 100, suffix: "%" }),
                h("span", null, "Kompak"),
              ),
            ),
          ),
        ),
        ),
      ),
    ),
    h(Slogan),
    h(
      "section",
      { id: "nilai", className: "vals" },
      h(
        "div",
        { className: "wrap" },
        h(
          Reveal,
          null,
          h("h2", null, "Yang membuat kami ", h("em", null, "berbeda")),
        ),
        h(
          "div",
          { className: "vg" },
          [
            ["Visi", "Melihat jauh dan berani bermimpi besar.", "Eye"],
            ["Solid", "Berdiri bersama di setiap keadaan.", "Handshake"],
            ["Kreatif", "Selalu ada cara baru untuk bersinar.", "Palette"],
            ["Hormat", "Menghargai sekolah, guru, dan sesama.", "ShieldCheck"],
          ].map(([t, d, ic], i) =>
            h(
              Reveal,
              { key: t, d: i * 120 },
              h(
                "div",
                { className: "v" },
                h("div", { className: "vi" }, h(Ic, { n: ic, s: 26 })),
                h("h3", null, t),
                h("p", null, d),
              ),
            ),
          ),
        ),
      ),
    ),
    h(Divider),
    h(Showcase, { members }),
    h(Divider),
    h(
      Suspense,
      { fallback: h("section", { id: "jejak", style: { minHeight: "100vh", background: "#0b0807" } }) },
      h(MemoryFilm),
    ),
    h(Divider),
    h(
      Suspense,
      { fallback: h("section", { id: "persebaran", style: { minHeight: "80vh", background: "#151213" } }) },
      h(AlumniAtlas, { members }),
    ),
    h(Divider),
    h(
      "footer",
      null,
      h(Stars, { dens: 0.6 }),
      h("img", { src: LOGO, alt: "" }),
      h(
        "div",
        { className: "fq" },
        "Mazi Gia Panta — bersama untuk selamanya.",
      ),
      h("p", null, "© 2026 Angkatan VISTARA"),
      h(
        "p",
        { style: { marginTop: 10 } },
        h(
          "a",
          {
            href: "#/admin",
            style: {
              color: "var(--gold)",
              fontSize: 12,
              letterSpacing: "0.14em",
              textDecoration: "none",
              opacity: 0.75,
            },
          },
          "⚙ Admin Dashboard",
        ),
      ),
    ),
    top &&
      h(
        "button",
        {
          className: "top",
          "aria-label": "Ke atas",
          onClick: () => scrollTo({ top: 0 }),
        },
        h(Ic, { n: "ArrowUp", s: 20, f: "↑" }),
      ),
    sel &&
      h(
        "div",
        { className: "md", onClick: () => setSel(null) },
        h(
          "div",
          { className: "mb", onClick: (e) => e.stopPropagation() },
          h(
            "button",
            {
              className: "x",
              "aria-label": "Tutup",
              onClick: () => setSel(null),
            },
            "×",
          ),
          h(
            "div",
            { className: "ph" },
            h("img", { src: sel.photo || PHOTO, alt: sel.name }),
          ),
          h(
            "div",
            { className: "tx" },
            h(
              "small",
              { style: { color: "var(--gold)" } },
              "VISTARA #" + String(sel.i + 1).padStart(2, "0"),
            ),
            h("h3", null, sel.name),
            h("p", { style: { color: "var(--gold)" } }, sel.role),
            h("p", null, "“" + sel.quote + "”"),
          ),
        ),
      ),
  );
}

/* ====== HALAMAN PROFIL ANGGOTA ====== */
function Radar({ stats }) {
  const C = 150, R0 = 105, K = STAT_KEYS, N = K.length;
  const pt = (j, v) => { const a = -Math.PI / 2 + (j * 2 * Math.PI) / N; return [C + (Math.cos(a) * R0 * v) / 100, C + (Math.sin(a) * R0 * v) / 100]; };
  const poly = K.map(([k], j) => pt(j, stats[k] ?? 0).join(",")).join(" ");
  return h("svg", { viewBox: "-30 0 360 300", className: "radar" },
    [25, 50, 75, 100].map((l) => h("polygon", { key: l, points: K.map((_, j) => pt(j, l).join(",")).join(" "), className: "rg0" })),
    K.map((_, j) => h("line", { key: j, x1: C, y1: C, x2: pt(j, 100)[0], y2: pt(j, 100)[1], className: "rg0" })),
    h("polygon", { points: poly, className: "rgp" }),
    K.map(([k, , s], j) => {
      const [dx, dy] = pt(j, stats[k] ?? 0), [lx, ly] = pt(j, 130);
      return h("g", { key: k }, h("circle", { cx: dx, cy: dy, r: 4, className: "rgd" }), h("text", { x: lx, y: ly, textAnchor: "middle", dominantBaseline: "middle", className: "rgt" }, s));
    }),
  );
}

function Testi({ m }) {
  const [list, setList] = useState([]), [msg, setMsg] = useState(""), [au, setAu] = useState(""), [st, setSt] = useState("");
  const [loading, setLoading] = useState(true), [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    if (!supabase) {
      setList(DEMO_TESTI);
      setLoading(false);
      return () => { active = false; };
    }
    supabase.from("testimonials").select("id,author,message").eq("member_id", m.id).eq("approved", true).order("created_at", { ascending: false }).then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setLoadError("Gagal memuat pesan: " + error.message);
        setList([]);
      } else {
        setList(data || []);
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [m.id]);
  const send = async () => {
    const t2 = msg.trim();
    if (t2.length < 2) return setSt("Tulis dulu pesannya ya.");
    if (!supabase) return setSt("Supabase belum tersambung (mode demo).");
    setSt("Mengirim…");
    const { error } = await supabase.from("testimonials").insert({ member_id: m.id, author: au.trim() || "Anonim", message: t2 });
    if (error) setSt("Gagal kirim: " + error.message);
    else { setSt("Terkirim! Akan tampil setelah disetujui admin."); setMsg(""); }
  };
  return h("div", null,
    h("div", { className: "tf" },
      h("input", { placeholder: "Nama / Anonim (opsional)", maxLength: 40, value: au, onChange: (e) => setAu(e.target.value) }),
      h("textarea", { placeholder: "Tulis kesan, pesan, atau aib tambahan (tanpa SARA ya)…", maxLength: 280, value: msg, onChange: (e) => setMsg(e.target.value) }),
      h("button", { className: "b b1", onClick: send }, h(Ic, { n: "Send", s: 16 }), "Kirim Testimoni"),
      st && h("em", null, st)),
    list.length > 0 && h("div", { className: "tl2" }, list.map((x) => h("div", { key: x.id, className: "tc" }, h("p", null, "“" + x.message + "”"), h("small", null, "— " + x.author)))),
    loading
      ? h("p", { className: "te-empty", role: "status" }, "Memuat pesan…")
      : loadError
        ? h("p", { className: "te-empty", role: "alert" }, loadError)
        : list.length === 0 && h("p", { className: "te-empty" }, "Belum ada pesan. Jadilah yang pertama mengirim testimoni!"));
}

function Profile({ members, id }) {
  const m = members.find((x) => String(x.id) === String(id));
  const [real, setReal] = useState(false), stats = (m && m.stats) || {};
  useEffect(() => { if (lenisInst) lenisInst.scrollTo(0, { immediate: true, force: true }); else scrollTo(0, 0); }, []);
  if (!m) {
    return h("div", { className: "pf" },
      h("section", { className: "wrap bx", style: { textAlign: "center", paddingTop: 140 } },
        h("h2", null, "Anggota ", h("em", null, "tidak ditemukan")),
        h("p", { className: "lead", style: { margin: "12px auto 24px" } }, "Profil ini belum ada atau datanya masih dimuat."),
        h("a", { className: "b b1", href: "#anggota" }, "Kembali ke Angkatan")));
  }
  const rows = [["NIK", "3275" + String(m.id).padStart(4, "0") + "05200001"], ["Nama", m.name], ["Nama Panggung", m.nickname || "-"], ["TTL", m.ttl_fake || "-"], ["Status", m.status_hubungan || "-"], ["Jabatan", m.role]];
  const tilt = (e) => { const b = e.currentTarget.getBoundingClientRect(), px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5, s = e.currentTarget.style; s.setProperty("--ry", px * 10 + "deg"); s.setProperty("--rx", -py * 10 + "deg"); s.setProperty("--mx", (px + 0.5) * 100 + "%"); };
  const flat = (e) => { e.currentTarget.style.setProperty("--ry", "0deg"); e.currentTarget.style.setProperty("--rx", "0deg"); };
  return h("div", { className: "pf" },
    h(Stars, { dens: 0.8 }),
    h("header", { className: "pt" },
      h("a", { className: "bk", href: "#anggota", onClick: (e) => { e.preventDefault(); location.hash = "anggota"; } },
        h("span", { className: "bk-icon" }, h(Ic, { n: "ArrowLeft", s: 18, f: "←" })),
        h("span", null, "Angkatan"))),
    h("section", { className: "wrap ph0" },
      h("div", { className: "bgname", "aria-hidden": true }, (m.nickname || m.name).toUpperCase()),
      h("div", { className: "pcol" },
        h("div", {
          className: "frame" + (real ? " real" : ""),
          onClick: () => setReal(!real),
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setReal(!real);
            }
          },
          onMouseMove: tilt,
          onMouseLeave: flat,
          role: "button",
          tabIndex: 0,
          "aria-label": "Ganti tampilan foto " + m.name,
          "aria-pressed": real,
        },
          h("img", { className: "im a", src: m.photo, alt: m.name }),
          h("img", { className: "im b" + (m.photo_asli ? "" : " fk"), src: m.photo_asli || m.photo, alt: "Wujud asli " + m.name }),
          h("span", { className: "tag" }, real ? "WUJUD ASLI" : "MODE PENCITRAAN")),
        h("button", { className: "sw0" + (real ? " on" : ""), role: "switch", "aria-checked": real, onClick: () => setReal(!real) }, h("span", null, "Pencitraan"), h("i", null, h("b")), h("span", null, "Wujud Asli"))),
      h("div", { className: "ktp", onMouseMove: tilt, onMouseLeave: flat },
        h("div", { className: "kh" }, h("img", { src: LOGO, alt: "" }), h("div", null, h("small", null, "REPUBLIK VISTARA"), h("b", null, "KARTU TANDA ANGGOTA"))),
        rows.map(([k, v]) => h("div", { key: k, className: "kr" }, h("span", null, k), h("b", null, v))),
        h("div", { className: "kf" }, "BERLAKU SEUMUR HIDUP · MAZI GIA PANTA"))),
    h("section", { className: "wrap bx" },
      h(Reveal, null, h("h2", null, "Statistik ", h("em", null, "Kehidupan"))),
      h("div", { className: "sg" },
        h(Reveal, null, h(Radar, { stats })),
        h(Reveal, { d: 150 }, h("div", null, STAT_KEYS.map(([k, l]) => h("div", { key: k, className: "br" }, h("div", null, h("span", null, l), h(Count, { to: stats[k] ?? 0, suffix: "%" })), h("p", null, h("i", { style: { width: (stats[k] ?? 0) + "%" } }))))))),
    ),
    h("section", { className: "wrap bx" },
      h("div", { className: "tg" },
        h(Reveal, null, h("div", { className: "gl" }, h("h3", null, h(Ic, { n: "Zap", s: 20 }), " Keahlian Khusus"), (m.skills || []).map((s) => h("span", { key: s, className: "chip" }, s)))),
        h(Reveal, { d: 120 }, h("div", { className: "gl" }, h("h3", null, h(Ic, { n: "Trophy", s: 20 }), " Penghargaan Angkatan"), (m.awards || []).map((a) => h("div", { key: a, className: "aw" }, h(Ic, { n: "Award", s: 20 }), a))))),
      h(Reveal, null, h("blockquote", { className: "bq" }, h(Ic, { n: "Quote", s: 36 }), h("p", null, "“" + m.quote + "”"), h("small", null, "— KUTIPAN LEGENDARIS " + (m.nickname || m.name).toUpperCase())))),
    h("section", { className: "wrap bx" },
      h(Reveal, null, h("h2", null, "Catatan ", h("em", null, "Kriminal"))),
      h("div", { className: "dosa" }, h("span", { className: "stamp" }, "TERBUKTI"), (m.sins || []).map((s, k) => h(Reveal, { key: k, d: k * 100 }, h("div", { className: "sin" }, h("b", null, "#" + String(k + 1).padStart(2, "0")), h("p", null, s)))))),
    h("section", { className: "wrap bx" },
      h(Reveal, null, h("h2", null, "Testimoni ", h("em", null, "Warga")), h("p", { className: "lead" }, "Kirim kesan dan pesan buat " + (m.nickname || m.name) + ". Pesan tampil setelah dimoderasi.")),
      h(Testi, { m })));
}

const arr = (v) => {
  if (Array.isArray(v)) return v;
  if (typeof v === "string" && v.trim()) {
    try { const j = JSON.parse(v); if (Array.isArray(j)) return j; } catch (e) {}
    return v.replace(/^\{|\}$/g, "").split(/",\s*"|\n/).map((s) => s.replace(/^"|"$/g, "").trim()).filter(Boolean);
  }
  return [];
};
const obj = (v) => { if (v && typeof v === "object") return v; try { return JSON.parse(v) || {}; } catch (e) { return {}; } };
const norm = (r, i) => ({
  ...r,
  id: r.id ?? i + 1,
  name: r.full_name || r.name || r.nama || "Tanpa Nama",
  role: r.role || "Anggota VISTARA",
  quote: r.quote || "",
  skills: arr(r.skills),
  awards: arr(r.awards),
  sins: arr(r.sins),
  stats: obj(r.stats),
  photo: r.photo_pencitraan || PHOTO,
});
const DEMO = MEMBERS.map((m, i) => ({ ...demoProfile(i), ...m, id: i + 1 }));

function Site() {
  const [members, setMembers] = useState(DEMO), [hash, setHash] = useState(location.hash);
  useEffect(() => { const f = () => setHash(location.hash); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const loadMembers = useCallback(() => {
    if (!supabase) { console.warn("[VISTARA] Supabase belum tersambung: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum terbaca. Cek .env lalu restart npm run dev."); return; }
    supabase.from("members").select("*").then(({ data, error }) => {
      if (error) { console.error("[VISTARA] Supabase error:", error); return; }
      if (!data || !data.length) { console.warn("[VISTARA] Data kosong. Tabel members belum terisi, atau policy SELECT (RLS) belum dibuat."); return; }
      setMembers(data.slice().sort((a, b) => (a.sort ?? a.id) - (b.sort ?? b.id)).map(norm));
    });
  }, []);
  useEffect(() => { loadMembers(); }, [loadMembers]);
  const isAdmin = hash.startsWith("#/admin");
  const isYearbookRead = hash.startsWith("#/yearbook/read");
  const isYearbookLanding = !isYearbookRead && (hash === "#/yearbook" || hash.startsWith("#/yearbook?"));
  const isYearbook = isYearbookRead || isYearbookLanding;
  useEffect(() => {
    if (isAdmin || isYearbook || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisInst = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // klik link #bagian -> geser halus
    const onClick = (e) => {
      if (e.defaultPrevented) return;
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      if (id === "top" || id === "") { e.preventDefault(); lenis.scrollTo(0); return; }
      if (!/^[A-Za-z][\w-]*$/.test(id)) return;
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisInst = null;
    };
  }, [isAdmin, isYearbook]);
  const mt0 = hash.match(/^#\/anggota\/([^/?#]+)/), mt = mt0 && [mt0[0], decodeURIComponent(mt0[1])];
  useEffect(() => { if (!isAdmin && !isYearbook && !mt && hash) setTimeout(() => { const e = document.getElementById(hash.slice(1)); if (e) e.scrollIntoView(); }, 80); }, [!!mt, isAdmin, isYearbook]);
  if (isAdmin) {
    return h(
      Suspense,
      { fallback: h("div", { style: { minHeight: "100vh", display: "grid", placeItems: "center", background: "#141110", color: "#dbb581" } }, "Memuat VISTARA Admin Dashboard…") },
      h(AdminDashboard, { onMembersUpdated: loadMembers }),
    );
  }
  if (isYearbookLanding) {
    return h(
      Suspense,
      { fallback: h("div", { style: { minHeight: "100vh", display: "grid", placeItems: "center", background: "#141110", color: "#dbb581" } }, "Memuat Yearbook VISTARA…") },
      h(YearbookLanding),
    );
  }
  if (isYearbookRead) {
    return h(
      Suspense,
      { fallback: h("div", { style: { minHeight: "100vh", display: "grid", placeItems: "center", background: "#141110", color: "#dbb581" } }, "Membuka Pembaca Yearbook…") },
      h(YearbookReader, { members }),
    );
  }
  return h(Fragment, null, mt ? h(Profile, { key: mt[1], members, id: mt[1] }) : h(App, { members }));
}

export default Site;