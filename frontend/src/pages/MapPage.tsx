import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Crosshair, Globe2, Loader2, MapPin, Navigation2, PlusCircle, ShieldCheck } from 'lucide-react';
import { PlacesMap } from '../components/PlacesMap';
import { FilterPanel } from '../components/FilterPanel';
import { PlaceList } from '../components/PlaceList';
import { PlaceDetailPanel } from '../components/PlaceDetailPanel';
import { PlaceFormModal } from '../components/PlaceFormModal';
import { ReviewFormModal } from '../components/ReviewFormModal';
import { usePlaces } from '../hooks/usePlaces';
import { usePlaceDetails } from '../hooks/usePlaceDetails';
import { buscarLugaresGoogle, criarAvaliacao, criarLugar } from '../services/placeApi';
import type {
  Amenidade,
  CategoriaLugar,
  GooglePlaceSuggestion,
  Place,
  PlaceFilters,
  ViewportBounds
} from '../types/place';
import './MapPage.css';

const filtrosIniciais: PlaceFilters = {
  categoria: 'todos',
  amenidades: [],
  busca: '',
  notaMinima: undefined
};

const DEFAULT_COORDENADAS = { latitude: -28.6775, longitude: -49.3692 };
const MAP_ZOOM_PADRAO = 13;

const GOOGLE_TYPE_BY_CATEGORY: Partial<Record<CategoriaLugar | 'todos', string>> = {
  cafe: 'cafe',
  bar: 'bar',
  saude: 'hospital',
  educacao: 'school',
  cultura: 'museum',
  servico: 'store'
};

function toRadians(valor: number) {
  return (valor * Math.PI) / 180;
}

function calcularRaioBusca(bounds: ViewportBounds, center: { latitude: number; longitude: number }) {
  const earthRadius = 6371000;
  const targetLat = bounds.norte;
  const targetLng = bounds.leste;

  const lat1 = toRadians(center.latitude);
  const lat2 = toRadians(targetLat);
  const deltaLat = toRadians(targetLat - center.latitude);
  const deltaLng = toRadians(targetLng - center.longitude);

  const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = earthRadius * c;

  const clamped = Math.min(Math.max(distance || 0, 100), 50000);
  return Math.round(clamped);
}

type MapViewportCommand = {
  id: number;
  center: [number, number];
  zoom?: number;
  animate?: boolean;
};

function approxEqual(a: number, b: number, tolerance = 0.0005) {
  return Math.abs(a - b) <= tolerance;
}

function boundsChanged(prev: ViewportBounds, next: ViewportBounds) {
  return (
    !approxEqual(prev.norte, next.norte) ||
    !approxEqual(prev.sul, next.sul) ||
    !approxEqual(prev.leste, next.leste) ||
    !approxEqual(prev.oeste, next.oeste)
  );
}

function centerChanged(
  prev: { latitude: number; longitude: number },
  next: { latitude: number; longitude: number }
) {
  return !approxEqual(prev.latitude, next.latitude) || !approxEqual(prev.longitude, next.longitude);
}

type FeedbackState = {
  tipo: 'sucesso' | 'erro';
  texto: string;
} | null;

export function MapPage() {
  const [filtros, setFiltros] = useState<PlaceFilters>(filtrosIniciais);
  const [mapViewportInfo, setMapViewportInfo] = useState<{
    bounds: ViewportBounds;
    center: { latitude: number; longitude: number };
    zoom: number;
  } | null>(null);
  const [usarAreaVisivel, setUsarAreaVisivel] = useState(false);
  const [mapCommand, setMapCommand] = useState<MapViewportCommand | null>(null);
  const [localizacaoCarregando, setLocalizacaoCarregando] = useState(false);
  const [sugestoesGoogle, setSugestoesGoogle] = useState<GooglePlaceSuggestion[]>([]);
  const [carregandoSugestoes, setCarregandoSugestoes] = useState(false);
  const [erroSugestoes, setErroSugestoes] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showPlacesList, setShowPlacesList] = useState(false);

  const filtrosConsulta = useMemo<PlaceFilters>(() => {
    if (usarAreaVisivel && mapViewportInfo) {
      return { ...filtros, bounds: mapViewportInfo.bounds };
    }

    return filtros;
  }, [filtros, usarAreaVisivel, mapViewportInfo]);

  const { lugares, carregando, erro, refetch } = usePlaces(filtrosConsulta);
  const [lugarSelecionadoId, setLugarSelecionadoId] = useState<string | null>(null);
  const { lugar: detalhesLugar, carregando: carregandoDetalhes, erro: erroDetalhes, refetch: refetchDetalhes } = usePlaceDetails(lugarSelecionadoId);

  const [modalLugarAberto, setModalLugarAberto] = useState(false);
  const [modalAvaliacaoAberto, setModalAvaliacaoAberto] = useState(false);
  const [coordenadasSugestao, setCoordenadasSugestao] = useState<{ latitude: number; longitude: number } | null>(null);
  const [googlePlaceSuggestion, setGooglePlaceSuggestion] = useState<GooglePlaceSuggestion | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const lugarSelecionado: Place | null = useMemo(
    () => lugares.find((item) => item._id === lugarSelecionadoId) ?? null,
    [lugares, lugarSelecionadoId]
  );

  useEffect(() => {
    if (lugarSelecionadoId && !lugares.some((item) => item._id === lugarSelecionadoId)) {
      setLugarSelecionadoId(null);
    }
  }, [lugares, lugarSelecionadoId]);

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const handleSelectLugar = useCallback((id: string) => {
    setLugarSelecionadoId(id);
    setModalAvaliacaoAberto(false);
  }, []);

  const definirFiltros = useCallback((novos: PlaceFilters) => {
    setFiltros(novos);
  }, []);

  const abrirCadastroLugar = useCallback((coords?: { latitude: number; longitude: number }) => {
    if (coords) {
      setCoordenadasSugestao(coords);
    } else if (lugarSelecionado) {
      setCoordenadasSugestao({ latitude: lugarSelecionado.latitude, longitude: lugarSelecionado.longitude });
    } else {
      setCoordenadasSugestao(DEFAULT_COORDENADAS);
    }
    setModalLugarAberto(true);
  }, [lugarSelecionado]);

  const handleMapClick = useCallback((latitude: number, longitude: number) => {
    abrirCadastroLugar({ latitude, longitude });
  }, [abrirCadastroLugar]);

  const handleViewportChange = useCallback((payload: {
    type: 'init' | 'move';
    bounds: ViewportBounds;
    center: { latitude: number; longitude: number };
    zoom: number;
  }) => {
    setMapViewportInfo((prev) => {
      if (
        prev &&
        !boundsChanged(prev.bounds, payload.bounds) &&
        !centerChanged(prev.center, payload.center) &&
        prev.zoom === payload.zoom
      ) {
        return prev;
      }

      return {
        bounds: payload.bounds,
        center: payload.center,
        zoom: payload.zoom
      };
    });
  }, []);

  const toggleAreaVisivel = useCallback(() => {
    setUsarAreaVisivel((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!usarAreaVisivel || !mapViewportInfo) {
      setSugestoesGoogle([]);
      setErroSugestoes(null);
      setCarregandoSugestoes(false);
      return;
    }

    const controller = new AbortController();

    const fetchSuggestions = async () => {
      try {
        setCarregandoSugestoes(true);
        setErroSugestoes(null);

        const raio = calcularRaioBusca(mapViewportInfo.bounds, mapViewportInfo.center);
        const tipo = GOOGLE_TYPE_BY_CATEGORY[filtros.categoria ?? 'todos'];

        const resultados = await buscarLugaresGoogle({
          latitude: mapViewportInfo.center.latitude,
          longitude: mapViewportInfo.center.longitude,
          raio,
          palavraChave: filtros.busca,
          tipo
        });

        if (!controller.signal.aborted) {
          setSugestoesGoogle(resultados);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        const mensagem = error instanceof Error ? error.message : 'Não conseguimos buscar locais do Google agora.';
        setErroSugestoes(mensagem);
      } finally {
        if (!controller.signal.aborted) {
          setCarregandoSugestoes(false);
        }
      }
    };

    void fetchSuggestions();

    return () => {
      controller.abort();
    };
  }, [usarAreaVisivel, mapViewportInfo, filtros.categoria, filtros.busca]);

  const handleResetView = useCallback(() => {
    setMapCommand({
      id: Date.now(),
      center: [DEFAULT_COORDENADAS.latitude, DEFAULT_COORDENADAS.longitude],
      zoom: MAP_ZOOM_PADRAO,
      animate: true
    });
    setLugarSelecionadoId(null);
  }, []);

  const handleGeolocate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setFeedback({ tipo: 'erro', texto: 'Seu navegador não permite usar a localização automática.' });
      return;
    }

    setLocalizacaoCarregando(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocalizacaoCarregando(false);
        const { latitude, longitude } = position.coords;

        setMapCommand({
          id: Date.now(),
          center: [latitude, longitude],
          zoom: Math.max(15, mapViewportInfo?.zoom ?? MAP_ZOOM_PADRAO),
          animate: true
        });

        setFeedback({ tipo: 'sucesso', texto: 'Centralizamos o mapa na sua localização atual.' });
      },
      () => {
        setLocalizacaoCarregando(false);
        setFeedback({ tipo: 'erro', texto: 'Não foi possível obter sua localização.' });
      },
      {
        enableHighAccuracy: false,
        timeout: 8000
      }
    );
  }, [mapViewportInfo, setFeedback]);

  const handleSuggestionSelect = useCallback((sugestao: GooglePlaceSuggestion) => {
    setCoordenadasSugestao({ latitude: sugestao.latitude, longitude: sugestao.longitude });
    setMapCommand({
      id: Date.now(),
      center: [sugestao.latitude, sugestao.longitude],
      zoom: 17,
      animate: true
    });
    setModalLugarAberto(true);
  }, []);

  const handleGooglePlaceSelect = useCallback((sugestao: GooglePlaceSuggestion) => {
    setGooglePlaceSuggestion(sugestao);
    setCoordenadasSugestao(null);
    setMapCommand({
      id: Date.now(),
      center: [sugestao.latitude, sugestao.longitude],
      zoom: 17,
      animate: true
    });
    setModalLugarAberto(true);
  }, []);

  const handleCriarLugar = useCallback(
    async (dados: {
      nome: string;
      descricao?: string;
      categoria: CategoriaLugar;
      endereco?: string;
      contato?: string;
      latitude: number;
      longitude: number;
      amenidades: Amenidade[];
      googlePlaceId?: string;
    }) => {
      try {
        const resultado = await criarLugar({
          nome: dados.nome.trim(),
          descricao: dados.descricao?.trim() || undefined,
          categoria: dados.categoria,
          endereco: dados.endereco?.trim() || undefined,
          contato: dados.contato?.trim() || undefined,
          latitude: dados.latitude,
          longitude: dados.longitude,
          amenidades: dados.amenidades ?? [],
          googlePlaceId: dados.googlePlaceId
        });

        setFeedback({ tipo: 'sucesso', texto: 'Lugar cadastrado com sucesso! 🎉' });
        await refetch();
        setLugarSelecionadoId(resultado._id);
      } catch (error) {
        const mensagem = error instanceof Error ? error.message : 'Não foi possível cadastrar o lugar.';
        setFeedback({ tipo: 'erro', texto: mensagem });
        throw error;
      }
    },
    [refetch]
  );

  const abrirModalAvaliacao = useCallback(() => {
    if (detalhesLugar) {
      setModalAvaliacaoAberto(true);
    }
  }, [detalhesLugar]);

  const handleCriarAvaliacao = useCallback(
    async (dados: { nota: number; comentario?: string; marcadores: string[] }) => {
      if (!lugarSelecionadoId) {
        throw new Error('Selecione um lugar antes de avaliar.');
      }

      try {
        await criarAvaliacao(lugarSelecionadoId, {
          nota: dados.nota,
          comentario: dados.comentario?.trim() || undefined,
          marcadores: dados.marcadores ?? []
        });

        setFeedback({ tipo: 'sucesso', texto: 'Avaliação registrada! Obrigado por contribuir ❤️' });
        await Promise.all([refetch(), refetchDetalhes()]);
      } catch (error) {
        const mensagem = error instanceof Error ? error.message : 'Não foi possível enviar a avaliação.';
        setFeedback({ tipo: 'erro', texto: mensagem });
        throw error;
      }
    },
    [lugarSelecionadoId, refetch, refetchDetalhes]
  );

  return (
    <section className="map-page">
      {/* Alertas de feedback */}
      {feedback && (
        <div className={`map-page__alert map-page__alert--${feedback.tipo}`}>
          {feedback.tipo === 'erro' ? <AlertCircle size={18} /> : <ShieldCheck size={18} />}
          <span>{feedback.texto}</span>
        </div>
      )}

      {erro && (
        <div className="map-page__alert map-page__alert--erro">
          <AlertCircle size={18} />
          <span>{erro}</span>
        </div>
      )}

      {/* Mapa como elemento principal */}
      <div className="map-page__map-container">
        <PlacesMap
          lugares={lugares}
          selecionadoId={lugarSelecionadoId}
          onSelect={handleSelectLugar}
          onMapClick={handleMapClick}
          onViewportChange={handleViewportChange}
          viewportCommand={mapCommand}
          sugestoesGoogle={sugestoesGoogle}
          onSuggestionSelect={handleSuggestionSelect}
          onGooglePlaceSelect={handleGooglePlaceSelect}
        />

        {/* Estados de loading e vazio */}
        {carregando && (
          <div className="map-page__loading">
            <Loader2 className="spin" size={24} />
            <span>Carregando lugares...</span>
          </div>
        )}

        {!carregando && carregandoSugestoes && (
          <div className="map-page__loading map-page__loading--overlay">
            <Loader2 className="spin" size={20} />
            <span>Buscando lugares próximos…</span>
          </div>
        )}

        {!carregando && lugares.length === 0 && (
          <div className="map-page__empty">
            <MapPin size={28} />
            <span>Que tal ser a primeira pessoa a cadastrar um lugar seguro por aqui?</span>
            <button type="button" onClick={() => abrirCadastroLugar()} className="pill-button pill-button--primary">
              <PlusCircle size={18} /> Cadastrar agora
            </button>
          </div>
        )}

        {erroSugestoes && (
          <div className="map-page__alert map-page__alert--erro map-page__alert--floating">
            <AlertCircle size={16} />
            <span>{erroSugestoes}</span>
          </div>
        )}
      </div>

      {/* Controles flutuantes */}
      <div className="map-page__controls">
        {/* Controles principais */}
        <div className="map-page__controls-group">
          <button
            type="button"
            className="map-page__control-btn map-page__control-btn--primary"
            onClick={() => abrirCadastroLugar()}
            title="Cadastrar novo lugar"
          >
            <PlusCircle size={20} />
          </button>

          <button
            type="button"
            className={`map-page__control-btn ${showFilters ? 'map-page__control-btn--active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
            title="Filtros"
          >
            <Globe2 size={20} />
          </button>

          <button
            type="button"
            className={`map-page__control-btn ${showPlacesList ? 'map-page__control-btn--active' : ''}`}
            onClick={() => setShowPlacesList(!showPlacesList)}
            title={`Ver lista (${lugares.length})`}
          >
            <MapPin size={20} />
            {lugares.length > 0 && <span className="map-page__control-badge">{lugares.length}</span>}
          </button>
        </div>

        {/* Controles secundários */}
        <div className="map-page__controls-group">
          <button
            type="button"
            className={`map-page__control-btn ${usarAreaVisivel ? 'map-page__control-btn--active' : ''}`}
            onClick={toggleAreaVisivel}
            disabled={!mapViewportInfo}
            title={usarAreaVisivel ? 'Remover filtro de área' : 'Filtrar pela área visível'}
          >
            <Globe2 size={18} />
          </button>

          <button
            type="button"
            className="map-page__control-btn"
            onClick={handleGeolocate}
            disabled={localizacaoCarregando}
            title="Ir para minha localização"
          >
            {localizacaoCarregando ? <Loader2 size={18} className="spin" /> : <Crosshair size={18} />}
          </button>

          <button
            type="button"
            className="map-page__control-btn"
            onClick={handleResetView}
            title="Recentrar mapa"
          >
            <Navigation2 size={18} />
          </button>
        </div>
      </div>

      {/* Panel de filtros (aparece quando ativado) */}
      {showFilters && (
        <div className="map-page__panel map-page__panel--filters">
          <div className="map-page__panel-header">
            <h3>Filtros</h3>
            <button
              type="button"
              className="map-page__panel-close"
              onClick={() => setShowFilters(false)}
            >
              ×
            </button>
          </div>
          <FilterPanel filtros={filtros} onChange={definirFiltros} />
          {usarAreaVisivel && (
            <div className="map-page__area-hint">
              <Globe2 size={14} />
              <span>Filtro de área ativo</span>
            </div>
          )}
        </div>
      )}

      {/* Panel de lista de lugares (aparece quando ativado) */}
      {showPlacesList && (
        <div className="map-page__panel map-page__panel--places">
          <div className="map-page__panel-header">
            <h3>Lugares ({lugares.length})</h3>
            <button
              type="button"
              className="map-page__panel-close"
              onClick={() => setShowPlacesList(false)}
            >
              ×
            </button>
          </div>
          <div className="map-page__panel-content">
            <PlaceList
              lugares={lugares}
              carregando={carregando}
              selecionadoId={lugarSelecionadoId}
              onSelect={handleSelectLugar}
            />
          </div>
        </div>
      )}

      {/* Panel de detalhes do lugar selecionado */}
      {lugarSelecionado && (
        <div className="map-page__panel map-page__panel--details">
          <div className="map-page__panel-header">
            <h3>{lugarSelecionado.nome}</h3>
            <button
              type="button"
              className="map-page__panel-close"
              onClick={() => setLugarSelecionadoId(null)}
            >
              ×
            </button>
          </div>
          <div className="map-page__panel-content">
            {erroDetalhes ? (
              <div className="map-page__panel-error">
                <AlertCircle size={20} />
                <p>{erroDetalhes}</p>
              </div>
            ) : (
              <PlaceDetailPanel lugar={detalhesLugar} carregando={carregandoDetalhes} onAbrirAvaliacao={abrirModalAvaliacao} />
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      <PlaceFormModal
        aberto={modalLugarAberto}
        onClose={() => {
          setModalLugarAberto(false);
          setGooglePlaceSuggestion(null);
          setCoordenadasSugestao(null);
        }}
        onSubmit={handleCriarLugar}
        coordenadasSugestao={coordenadasSugestao}
        googlePlaceSuggestion={googlePlaceSuggestion}
      />

      <ReviewFormModal
        aberto={modalAvaliacaoAberto}
        onClose={() => setModalAvaliacaoAberto(false)}
        onSubmit={handleCriarAvaliacao}
      />
    </section>
  );
}
