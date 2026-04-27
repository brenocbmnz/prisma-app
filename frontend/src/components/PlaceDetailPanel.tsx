import { CalendarDays, MapPin, MessageCircle, Phone, ShieldCheck, Star } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { PlaceDetalhado } from '../types/place';
import { AMENITIES_LABELS } from '../config/options';

interface PlaceDetailPanelProps {
  lugar: PlaceDetalhado | null;
  carregando: boolean;
  onAbrirAvaliacao: () => void;
}

function formatarData(data: string) {
  try {
    return format(new Date(data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  } catch {
    return data;
  }
}

export function PlaceDetailPanel({ lugar, carregando, onAbrirAvaliacao }: PlaceDetailPanelProps) {
  if (carregando) {
    return (
      <div className="placedetail placedetail--loading">
        <p>Carregando detalhes…</p>
      </div>
    );
  }

  if (!lugar) {
    return (
      <div className="placedetail placedetail--empty">
        <ShieldCheck size={28} />
        <h3>Selecione um lugar seguro no mapa</h3>
        <p>Veja avaliações da comunidade Prism e compartilhe suas experiências.</p>
      </div>
    );
  }

  return (
    <div className="placedetail">
      <header className="placedetail__header">
        <div>
          <h2>{lugar.nome}</h2>
          <span>{lugar.mediaNota ? `${lugar.mediaNota.toFixed(1)} ★` : 'Ainda sem avaliações'}</span>
        </div>
        <button type="button" onClick={onAbrirAvaliacao}>
          Avaliar lugar
        </button>
      </header>

      {lugar.descricao ? <p className="placedetail__descricao">{lugar.descricao}</p> : null}

      <section className="placedetail__info">
        <div>
          <MapPin size={16} />
          <span>
            {lugar.endereco ?? 'Endereço não informado'} · {lugar.latitude.toFixed(4)}, {lugar.longitude.toFixed(4)}
          </span>
        </div>
        {lugar.contato ? (
          <div>
            <Phone size={16} />
            <a href={`tel:${lugar.contato}`}>{lugar.contato}</a>
          </div>
        ) : null}
        <div>
          <CalendarDays size={16} />
          <span>Atualizado em {formatarData(lugar.atualizadoEm)}</span>
        </div>
      </section>

      {lugar.amenidades.length > 0 ? (
        <section className="placedetail__amenities">
          <h3>Cuidados oferecidos</h3>
          <div className="placedetail__amenities-tags">
            {lugar.amenidades.map((amenidade) => (
              <span key={amenidade}>{AMENITIES_LABELS[amenidade] ?? amenidade}</span>
            ))}
          </div>
        </section>
      ) : null}

      <section className="placedetail__reviews">
        <header>
          <h3>Experiências da comunidade</h3>
          <div className="placedetail__reviews-meta">
            <Star size={16} />
            <span>{lugar.totalAvaliacoes} avaliações</span>
          </div>
        </header>

        {lugar.avaliacoes.length === 0 ? (
          <div className="placedetail__reviews-empty">
            <MessageCircle size={20} />
            <p>Seja a primeira pessoa a compartilhar como foi sua experiência por aqui.</p>
          </div>
        ) : (
          <ul>
            {lugar.avaliacoes.map((avaliacao) => (
              <li key={avaliacao._id}>
                <article className="placedetail__review">
                  <div className="placedetail__review-header">
                    <div>
                      <strong>{avaliacao.nota.toFixed(1)} ★</strong>
                      <span>{formatarData(avaliacao.criadoEm)}</span>
                    </div>
                    {avaliacao.marcadores.length > 0 ? (
                      <div className="placedetail__review-tags">
                        {avaliacao.marcadores.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  {avaliacao.comentario ? <p>{avaliacao.comentario}</p> : null}
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
