import { Loader2, MapPin, Star } from 'lucide-react';
import type { Place } from '../types/place';
import { AMENITIES_LABELS } from '../config/options';

interface PlaceListProps {
  lugares: Place[];
  carregando: boolean;
  selecionadoId: string | null;
  onSelect: (id: string) => void;
}

function formatarNota(nota: number | null) {
  if (nota === null) return 'Sem avaliações';
  return `${nota.toFixed(1)} ★`;
}

export function PlaceList({ lugares, carregando, selecionadoId, onSelect }: PlaceListProps) {
  if (carregando) {
    return (
      <div className="placelist__feedback">
        <Loader2 className="placelist__spinner" size={20} />
        <span>Buscando lugares seguros próximos…</span>
      </div>
    );
  }

  if (lugares.length === 0) {
    return (
      <div className="placelist__feedback">
        <MapPin size={28} />
        <p>Nenhum lugar encontrado com os filtros atuais. Tente remover algum filtro ou cadastre um novo espaço seguro.</p>
      </div>
    );
  }

  return (
    <ul className="placelist">
      {lugares.map((lugar) => {
        const ativo = selecionadoId === lugar._id;
        return (
          <li key={lugar._id}>
            <button
              type="button"
              className={`placelist__item ${ativo ? 'placelist__item--active' : ''}`}
              onClick={() => onSelect(lugar._id)}
            >
              <header>
                <div>
                  <strong>{lugar.nome}</strong>
                  <span>{formatarNota(lugar.mediaNota)}</span>
                </div>
                <span className={`placelist__categoria placelist__categoria--${lugar.categoria}`}>
                  {lugar.categoria}
                </span>
              </header>

              {lugar.descricao ? <p className="placelist__descricao">{lugar.descricao}</p> : null}

              {lugar.amenidades.length > 0 ? (
                <div className="placelist__amenidades">
                  {lugar.amenidades.map((amenidade) => (
                    <span key={amenidade}>{AMENITIES_LABELS[amenidade] ?? amenidade}</span>
                  ))}
                </div>
              ) : null}

              <footer>
                <div className="placelist__avaliacoes">
                  <Star size={16} />
                  <span>{lugar.totalAvaliacoes} avaliações</span>
                </div>
                <span className="placelist__ver">Ver detalhes</span>
              </footer>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
