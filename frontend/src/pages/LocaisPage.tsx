import { useMemo, useState } from 'react';
import { Heart, Loader2, MapPin, Star } from 'lucide-react';
import { usePlaces } from '../hooks/usePlaces';
import type { Place } from '../types/place';
import './LocaisPage.css';

type Aba = 'todos' | 'favoritos' | 'bares';

const abas: Array<{ id: Aba; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'favoritos', label: 'Favoritos' },
  { id: 'bares', label: 'Bares' }
];

export function LocaisPage() {
  const [abaAtiva, setAbaAtiva] = useState<Aba>('todos');
  const { lugares, carregando, erro } = usePlaces({ categoria: 'todos', amenidades: [], notaMinima: undefined, busca: '' });

  const lugaresFiltrados = useMemo<Place[]>(() => {
    if (abaAtiva === 'bares') {
      return lugares.filter((lugar) => lugar.categoria === 'bar');
    }
    if (abaAtiva === 'favoritos') {
      return [];
    }
    return lugares;
  }, [lugares, abaAtiva]);

  return (
    <section className="page locais-page">
      <header className="page__header">
        <h1 className="page__title">Explore Locais</h1>
        <p className="page__subtitle">Veja os locais melhor avaliados e encontre um espaço seguro.</p>
        <div className="chip-group">
          {abas.map((aba) => (
            <button
              key={aba.id}
              type="button"
              className={`chip${abaAtiva === aba.id ? ' chip--active' : ''}`}
              onClick={() => setAbaAtiva(aba.id)}
            >
              {aba.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid-cards">
        <article className="grid-card card grid-card--tall">
          <span className="grid-card__tag">Daily Calm</span>
          <h2>Respire fundo e encontre equilíbrio</h2>
          <button type="button" className="pill-button pill-button--ghost">Assistir agora</button>
        </article>
        <article className="grid-card card card--light">
          <h2>Locais Populares</h2>
          <p>Conheça espaços queridinhos da comunidade.</p>
        </article>
        <article className="grid-card card card--light">
          <h2>Ao Ar Livre</h2>
          <p>Parques, praças e áreas verdes acolhedoras.</p>
        </article>
      </div>

      <section className="section">
        <div className="section__header">
          <h2 className="section__title">Perto de você</h2>
          <button type="button" className="pill-button pill-button--primary">Ver mapa</button>
        </div>

        {erro ? <p className="locais-page__erro">{erro}</p> : null}

        {abaAtiva === 'favoritos' ? (
          <div className="locais-page__empty">
            <Heart size={24} />
            <p>Salve lugares favoritos para vê-los aqui.</p>
          </div>
        ) : null}

        {carregando && abaAtiva !== 'favoritos' ? (
          <div className="locais-page__loading">
            <Loader2 className="spin" size={24} />
            <span>Carregando espaços acolhedores...</span>
          </div>
        ) : null}

        <div className="locais-page__list">
          {lugaresFiltrados.map((lugar) => (
            <article key={lugar._id} className="place-card">
              <header className="place-card__header">
                <div>
                  <span className="place-card__categoria">{lugar.categoria}</span>
                  <h3>{lugar.nome}</h3>
                </div>
                <div className="place-card__rating">
                  <Star size={16} />
                  <strong>{lugar.mediaNota ? lugar.mediaNota.toFixed(1) : 'N/A'}</strong>
                </div>
              </header>

              {lugar.descricao ? <p className="place-card__descricao">{lugar.descricao}</p> : null}

              <div className="place-card__meta">
                <MapPin size={16} />
                <span>{lugar.endereco ?? 'Endereço não informado'}</span>
              </div>

              <div className="place-card__amenidades">
                {lugar.amenidades.slice(0, 3).map((amenidade) => (
                  <span key={amenidade}>{amenidade.replaceAll('_', ' ')}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
