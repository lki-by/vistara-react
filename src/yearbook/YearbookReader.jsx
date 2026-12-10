import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import {
  ArrowLeft,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Home,
  Image as ImageIcon,
  List,
  Maximize2,
  Minimize2,
  Quote,
  RotateCcw,
  Sparkles,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import LOGO from "../assets/logo.webp";
import PHOTO from "../assets/photo.webp";
import { YEARBOOK_COVERS, YEARBOOK_META } from "./yearbookConfig";
import {
  buildYearbookPages,
  YEARBOOK_CLOSING,
  YEARBOOK_FOREWORD,
  YEARBOOK_MESSAGES,
} from "./yearbookData";
import "./YearbookReader.css";

const BookPage = forwardRef(function BookPage({ page, pageNumber, totalPages, tocSections, onJumpToPage }, ref) {
  const isLeft = pageNumber % 2 === 0;
  const sideClass = page.density === "hard" ? "hard" : isLeft ? "left" : "right";

  return (
    <div
      ref={ref}
      className={`yb-page yb-page-${sideClass} yb-type-${page.type}`}
      data-density={page.density || "soft"}
    >
      <div className="yb-page-inner">
        {page.type === "cover-front" && (
          <div className="yb-cover-full">
            <img src={YEARBOOK_COVERS.front} alt="VISTARA Yearbook Front Cover" />
          </div>
        )}

        {page.type === "cover-back" && (
          <div className="yb-cover-full">
            <img src={YEARBOOK_COVERS.back} alt="VISTARA Yearbook Back Cover" />
          </div>
        )}

        {page.type === "title" && (
          <div className="yb-editorial yb-title-sheet">
            <div className="yb-frame-border">
              <img src={LOGO} alt="Logo VISTARA" className="yb-sheet-logo" />
              <span className="yb-sheet-kicker">
                {YEARBOOK_META.brand} · {YEARBOOK_META.generation}
              </span>
              <h2 className="yb-sheet-heading">{YEARBOOK_META.bookTitle}</h2>
              <p className="yb-sheet-sub">{YEARBOOK_META.heroHeadline}</p>
              <div className="yb-gold-rule" />
              <p className="yb-sheet-motto">{YEARBOOK_META.motto}</p>
              <small className="yb-sheet-motto-tr">{YEARBOOK_META.mottoTranslation}</small>
            </div>
          </div>
        )}

        {page.type === "foreword" && (
          <div className="yb-editorial">
            <div className="yb-sheet-head">
              <span>{YEARBOOK_FOREWORD.eyebrow}</span>
              <span>{YEARBOOK_FOREWORD.year}</span>
            </div>
            <h3 className="yb-editorial-title">{YEARBOOK_FOREWORD.title}</h3>
            <div className="yb-foreword-body">
              {YEARBOOK_FOREWORD.paragraphs.map((p, idx) => (
                <p key={idx} className={idx === 0 ? "yb-dropcap" : ""}>
                  {p}
                </p>
              ))}
            </div>
            <div className="yb-foreword-sign">
              <div className="yb-gold-rule-sm" />
              <span>{YEARBOOK_FOREWORD.signature}</span>
            </div>
          </div>
        )}

        {page.type === "toc" && (
          <div className="yb-editorial">
            <div className="yb-sheet-head">
              <span>DAFTAR ISI</span>
              <span>INDEX</span>
            </div>
            <h3 className="yb-editorial-title">Daftar Isi Yearbook</h3>
            <p className="yb-editorial-desc">
              Pilih bab di bawah ini untuk membuka halaman secara langsung.
            </p>
            <div className="yb-toc-inline">
              {tocSections.map((sec, idx) => (
                <button
                  key={sec.title}
                  type="button"
                  className="yb-toc-row"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpToPage(sec.pageIndex);
                  }}
                >
                  <span className="yb-toc-num">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="yb-toc-text">
                    <b>{sec.title}</b>
                    <small>{sec.subtitle}</small>
                  </span>
                  <span className="yb-toc-pg">Hal. {sec.pageIndex + 1}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {page.type === "identity" && (
          <div className="yb-editorial yb-identity-sheet">
            <div className="yb-sheet-head">
              <span>IDENTITAS ANGKATAN</span>
              <span>GEN 1</span>
            </div>
            <h3 className="yb-editorial-title">Filosofi & Semboyan</h3>
            <div className="yb-identity-card">
              <span className="yb-identity-greek">Μαζί για πάντα</span>
              <strong>MAZI GIA PANTA</strong>
              <p>
                Bersama untuk selamanya — janji sederhana bahwa dua puluh wajah yang pernah berjalan
                di bawah atap yang sama akan selalu memiliki rumah untuk pulang.
              </p>
            </div>
            <div className="yb-values-mini">
              <div>
                <b>VISI</b>
                <span>Melihat jauh & berani bermimpi besar</span>
              </div>
              <div>
                <b>SOLID</b>
                <span>Berdiri bersama di setiap keadaan</span>
              </div>
              <div>
                <b>KREATIF</b>
                <span>Selalu ada cara baru untuk bersinar</span>
              </div>
              <div>
                <b>HORMAT</b>
                <span>Menghargai sekolah, guru & sesama</span>
              </div>
            </div>
          </div>
        )}

        {page.type === "class-photo" && page.photo && (
          <div className="yb-editorial">
            <div className="yb-sheet-head">
              <span>{page.photo.slotLabel}</span>
              <span>{page.photo.year}</span>
            </div>
            <h3 className="yb-editorial-title">{page.photo.title}</h3>
            <div className="yb-class-frame">
              {page.photo.src ? (
                <img src={page.photo.src} alt={page.photo.title} />
              ) : (
                <div className="yb-photo-placeholder">
                  <ImageIcon size={34} strokeWidth={1.4} />
                  <b>{page.photo.slotLabel}</b>
                  <span>Siap diisi foto asli di yearbookData.js</span>
                </div>
              )}
            </div>
            <p className="yb-photo-caption">{page.photo.caption}</p>
          </div>
        )}

        {page.type === "members" && page.chunk && (
          <div className="yb-editorial">
            <div className="yb-sheet-head">
              <span>PROFIL ANGGOTA</span>
              <span>VISTARA GEN 1</span>
            </div>
            <div className="yb-member-list">
              {page.chunk.items.map((m, idx) => {
                const number = page.chunk.startIndex + idx + 1;
                return (
                  <article key={m.id || number} className="yb-member-card">
                    <div className="yb-member-avatar">
                      <img src={m.photo || PHOTO} alt={m.name} loading="lazy" />
                      <span className="yb-member-num">#{String(number).padStart(2, "0")}</span>
                    </div>
                    <div className="yb-member-info">
                      <div className="yb-member-top">
                        <span className="yb-member-role">{m.role || "Anggota VISTARA"}</span>
                        {m.nickname && <span className="yb-member-nick">“{m.nickname}”</span>}
                      </div>
                      <h4>{m.name}</h4>
                      <p className="yb-member-quote">
                        “{m.quote || "Bersama untuk selamanya · MAZI GIA PANTA."}”
                      </p>
                      {m.id && (
                        <a
                          href={`#/anggota/${encodeURIComponent(m.id)}`}
                          className="yb-member-link"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span>Lihat Profil Lengkap</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {page.type === "memories" && page.group && (
          <div className="yb-editorial">
            <div className="yb-sheet-head">
              <span>{page.group.chapter}</span>
              <span>ARCHIVE</span>
            </div>
            <h3 className="yb-editorial-title">{page.group.title}</h3>
            <p className="yb-editorial-desc">{page.group.subtitle}</p>
            <div className="yb-memory-grid">
              {page.group.items.map((item) => (
                <figure key={item.id} className="yb-memory-tile">
                  <div className="yb-memory-box">
                    {item.src ? (
                      <img src={item.src} alt={item.caption} loading="lazy" />
                    ) : (
                      <div className="yb-memory-empty">
                        <ImageIcon size={20} strokeWidth={1.4} />
                        <span>{item.slot}</span>
                      </div>
                    )}
                  </div>
                  <figcaption>{item.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {page.type === "messages" && (
          <div className="yb-editorial">
            <div className="yb-sheet-head">
              <span>{YEARBOOK_MESSAGES.eyebrow}</span>
              <span>VISTARA</span>
            </div>
            <h3 className="yb-editorial-title">{YEARBOOK_MESSAGES.title}</h3>
            <div className="yb-notes-stack">
              {YEARBOOK_MESSAGES.notes.map((note, idx) => (
                <blockquote key={idx} className="yb-note-card">
                  <Quote size={16} className="yb-note-icon" />
                  <p>{note.body}</p>
                  <footer>— {note.from}</footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}

        {page.type === "closing" && (
          <div className="yb-editorial yb-closing-sheet">
            <div className="yb-frame-border">
              <span className="yb-sheet-kicker">{YEARBOOK_CLOSING.eyebrow}</span>
              <h3 className="yb-closing-title">{YEARBOOK_CLOSING.headline}</h3>
              <div className="yb-gold-rule" />
              <p className="yb-closing-body">{YEARBOOK_CLOSING.body}</p>
              <strong className="yb-closing-sign">{YEARBOOK_CLOSING.signoff}</strong>
              <small className="yb-closing-foot">{YEARBOOK_CLOSING.footer}</small>
            </div>
          </div>
        )}

        {page.type === "endpaper" && (
          <div className="yb-editorial yb-endpaper">
            <img src={LOGO} alt="" />
            <span>MAZI GIA PANTA</span>
          </div>
        )}

        {page.density !== "hard" && (
          <div className="yb-page-foot">
            <span>{page.label}</span>
            <span>
              {pageNumber + 1} / {totalPages}
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

export default function YearbookReader({ members = [] }) {
  const readerWrapRef = useRef(null);
  const flipBookRef = useRef(null);

  const { pages, tocSections } = useMemo(() => buildYearbookPages(members), [members]);

  const [currentPage, setCurrentPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [tocOpen, setTocOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const isMobile = viewport.w < 768;

  // Hitung dimensi satu halaman agar proporsional (~1 : 1.41) & pas di viewport
  const pageDims = useMemo(() => {
    const availH = Math.max(360, viewport.h - (isMobile ? 168 : 178));
    const availW = Math.max(260, viewport.w - (isMobile ? 28 : 110));
    const maxWPerPage = isMobile ? availW : availW / 2;
    let pageH = Math.min(availH, 680);
    let pageW = Math.round(pageH * 0.708);
    if (pageW > maxWPerPage) {
      pageW = Math.floor(maxWPerPage);
      pageH = Math.round(pageW / 0.708);
    }
    return { width: Math.max(250, pageW), height: Math.max(354, pageH) };
  }, [viewport, isMobile]);

  const flipNext = useCallback(() => {
    flipBookRef.current?.pageFlip()?.flipNext();
  }, []);

  const flipPrev = useCallback(() => {
    flipBookRef.current?.pageFlip()?.flipPrev();
  }, []);

  const jumpToPage = useCallback((index) => {
    const api = flipBookRef.current?.pageFlip();
    if (!api) return;
    api.flip(Math.max(0, Math.min(pages.length - 1, index)));
    setTocOpen(false);
  }, [pages.length]);

  const toggleFullscreen = useCallback(async () => {
    const el = readerWrapRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback jika browser memblokir fullscreen
    }
  }, []);

  // Navigasi keyboard (ArrowLeft, ArrowRight, Escape, +/-, 0)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        flipNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        flipPrev();
      } else if (e.key === "Escape") {
        setTocOpen(false);
      } else if (e.key === "+" || e.key === "=") {
        setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))));
      } else if (e.key === "-") {
        setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))));
      } else if (e.key === "0") {
        setZoom(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flipNext, flipPrev]);

  const activePageMeta = pages[currentPage] || pages[0];
  const spreadLabel = isMobile
    ? `Hal. ${currentPage + 1} / ${pages.length}`
    : currentPage === 0
      ? `Sampul Depan (1 / ${pages.length})`
      : currentPage >= pages.length - 1
        ? `Sampul Belakang (${pages.length} / ${pages.length})`
        : `Hal. ${currentPage + 1}–${Math.min(currentPage + 2, pages.length)} / ${pages.length}`;

  return (
    <div ref={readerWrapRef} className="ybr-shell">
      <div className="ybr-grain" aria-hidden="true" />

      {/* Toolbar Atas */}
      <header className="ybr-topbar">
        <div className="ybr-top-left">
          <a href="#/yearbook" className="ybr-btn-pill" title="Kembali ke halaman utama Yearbook">
            <ArrowLeft size={16} />
            <span>Kembali</span>
          </a>
          <a href="#top" className="ybr-btn-icon" title="Beranda VISTARA" aria-label="Beranda VISTARA">
            <Home size={16} />
          </a>
        </div>

        <div className="ybr-top-center">
          <img src={LOGO} alt="" />
          <div>
            <strong>{YEARBOOK_META.bookTitle}</strong>
            <span>{activePageMeta?.label || "VISTARA Yearbook"}</span>
          </div>
        </div>

        <div className="ybr-top-right">
          <button
            type="button"
            className="ybr-btn-pill"
            onClick={() => setTocOpen(true)}
            aria-label="Buka daftar isi dan thumbnail halaman"
          >
            <List size={16} />
            <span>Daftar Isi</span>
          </button>

          <button
            type="button"
            className="ybr-btn-icon"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Keluar dari layar penuh" : "Layar penuh"}
            title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </header>

      {/* Area Buku FlipBook */}
      <main className={`ybr-stage${zoom > 1.02 ? " is-zoomed" : ""}`}>
        <button
          type="button"
          className="ybr-side-arrow ybr-prev"
          onClick={flipPrev}
          disabled={currentPage <= 0}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft size={24} />
        </button>

        <div
          className="ybr-zoom-canvas"
          style={{
            transform: `scale(${zoom})`,
          }}
        >
          <HTMLFlipBook
            key={`flip-${isMobile ? "m" : "d"}-${pageDims.width}-${pages.length}`}
            ref={flipBookRef}
            width={pageDims.width}
            height={pageDims.height}
            size="fixed"
            minWidth={240}
            maxWidth={700}
            minHeight={340}
            maxHeight={960}
            showCover={true}
            drawShadow={true}
            maxShadowOpacity={0.55}
            flippingTime={750}
            usePortrait={isMobile}
            startZIndex={0}
            autoSize={false}
            mobileScrollSupport={true}
            swipeDistance={28}
            clickEventForward={true}
            useMouseEvents={zoom <= 1.05}
            startPage={currentPage}
            onFlip={(e) => setCurrentPage(e.data)}
            className="ybr-flipbook"
          >
            {pages.map((page, index) => (
              <BookPage
                key={page.id}
                page={page}
                pageNumber={index}
                totalPages={pages.length}
                tocSections={tocSections}
                onJumpToPage={jumpToPage}
              />
            ))}
          </HTMLFlipBook>
        </div>

        <button
          type="button"
          className="ybr-side-arrow ybr-next"
          onClick={flipNext}
          disabled={currentPage >= pages.length - 1}
          aria-label="Halaman berikutnya"
        >
          <ChevronRight size={24} />
        </button>
      </main>

      {/* Dock Kontrol Bawah */}
      <footer className="ybr-dock">
        <div className="ybr-dock-nav">
          <button
            type="button"
            className="ybr-dock-btn"
            onClick={flipPrev}
            disabled={currentPage <= 0}
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>

          <span className="ybr-page-indicator">{spreadLabel}</span>

          <button
            type="button"
            className="ybr-dock-btn"
            onClick={flipNext}
            disabled={currentPage >= pages.length - 1}
            aria-label="Halaman berikutnya"
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="ybr-dock-zoom">
          <button
            type="button"
            className="ybr-dock-icon"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
            aria-label="Perkecil halaman"
            title="Perkecil (-)"
          >
            <ZoomOut size={15} />
          </button>
          <span className="ybr-zoom-val">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="ybr-dock-icon"
            onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
            aria-label="Perbesar halaman"
            title="Perbesar (+)"
          >
            <ZoomIn size={15} />
          </button>
          {zoom !== 1 && (
            <button
              type="button"
              className="ybr-dock-icon"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              title="Reset Zoom (0)"
            >
              <RotateCcw size={14} />
            </button>
          )}
        </div>
      </footer>

      {/* Drawer Daftar Isi & Thumbnail Halaman */}
      {tocOpen && (
        <div className="ybr-drawer-backdrop" onClick={() => setTocOpen(false)} role="dialog" aria-modal="true" aria-label="Daftar isi dan thumbnail halaman">
          <aside className="ybr-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ybr-drawer-head">
              <div>
                <small>
                  <BookMarked size={13} /> NAVIGASI YEARBOOK
                </small>
                <h3>Daftar Isi & Halaman</h3>
              </div>
              <button
                type="button"
                className="ybr-btn-icon"
                onClick={() => setTocOpen(false)}
                aria-label="Tutup daftar isi"
              >
                <X size={18} />
              </button>
            </div>

            <div className="ybr-drawer-section">
              <h4>Bab Utama</h4>
              <div className="ybr-drawer-chapters">
                {tocSections.map((sec, idx) => (
                  <button
                    key={sec.title}
                    type="button"
                    className={`ybr-chapter-item${currentPage === sec.pageIndex ? " active" : ""}`}
                    onClick={() => jumpToPage(sec.pageIndex)}
                  >
                    <span className="ybr-ch-num">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="ybr-ch-copy">
                      <b>{sec.title}</b>
                      <small>{sec.subtitle}</small>
                    </span>
                    <span className="ybr-ch-pg">Hal. {sec.pageIndex + 1}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="ybr-drawer-section">
              <h4>
                <Sparkles size={13} /> Semua Halaman ({pages.length})
              </h4>
              <div className="ybr-thumb-grid">
                {pages.map((p, idx) => {
                  const isCurrent =
                    idx === currentPage || (!isMobile && currentPage > 0 && idx === currentPage + 1);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`ybr-thumb-card${isCurrent ? " active" : ""}`}
                      onClick={() => jumpToPage(idx)}
                    >
                      <span className="ybr-thumb-badge">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="ybr-thumb-title">{p.label}</span>
                      {p.type === "members" && (
                        <small className="ybr-thumb-meta">
                          <Users size={10} /> Anggota
                        </small>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
