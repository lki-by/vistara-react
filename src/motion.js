import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* Smooth scroll (Lenis) + sinkron ScrollTrigger + transisi halaman (tirai) + tombol magnetik.
   Semua memakai event delegation, jadi aman saat komponen React mount/unmount. */
export function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;

  if (!rm) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => {
      // App mengunci scroll lewat body.style.overflow (intro, modal): ikuti kuncinya
      const lock = document.body.style.overflow === "hidden";
      if (lock && !lenis.isStopped) lenis.stop();
      else if (!lock && lenis.isStopped) lenis.start();
      lenis.raf(t * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  const curtain = document.createElement("div");
  curtain.className = "vz-curtain";
  curtain.setAttribute("aria-hidden", "true");
  curtain.innerHTML = "<i></i><i></i><i></i>";
  document.body.append(curtain);
  let busy = false;

  const go = (hash) => {
    if (rm) { location.hash = hash; return; }
    busy = true;
    const p = curtain.children;
    gsap.timeline({ onComplete: () => { busy = false; } })
      .set(curtain, { display: "grid" })
      .fromTo(p, { yPercent: 101 }, { yPercent: 0, duration: 0.55, ease: "expo.inOut", stagger: 0.07 })
      .add(() => { location.hash = hash; scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true }); })
      .to(p, { yPercent: -101, duration: 0.65, ease: "expo.inOut", stagger: 0.07 }, "+=0.2")
      .set(curtain, { display: "none" });
  };

  const route = /^#\/(anggota|admin)/;
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a || a.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute("href");
    if (route.test(href) || route.test(location.hash)) { e.preventDefault(); if (!busy) go(href); return; }
    const el = href.length > 1 ? document.getElementById(href.slice(1)) : null;
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: href === "#top" ? 0 : -60, duration: 1.5 });
    else el.scrollIntoView({ behavior: "smooth" });
  });

  addEventListener("hashchange", () => setTimeout(() => ScrollTrigger.refresh(), 700));

  if (!rm && matchMedia("(hover: hover)").matches) {
    const SEL = ".vz .b,.vz .nsearch,.vz .top";
    addEventListener("pointermove", (e) => {
      const b = e.target.closest?.(SEL);
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--tx", ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px");
      b.style.setProperty("--ty", ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px");
    });
    addEventListener("pointerout", (e) => {
      const b = e.target.closest?.(SEL);
      if (b && !b.contains(e.relatedTarget)) { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); }
    });
  }
}
