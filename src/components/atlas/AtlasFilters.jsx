import { Search, X, RotateCcw, MapPin, GraduationCap } from "lucide-react";

export default function AtlasFilters({
  query,
  onQueryChange,
  statusFilter,
  onStatusChange,
  cityFilter,
  onCityChange,
  institutionFilter,
  onInstitutionChange,
  cities,
  institutions,
  statusCounts,
  totalFiltered,
  totalAll,
  onReset,
}) {
  const hasActiveFilter =
    Boolean(query.trim()) ||
    statusFilter !== "ALL" ||
    cityFilter !== "ALL" ||
    institutionFilter !== "ALL";

  return (
    <div className="atlas-filters-wrap">
      <div className="atlas-filters-top">
        <div className="atlas-search-box">
          <Search size={16} className="atlas-search-ico" />
          <input
            type="text"
            className="atlas-search-input"
            placeholder="Cari nama anggota, kota, universitas, jurusan, atau pekerjaan..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            aria-label="Cari alumni pada peta"
          />
          {query && (
            <button
              type="button"
              className="atlas-search-clear"
              onClick={() => onQueryChange("")}
              aria-label="Hapus pencarian"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="atlas-selects">
          <div className="atlas-select-field">
            <MapPin size={14} />
            <select
              value={cityFilter}
              onChange={(e) => onCityChange(e.target.value)}
              aria-label="Filter berdasarkan kota"
            >
              <option value="ALL">Semua Kota ({cities.length})</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="atlas-select-field">
            <GraduationCap size={14} />
            <select
              value={institutionFilter}
              onChange={(e) => onInstitutionChange(e.target.value)}
              aria-label="Filter berdasarkan universitas atau tempat kerja"
            >
              <option value="ALL">Semua Kampus / Tempat ({institutions.length})</option>
              {institutions.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="atlas-filters-bottom">
        <div className="atlas-status-pills" role="tablist" aria-label="Filter status alumni">
          {[
            { key: "ALL", label: "Semua", count: statusCounts.ALL },
            { key: "Kuliah", label: "Kuliah", count: statusCounts.Kuliah },
            { key: "Bekerja", label: "Bekerja", count: statusCounts.Bekerja },
            { key: "Lainnya", label: "Lainnya", count: statusCounts.Lainnya },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              className={`atlas-pill ${statusFilter === tab.key ? "active" : ""} ${tab.key.toLowerCase()}`}
              onClick={() => onStatusChange(tab.key)}
            >
              <span>{tab.label}</span>
              <b>{tab.count}</b>
            </button>
          ))}
        </div>

        <div className="atlas-filter-meta">
          <span className="atlas-result-count">
            Menampilkan <b>{totalFiltered}</b> dari {totalAll} anggota
          </span>
          {hasActiveFilter && (
            <button type="button" className="atlas-reset-btn" onClick={onReset}>
              <RotateCcw size={13} /> Reset Filter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
