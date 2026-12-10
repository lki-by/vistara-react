import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Hand,
  MousePointerClick,
  RotateCcw,
} from "lucide-react";
import LOGO from "../assets/logo.webp";
import YearbookBook3D from "./YearbookBook3D";
import { YEARBOOK_META } from "./yearbookConfig";
import "./YearbookLanding.css";

function FloatingParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let rafId = 0;
    let motes = [];

    const resize = () => {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(55, Math.max(22, Math.floor((width * height) / 26000)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.32 - 0.08,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02,
      }));
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, width, height);
      for (const p of motes) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;
        if (p.y < -8) {
          p.y = height + 8;
          p.x = Math.random() * width;
        }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        const alpha = 0.22 + ((Math.sin(p.phase) + 1) / 2) * 0.55;
        ctx.fillStyle = `rgba(219, 181, 129, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    tick();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="yb-particles" aria-hidden="true" />;
}

export default function YearbookLanding() {
  const [isOpening, setIsOpening] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [viewPreset, setViewPreset] = useState({ id: "angle", n: 0 });
  const [activeAngle, setActiveAngle] = useState("angle");
  const openTimerRef = useRef([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    return () => {
      openTimerRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  const handleOpenYearbook = useCallback(() => {
    if (isOpening) return;
    setIsOpening(true);
    const t1 = setTimeout(() => setFadingOut(true), 760);
    const t2 = setTimeout(() => {
      location.hash = "/yearbook/read";
    }, 1180);
    openTimerRef.current.push(t1, t2);
  }, [isOpening]);

  const handleResetView = () => {
    setActiveAngle("angle");
    setResetSignal((v) => v + 1);
  };

  const selectAngle = (id) => {
    setActiveAngle(id);
    setViewPreset((prev) => ({ id, n: prev.n + 1 }));
  };

  return (
    <div className={`yb-landing${isOpening ? " is-opening" : ""}${fadingOut ? " is-fading" : ""}`}>
      {/* Lapisan atmosfer & tekstur */}
      <div className="yb-ambient" aria-hidden="true">
        <div className="yb-orb yb-orb-1" />
        <div className="yb-orb yb-orb-2" />
        <div className="yb-orb yb-orb-3" />
      </div>
      <div className="yb-grain" aria-hidden="true" />
      <FloatingParticles />

      {/* Topbar VISTARA */}
      <header className="yb-nav">
        <a href="#top" className="yb-nav-back">
          <ArrowLeft size={16} />
          <span>Beranda</span>
        </a>

        <a href="#top" className="yb-nav-brand">
          <img src={LOGO} alt="VISTARA" />
          <span>VISTARA</span>
        </a>

        <button
          type="button"
          className="yb-nav-read"
          onClick={handleOpenYearbook}
          disabled={isOpening}
        >
          <BookOpen size={15} />
          <span>Baca Langsung</span>
        </button>
      </header>

      {/* Konten Utama */}
      <main className="yb-main">
        <section className="yb-header">
          <h1 className="yb-title">{YEARBOOK_META.heroHeadline}</h1>
          <p className="yb-subtitle">
            {YEARBOOK_META.brand} {YEARBOOK_META.generation} · {YEARBOOK_META.bookTitle}
          </p>
        </section>

        {/* Stage 3D Yearbook */}
        <section className="yb-stage" aria-label="Interactive 3D Yearbook">
          <div className="yb-stage-halo" aria-hidden="true" />

          <YearbookBook3D
            isOpening={isOpening}
            resetSignal={resetSignal}
            viewPreset={viewPreset}
            onOpenTrigger={handleOpenYearbook}
          />
        </section>

        {/* Kontrol & Petunjuk Minimalis */}
        <section className="yb-controls">
          <div className="yb-hints" aria-hidden="true">
            <span className="yb-hint">
              <Hand size={12} />
              Drag to Explore
            </span>
            <span className="yb-hint-dot">·</span>
            <span className="yb-hint">Scroll / Pinch to Zoom</span>
            <span className="yb-hint-dot">·</span>
            <span className="yb-hint yb-hint-accent">
              <MousePointerClick size={12} />
              Click Book to Open
            </span>
          </div>

          <div className="yb-control-bar">
            <div className="yb-angles" role="group" aria-label="Sudut pandang buku">
              {[
                ["angle", "3/4"],
                ["front", "Front"],
                ["spine", "Spine"],
                ["back", "Back"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`yb-angle-btn${activeAngle === id ? " active" : ""}`}
                  onClick={() => selectAngle(id)}
                  disabled={isOpening}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="yb-actions">
              <button
                type="button"
                className="yb-btn-primary"
                onClick={handleOpenYearbook}
                disabled={isOpening}
              >
                <BookOpen size={17} />
                <span>{isOpening ? "Membuka…" : "Open Yearbook"}</span>
              </button>

              <button
                type="button"
                className="yb-btn-secondary"
                onClick={handleResetView}
                disabled={isOpening}
                aria-label="Reset posisi buku 3D"
                title="Reset View"
              >
                <RotateCcw size={15} />
                <span>Reset View</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Veil transisi saat buku dibuka */}
      <div className="yb-open-veil" aria-hidden="true">
        <div className="yb-open-veil-inner">
          <img src={LOGO} alt="" />
          <p>{YEARBOOK_META.bookTitle}</p>
          <span>Membuka lembar kenangan VISTARA…</span>
        </div>
      </div>
    </div>
  );
}
