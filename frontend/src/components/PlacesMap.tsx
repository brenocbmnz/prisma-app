import { useEffect, useMemo, useRef, useState } from 'react';
import type { GooglePlaceSuggestion, Place, ViewportBounds } from '../types/place';
import { AMENITIES_LABELS } from '../config/options';
import { loadGoogleMapsApi } from '../utils/googleMapsLoader';
import { searchNearbyPlaces } from '../utils/googlePlacesSearch';

import './PlacesMap.css';

type PlacesMapProps = {
  lugares: Place[];
  selecionadoId: string | null;
  onSelect: (id: string) => void;
  onMapClick?: (latitude: number, longitude: number) => void;
  onViewportChange?: (payload: {
    type: 'init' | 'move';
    bounds: ViewportBounds;
    center: { latitude: number; longitude: number };
    zoom: number;
  }) => void;
  viewportCommand?: {
    id: number;
    center: [number, number];
    zoom?: number;
    animate?: boolean;
  } | null;
  sugestoesGoogle?: GooglePlaceSuggestion[];
  onSuggestionSelect?: (suggestion: GooglePlaceSuggestion) => void;
  onGooglePlaceSelect?: (suggestion: GooglePlaceSuggestion) => void;
};

const DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: -28.6775, lng: -49.3692 };
const DEFAULT_ZOOM = 13;

// Função para criar ícone com borda rainbow usando Canvas
function createRainbowMarkerIcon(size: number, hasGoogleIcon: boolean = false): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  
  canvas.width = size;
  canvas.height = size;
  
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size / 2 - 2;
  
  // Desenhar segmentos rainbow manualmente (mais compatível)
  const colors = ['#ff0000', '#ff8000', '#ffff00', '#80ff00', '#00ff00', '#00ffff', '#8000ff', '#ff00ff'];
  const segments = colors.length;
  
  for (let i = 0; i < segments; i++) {
    const startAngle = (i / segments) * 2 * Math.PI - Math.PI / 2;
    const endAngle = ((i + 1) / segments) * 2 * Math.PI - Math.PI / 2;
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
  }
  
  // Borda branca externa
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 3;
  ctx.stroke();
  
  if (hasGoogleIcon) {
    // Círculo branco interno
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 6, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    
    // Ponto vermelho central (simular ícone do Google)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 6, 0, 2 * Math.PI);
    ctx.fillStyle = '#EA4335';
    ctx.fill();
  } else {
    // Círculo translúcido interno
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 6, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  
  return canvas.toDataURL();
}



function createPlacePopupContent(lugar: Place, onSelect: (id: string) => void) {
  const container = document.createElement('div');
  container.className = 'map__popup';

  const title = document.createElement('strong');
  title.textContent = lugar.nome;
  container.appendChild(title);

  if (lugar.descricao) {
    const descricao = document.createElement('p');
    descricao.textContent = lugar.descricao;
    container.appendChild(descricao);
  }

  if (lugar.amenidades.length > 0) {
    const amenidades = document.createElement('div');
    amenidades.className = 'map__popup-amenities';

    lugar.amenidades.slice(0, 3).forEach((amenidade) => {
      const tag = document.createElement('span');
      tag.textContent = AMENITIES_LABELS[amenidade] ?? amenidade;
      amenidades.appendChild(tag);
    });

    container.appendChild(amenidades);
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Ver detalhes';
  button.addEventListener('click', (event) => {
    event.preventDefault();
    onSelect(lugar._id);
  });
  container.appendChild(button);

  return container;
}

function createSuggestionPopupContent(
  sugestao: GooglePlaceSuggestion,
  onSelect?: (suggestion: GooglePlaceSuggestion) => void
) {
  const container = document.createElement('div');
  container.className = 'map__popup map__popup--google';

  const title = document.createElement('strong');
  title.textContent = sugestao.nome;
  container.appendChild(title);

  const endereco = document.createElement('p');
  endereco.textContent = sugestao.endereco;
  container.appendChild(endereco);

  if (typeof sugestao.rating === 'number') {
    const rating = document.createElement('span');
    rating.className = 'map__popup-rating';
    rating.textContent = `⭐ ${sugestao.rating.toFixed(1)} (${sugestao.totalAvaliacoes ?? 0})`;
    container.appendChild(rating);
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Usar esta localização';
  button.addEventListener('click', (event) => {
    event.preventDefault();
    onSelect?.(sugestao);
  });
  container.appendChild(button);

  return container;
}

export function PlacesMap({
  lugares,
  selecionadoId,
  onSelect,
  onMapClick,
  onViewportChange,
  viewportCommand,
  sugestoesGoogle,
  onSuggestionSelect,
  onGooglePlaceSelect
}: PlacesMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const googleRef = useRef<typeof google | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const suggestionWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const placeMarkersRef = useRef(new Map<string, google.maps.Marker>());
  const suggestionMarkersRef = useRef(new Map<string, google.maps.Marker>());
  const googlePlaceMarkersRef = useRef(new Map<string, google.maps.Marker>());
  const initialViewportEmittedRef = useRef(false);
  const lastCommandIdRef = useRef<number | null>(null);
  const lastSelectedIdRef = useRef<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [nearbyGooglePlaces, setNearbyGooglePlaces] = useState<GooglePlaceSuggestion[]>([]);

  const selectedPlace = useMemo(
    () => lugares.find((item) => item._id === selecionadoId) ?? null,
    [lugares, selecionadoId]
  );

  useEffect(() => {
    let cancelled = false;
    const listeners: google.maps.MapsEventListener[] = [];

    loadGoogleMapsApi()
      .then((googleLib) => {
        if (cancelled || !containerRef.current) {
          return;
        }

        googleRef.current = googleLib;
        const map = new googleLib.maps.Map(containerRef.current, {
          center: selectedPlace
            ? { lat: selectedPlace.latitude, lng: selectedPlace.longitude }
            : DEFAULT_CENTER,
          zoom: DEFAULT_ZOOM,
          mapId: (import.meta.env.VITE_GOOGLE_MAP_ID as string | undefined) || undefined,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: true,
          gestureHandling: 'greedy'
        });

        mapRef.current = map;
        infoWindowRef.current = new googleLib.maps.InfoWindow();
        suggestionWindowRef.current = new googleLib.maps.InfoWindow();

        if (onMapClick) {
          listeners.push(
            map.addListener('click', async (event: google.maps.MapMouseEvent) => {
              infoWindowRef.current?.close();
              suggestionWindowRef.current?.close();

              if (!event.latLng) {
                return;
              }

              const lat = event.latLng.lat();
              const lng = event.latLng.lng();

              // Buscar locais próximos do Google Maps
              console.log(`🔍 Buscando locais próximos em ${lat}, ${lng}`);
              const nearbyPlaces = await searchNearbyPlaces(lat, lng, 100); // 100 metros de raio
              
              console.log(`📍 Encontrados ${nearbyPlaces.length} locais próximos:`, nearbyPlaces);
              
              if (nearbyPlaces.length > 0) {
                // Se encontrou locais próximos, mostrar opção de usar um deles
                setNearbyGooglePlaces(nearbyPlaces);
                
                // Mostrar o primeiro local encontrado
                const closestPlace = nearbyPlaces[0];
                console.log(`🎯 Selecionando local mais próximo: ${closestPlace.nome}`);
                if (onGooglePlaceSelect) {
                  onGooglePlaceSelect(closestPlace);
                }
              } else {
                // Se não encontrou locais próximos, usar clique normal
                console.log(`➕ Nenhum local próximo encontrado, abrindo criação manual`);
                onMapClick(lat, lng);
              }
            })
          );
        }

        if (onViewportChange) {
          const emitirViewport = (tipo: 'init' | 'move') => {
            const bounds = map.getBounds();
            const center = map.getCenter();
            const zoom = map.getZoom();
            if (!bounds || !center || zoom == null) return;
            const json = bounds.toJSON();

            onViewportChange({
              type: tipo,
              bounds: {
                norte: json.north,
                sul: json.south,
                leste: json.east,
                oeste: json.west
              },
              center: {
                latitude: center.lat(),
                longitude: center.lng()
              },
              zoom
            });
          };

          listeners.push(
            map.addListener('idle', () => {
              const tipo = initialViewportEmittedRef.current ? 'move' : 'init';
              emitirViewport(tipo);
              initialViewportEmittedRef.current = true;
            })
          );
        }
      })
      .catch((error: unknown) => {
        console.error('Erro ao carregar Google Maps', error);
        setLoadError('Não foi possível carregar o mapa do Google. Verifique sua configuração.');
      });

    const placeMarkers = placeMarkersRef.current;
    const suggestionMarkers = suggestionMarkersRef.current;
    const googlePlaceMarkers = googlePlaceMarkersRef.current;

    return () => {
      cancelled = true;

      listeners.forEach((listener) => listener.remove());
      listeners.length = 0;

      placeMarkers.forEach((marker) => { marker.setMap(null); });
      placeMarkers.clear();

      suggestionMarkers.forEach((marker) => { marker.setMap(null); });
      suggestionMarkers.clear();

      googlePlaceMarkers.forEach((marker) => { marker.setMap(null); });
      googlePlaceMarkers.clear();

      infoWindowRef.current?.close();
      suggestionWindowRef.current?.close();
      mapRef.current = null;
      googleRef.current = null;
    };
  }, [onMapClick, onViewportChange, selectedPlace, onGooglePlaceSelect]);

  useEffect(() => {
    const map = mapRef.current;
    const googleLib = googleRef.current;

    if (!map || !googleLib) {
      return;
    }

    const markers = placeMarkersRef.current;
    const idsAtuais = new Set(lugares.map((item) => item._id));

    markers.forEach((marker, id) => {
      if (!idsAtuais.has(id)) {
        marker.setMap(null);
        markers.delete(id);
      }
    });

    lugares.forEach((lugar) => {
      const position: google.maps.LatLngLiteral = { lat: lugar.latitude, lng: lugar.longitude };
      let marker = markers.get(lugar._id);

      if (!marker) {
        marker = new googleLib.maps.Marker({
          position,
          map,
          title: lugar.nome
        });

        marker.addListener('click', (event: google.maps.MapMouseEvent) => {
          event.domEvent?.stopPropagation?.();
          console.log(`🖱️ Clique no marcador "${lugar.nome}" (ID: ${lugar._id})`);
          
          onSelect(lugar._id);

          if (!infoWindowRef.current) return;
          const content = createPlacePopupContent(lugar, onSelect);
          infoWindowRef.current.setContent(content);
          infoWindowRef.current.open({ map, anchor: marker! });
          
          console.log(`📋 Popup aberto para "${lugar.nome}"`);
        });

        markers.set(lugar._id, marker);
      } else {
        marker.setPosition(position);
      }

      const selecionado = selecionadoId === lugar._id;
      const temGooglePlaceId = !!lugar.googlePlaceId;
      
      // Debug logs
      console.log(`🔄 Renderizando marcador para "${lugar.nome}":`, {
        temGooglePlaceId,
        googlePlaceId: lugar.googlePlaceId,
        selecionado,
        markerExists: !!marker,
        isNewMarker: !markers.has(lugar._id)
      });
      
      // Aplicar ícone baseado no tipo e seleção
      const scale = selecionado ? 16 : 12;
      
      const iconConfig = {
        path: googleLib.maps.SymbolPath.CIRCLE,
        scale,
        fillOpacity: 1,
        strokeOpacity: 1,
        strokeWeight: selecionado ? 4 : 3
      };
      
      if (temGooglePlaceId) {
        // Local do Google Maps - rosa com borda dourada
        Object.assign(iconConfig, {
          fillColor: '#FF1493',  // Rosa vibrante
          strokeColor: '#FFD700'  // Borda dourada
        });
        console.log(`🌈 Aplicando ícone Google Maps para "${lugar.nome}" (selecionado: ${selecionado})`);
      } else {
        // Local manual - roxo com borda rosa
        Object.assign(iconConfig, {
          fillColor: '#6B4EFC',  // Roxo padrão
          strokeColor: '#FF1493'  // Borda rosa
        });
        console.log(`⭐ Aplicando ícone manual para "${lugar.nome}" (selecionado: ${selecionado})`);
      }
      
      // Aplicar o ícone
      marker.setIcon(iconConfig);
      
      // Verificar se o ícone foi aplicado
      setTimeout(() => {
        const currentIcon = marker.getIcon();
        console.log(`✅ Verificação do ícone para "${lugar.nome}":`, {
          iconSet: !!currentIcon,
          visible: marker.getVisible(),
          map: !!marker.getMap()
        });
      }, 100);
      
      marker.setZIndex(selecionado ? 40 : 20);
    });
  }, [lugares, onSelect, selecionadoId]);

  // Efeito separado para forçar re-aplicação dos ícones quando seleção muda
  useEffect(() => {
    console.log(`🎯 Seleção mudou para ID: ${selecionadoId}`);
    
    const markers = placeMarkersRef.current;
    const googleLib = googleRef.current;
    
    if (!googleLib || markers.size === 0) return;
    
    // Re-aplicar ícones para todos os marcadores após um delay
    setTimeout(() => {
      console.log(`🔄 Forçando re-aplicação de ícones para ${markers.size} marcadores`);
      
      lugares.forEach((lugar) => {
        const marker = markers.get(lugar._id);
        if (!marker) return;
        
        const selecionado = selecionadoId === lugar._id;
        const temGooglePlaceId = !!lugar.googlePlaceId;
        const scale = selecionado ? 16 : 12;
        
        const iconConfig = {
          path: googleLib.maps.SymbolPath.CIRCLE,
          scale,
          fillOpacity: 1,
          strokeOpacity: 1,
          strokeWeight: selecionado ? 4 : 3,
          fillColor: temGooglePlaceId ? '#FF1493' : '#6B4EFC',
          strokeColor: temGooglePlaceId ? '#FFD700' : '#FF1493'
        };
        
        marker.setIcon(iconConfig);
        console.log(`🔧 Ícone re-aplicado para "${lugar.nome}" (selecionado: ${selecionado})`);
      });
    }, 100);
  }, [selecionadoId, lugares]);

  useEffect(() => {
    const map = mapRef.current;
    const googleLib = googleRef.current;

    if (!map || !googleLib) {
      return;
    }

    const markers = suggestionMarkersRef.current;
    const idsAtuais = new Set((sugestoesGoogle ?? []).map((item) => item.placeId));

    markers.forEach((marker, id) => {
      if (!idsAtuais.has(id)) {
        marker.setMap(null);
        markers.delete(id);
      }
    });

    (sugestoesGoogle ?? []).forEach((sugestao) => {
      const position: google.maps.LatLngLiteral = { lat: sugestao.latitude, lng: sugestao.longitude };
      let marker = markers.get(sugestao.placeId);

      if (!marker) {
        marker = new googleLib.maps.Marker({
          position,
          map,
          title: sugestao.nome,
          icon: {
            path: googleLib.maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#FF6B6B',
            fillOpacity: 0.92,
            strokeColor: '#ffffff',
            strokeWeight: 2
          }
        });

        marker.addListener('click', (event: google.maps.MapMouseEvent) => {
          event.domEvent?.stopPropagation?.();
          if (!suggestionWindowRef.current) return;
          const content = createSuggestionPopupContent(sugestao, onSuggestionSelect);
          suggestionWindowRef.current.setContent(content);
          suggestionWindowRef.current.open({ map, anchor: marker! });
        });

        markers.set(sugestao.placeId, marker);
      } else {
        marker.setPosition(position);
      }
    });
  }, [sugestoesGoogle, onSuggestionSelect]);

  // Effect para mostrar locais próximos do Google Maps quando encontrados
  useEffect(() => {
    const map = mapRef.current;
    const googleLib = googleRef.current;

    if (!map || !googleLib || nearbyGooglePlaces.length === 0) {
      return;
    }

    const markers = googlePlaceMarkersRef.current;
    
    // Limpar marcadores existentes
    markers.forEach((marker) => { marker.setMap(null); });
    markers.clear();

    nearbyGooglePlaces.forEach((place) => {
      const position: google.maps.LatLngLiteral = { lat: place.latitude, lng: place.longitude };
      
      const marker = new googleLib.maps.Marker({
        position,
        map,
        title: place.nome,
        icon: {
          path: googleLib.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#EA4335',
          fillOpacity: 0.9,
          strokeColor: '#ffffff',
          strokeOpacity: 1,
          strokeWeight: 2
        },
        zIndex: 30
      });

      marker.addListener('click', (event: google.maps.MapMouseEvent) => {
        event.domEvent?.stopPropagation?.();
        if (onGooglePlaceSelect) {
          onGooglePlaceSelect(place);
        }
      });

      markers.set(place.placeId, marker);
    });

    // Limpar após 10 segundos
    const timeout = setTimeout(() => {
      setNearbyGooglePlaces([]);
    }, 10000);

    return () => {
      clearTimeout(timeout);
    };
  }, [nearbyGooglePlaces, onGooglePlaceSelect]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPlace) {
      return;
    }

    if (lastSelectedIdRef.current === selectedPlace._id) {
      return;
    }

    lastSelectedIdRef.current = selectedPlace._id;
    map.panTo({ lat: selectedPlace.latitude, lng: selectedPlace.longitude });
    if ((map.getZoom() ?? 0) < 14) {
      map.setZoom(14);
    }
  }, [selectedPlace]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !viewportCommand) {
      return;
    }

    if (lastCommandIdRef.current === viewportCommand.id) {
      return;
    }

    lastCommandIdRef.current = viewportCommand.id;

    const target: google.maps.LatLngLiteral = {
      lat: viewportCommand.center[0],
      lng: viewportCommand.center[1]
    };

    if (viewportCommand.animate) {
      map.panTo(target);
    } else {
      map.setCenter(target);
    }

    if (typeof viewportCommand.zoom === 'number') {
      map.setZoom(viewportCommand.zoom);
    }
  }, [viewportCommand]);

  return (
    <div className="map">
      <div ref={containerRef} className="map__container" />
      <div className="map__attribution">Dados geográficos por Google Maps</div>
      {loadError ? <div className="map__error">{loadError}</div> : null}
    </div>
  );
}
