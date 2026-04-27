import type { ChangeEvent } from 'react';
import { Filter, SlidersHorizontal } from 'lucide-react';
import { AMENITIES_LABELS, CATEGORY_OPTIONS, RATING_OPTIONS } from '../config/options';
import type { Amenidade, PlaceFilters } from '../types/place';
import './FilterPanel.css';

interface FilterPanelProps {
  filtros: PlaceFilters;
  onChange: (filtros: PlaceFilters) => void;
}

function toggleAmenidade(lista: Amenidade[] | undefined, amenidade: Amenidade) {
  const atual = lista ?? [];
  if (atual.includes(amenidade)) {
    return atual.filter((item) => item !== amenidade);
  }
  return [...atual, amenidade];
}

export function FilterPanel({ filtros, onChange }: FilterPanelProps) {
  const handleBusca = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filtros, busca: event.target.value });
  };

  const handleCategoria = (categoria: PlaceFilters['categoria']) => {
    onChange({ ...filtros, categoria });
  };

  const handleNotaMinima = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = Number(event.target.value);
    onChange({ ...filtros, notaMinima: valor === 0 ? undefined : valor });
  };

  const handleAmenidade = (amenidade: Amenidade) => {
    onChange({ ...filtros, amenidades: toggleAmenidade(filtros.amenidades, amenidade) });
  };

  return (
    <aside className="filters">
      <header className="filters__header">
        <div className="filters__title">
          <Filter size={18} />
          <strong>Filtros</strong>
        </div>
        <p>Encontre espaços seguros de acordo com a sua necessidade.</p>
      </header>

      <div className="filters__group">
        <label className="filters__label" htmlFor="busca">
          Palavra-chave
        </label>
        <input
          id="busca"
          type="text"
          placeholder="Buscar por nome, bairro ou descrição"
          value={filtros.busca ?? ''}
          onChange={handleBusca}
        />
      </div>

      <div className="filters__group">
        <span className="filters__label">Categoria</span>
        <div className="filters__categories">
          {CATEGORY_OPTIONS.map((categoria) => (
            <button
              key={categoria.value}
              type="button"
              className={`filters__category ${filtros.categoria === categoria.value || (!filtros.categoria && categoria.value === 'todos') ? 'filters__category--active' : ''}`}
              onClick={() => handleCategoria(categoria.value)}
            >
              <div className="filters__category-header">
                <SlidersHorizontal size={16} />
                <span>{categoria.label}</span>
              </div>
              <small>{categoria.description}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="filters__group">
        <label className="filters__label" htmlFor="nota-minima">
          Nota mínima
        </label>
        <select id="nota-minima" value={filtros.notaMinima ?? 0} onChange={handleNotaMinima}>
          {RATING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="filters__group">
        <span className="filters__label">Cuidado oferecido</span>
        <div className="filters__amenities">
          {Object.entries(AMENITIES_LABELS).map(([chave, rotulo]) => {
            const value = chave as Amenidade;
            const ativo = filtros.amenidades?.includes(value);
            return (
              <label key={value} className={`filters__amenity ${ativo ? 'filters__amenity--active' : ''}`}>
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={() => handleAmenidade(value)}
                />
                <span>{rotulo}</span>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
