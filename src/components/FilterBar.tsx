import { Sliders } from 'lucide-react';
import { Language } from '../types/booth';
import { PHOTO_FILTERS } from '../data/filters';
import { COPY } from '../data/i18n';

interface FilterBarProps {
  lang: Language;
  activeFilterId: string;
  onSelectFilter: (id: string) => void;
}

export function FilterBar({ lang, activeFilterId, onSelectFilter }: FilterBarProps) {
  const t = COPY[lang];

  return (
    <section className="card filter-card">
      <div className="section-head">
        <h2>
          <Sliders size={16} />
          {t.filtersTitle}
        </h2>
      </div>
      <div className="filter-list" role="listbox" aria-label={t.filtersTitle}>
        {PHOTO_FILTERS.map((f) => {
          const isActive = f.id === activeFilterId;
          return (
            <button
              key={f.id}
              type="button"
              role="option"
              aria-selected={isActive}
              className={`filter-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectFilter(f.id)}
            >
              <span className="filter-swatch" style={{ background: f.swatch }} />
              <span>{lang === 'vi' ? f.nameVi : f.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
