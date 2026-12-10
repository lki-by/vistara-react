import coverFront from "../assets/yearbook/cover-front.png";
import coverBack from "../assets/yearbook/cover-back.png";
import coverSpine from "../assets/yearbook/cover-spine.png";

/**
 * Konfigurasi aset sampul & proporsi fisik buku 3D VISTARA Yearbook.
 *
 * Cara mengganti gambar cover di masa mendatang:
 * 1. Letakkan file gambar baru di `src/assets/yearbook/` (atau ganti import di atas).
 * 2. Gunakan rasio potret ~1 : 1.41 (mis. 708 x 1000 px) untuk cover depan & belakang,
 *    serta rasio ~1 : 7.8 untuk punggung buku (spine) agar menempel presisi tanpa distorsi.
 */
export const YEARBOOK_COVERS = {
  front: coverFront,
  back: coverBack,
  spine: coverSpine,
};

export const YEARBOOK_BOOK_SPEC = {
  width: 2.12,
  height: 3.0,
  thickness: 0.38,
  boardThickness: 0.044,
  overhang: 0.052,
  boardColor: "#363842",
  spineColor: "#c5a367",
  endpaperColor: "#1d1817",
  paperColor: "#efe6d4",
  goldAccent: "#dbb581",
};

export const YEARBOOK_META = {
  brand: "VISTARA",
  generation: "Gen 1 · 2026",
  bookTitle: "A PEAK JOURNEY",
  heroHeadline: "OUR STORY, OUR MEMORIES",
  heroSubtitle:
    "Every great kingdom is built upon a long journey — jelajahi arsip digital kenangan, wajah, dan kisah kebersamaan angkatan pertama VISTARA.",
  motto: "MAZI GIA PANTA",
  mottoTranslation: "Bersama untuk selamanya",
};
