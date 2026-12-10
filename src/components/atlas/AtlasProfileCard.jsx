import {
  X,
  MapPin,
  GraduationCap,
  Briefcase,
  Sparkles,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";
import PHOTO from "../../assets/photo.webp";

export default function AtlasProfileCard({
  item,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}) {
  if (!item) return null;

  const status = item.status || "Lainnya";
  const StatusIcon =
    status === "Kuliah" ? GraduationCap : status === "Bekerja" ? Briefcase : Sparkles;

  const locationLine = [item.city, item.province, item.country].filter(Boolean).join(", ");
  const institutionTitle =
    status === "Kuliah"
      ? "Universitas / Kampus"
      : status === "Bekerja"
        ? "Tempat Kerja"
        : "Institusi / Aktivitas";
  const detailTitle =
    status === "Kuliah"
      ? "Jurusan / Program Studi"
      : status === "Bekerja"
        ? "Jabatan / Posisi"
        : "Fokus Saat Ini";

  return (
    <aside
      key={item.id}
      className="atlas-profile-card"
      role="dialog"
      aria-label={`Profil lokasi ${item.name}`}
    >
      <div className="atlas-pc-glow" aria-hidden="true" />

      <div className="atlas-pc-top">
        <span className={`atlas-status-badge ${status.toLowerCase()}`}>
          <StatusIcon size={13} />
          {status}
        </span>

        <div className="atlas-pc-nav">
          {total > 1 && (
            <>
              <button
                type="button"
                className="atlas-pc-icon-btn"
                onClick={onPrev}
                aria-label="Alumni sebelumnya"
              >
                <ChevronLeft size={15} />
              </button>
              <span className="atlas-pc-counter">
                {index + 1}/{total}
              </span>
              <button
                type="button"
                className="atlas-pc-icon-btn"
                onClick={onNext}
                aria-label="Alumni berikutnya"
              >
                <ChevronRight size={15} />
              </button>
            </>
          )}
          <button
            type="button"
            className="atlas-pc-icon-btn close"
            onClick={onClose}
            aria-label="Tutup kartu profil"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="atlas-pc-identity">
        <div className="atlas-pc-avatar">
          <img
            src={item.photo || PHOTO}
            alt={item.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = PHOTO;
            }}
          />
        </div>
        <div className="atlas-pc-namebox">
          <small>{item.role || "Anggota VISTARA"}</small>
          <h3>{item.name}</h3>
          {item.nickname && <span className="atlas-pc-nick">“{item.nickname}”</span>}
        </div>
      </div>

      <div className="atlas-pc-details">
        <div className="atlas-pc-row">
          <span className="atlas-pc-ico">
            <MapPin size={15} />
          </span>
          <div>
            <small>Kota Domisili</small>
            <strong>{locationLine || "-"}</strong>
          </div>
        </div>

        <div className="atlas-pc-row">
          <span className="atlas-pc-ico">
            <StatusIcon size={15} />
          </span>
          <div>
            <small>{institutionTitle}</small>
            <strong>{item.institution || "Belum dicantumkan"}</strong>
          </div>
        </div>

        {item.major_or_role && (
          <div className="atlas-pc-row">
            <span className="atlas-pc-ico">
              <Sparkles size={15} />
            </span>
            <div>
              <small>{detailTitle}</small>
              <strong>{item.major_or_role}</strong>
            </div>
          </div>
        )}

        {item.batch_year && (
          <div className="atlas-pc-row">
            <span className="atlas-pc-ico">
              <Calendar size={15} />
            </span>
            <div>
              <small>Mulai Sejak</small>
              <strong>{item.batch_year}</strong>
            </div>
          </div>
        )}
      </div>

      {item.notes && <p className="atlas-pc-note">“{item.notes}”</p>}

      <div className="atlas-pc-footer">
        <a
          href={`#/anggota/${encodeURIComponent(item.member_id)}`}
          className="atlas-pc-cta"
        >
          <span>Lihat Profil VISTARA</span>
          <ArrowUpRight size={16} />
        </a>
      </div>
    </aside>
  );
}
