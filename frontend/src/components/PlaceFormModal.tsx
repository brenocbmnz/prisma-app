import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin } from 'lucide-react';
import { Modal } from './Modal';
import { AMENITIES_LABELS, CATEGORY_OPTIONS } from '../config/options';
import type { Amenidade, CategoriaLugar, GooglePlaceSuggestion } from '../types/place';
import { loadGoogleMapsApi } from '../utils/googleMapsLoader';

const DEFAULT_COORDENADAS = { latitude: -28.6775, longitude: -49.3692 };
const MAP_ZOOM = 15;

const categoriaSchema = z.enum(['cafe', 'bar', 'saude', 'educacao', 'cultura', 'servico', 'outro'] satisfies CategoriaLugar[]);
const amenidadeSchema = z.enum([
  'banheiro_genero_neutro',
  'treinamento_pronomes',
  'apoio_trans',
  'acessibilidade',
  'seguranca',
  'wifi_gratuito',
  'pet_friendly',
  'outros'
] satisfies Amenidade[]);

const schema = z.object({
  nome: z.string().min(3, 'Informe um nome com pelo menos 3 caracteres'),
  descricao: z.string().max(500, 'Descrição muito longa').optional(),
  categoria: categoriaSchema,
  endereco: z.string().max(255, 'Endereço muito longo').optional(),
  contato: z.string().max(255, 'Contato muito longo').optional(),
  latitude: z
    .number()
    .refine((valor) => !Number.isNaN(valor), 'Informe uma latitude válida')
    .min(-90, 'Latitude deve ser maior ou igual a -90')
    .max(90, 'Latitude deve ser menor ou igual a 90'),
  longitude: z
    .number()
    .refine((valor) => !Number.isNaN(valor), 'Informe uma longitude válida')
    .min(-180, 'Longitude deve ser maior ou igual a -180')
    .max(180, 'Longitude deve ser menor ou igual a 180'),
  amenidades: z.array(amenidadeSchema),
  googlePlaceId: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

interface PlaceFormModalProps {
  aberto: boolean;
  onClose: () => void;
  onSubmit: (dados: FormValues) => Promise<void>;
  coordenadasSugestao?: { latitude: number; longitude: number } | null;
  googlePlaceSuggestion?: GooglePlaceSuggestion | null;
}

interface CoordinateSelectorProps {
  latitude: number;
  longitude: number;
  onChange: (latitude: number, longitude: number) => void;
}

function CoordinateSelector({ latitude, longitude, onChange }: CoordinateSelectorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
    const [erroMapa, setErroMapa] = useState<string | null>(null);
    const initialPositionRef = useRef<google.maps.LatLngLiteral>({ lat: latitude, lng: longitude });

  useEffect(() => {
    let cancelado = false;
    let clickListener: google.maps.MapsEventListener | null = null;

    loadGoogleMapsApi()
      .then((googleLib) => {
        if (cancelado || !containerRef.current) {
          return;
        }

          const position = initialPositionRef.current;

        const map = new googleLib.maps.Map(containerRef.current, {
          center: position,
          zoom: MAP_ZOOM,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false
        });

        mapRef.current = map;
        markerRef.current = new googleLib.maps.Marker({
          map,
          position,
          draggable: false
        });

        clickListener = map.addListener('click', (event: google.maps.MapMouseEvent) => {
          if (!event.latLng) return;
          const lat = Number(event.latLng.lat().toFixed(6));
          const lng = Number(event.latLng.lng().toFixed(6));

          markerRef.current?.setPosition(event.latLng);
          onChange(lat, lng);
        });
      })
      .catch((error: unknown) => {
        console.error('Erro ao carregar mapa de coordenadas', error);
        if (!cancelado) {
          setErroMapa('Não foi possível carregar o mapa para selecionar coordenadas.');
        }
      });

    return () => {
      cancelado = true;
      clickListener?.remove();
      markerRef.current?.setMap(null);
      markerRef.current = null;
      mapRef.current = null;
    };
  }, [onChange]);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current) {
      return;
    }

    const position: google.maps.LatLngLiteral = { lat: latitude, lng: longitude };
    markerRef.current.setPosition(position);
    mapRef.current.panTo(position);
  }, [latitude, longitude]);

  return (
    <div className="form__coordinates-map">
      <div ref={containerRef} className="form__coordinates-map-canvas" />
      {erroMapa ? <p className="form__coordinates-map-error">{erroMapa}</p> : null}
    </div>
  );
}

export function PlaceFormModal({ aberto, onClose, onSubmit, coordenadasSugestao, googlePlaceSuggestion }: PlaceFormModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    reset,
    setValue
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nome: '',
      descricao: '',
      categoria: 'cafe',
      endereco: '',
      contato: '',
      latitude: DEFAULT_COORDENADAS.latitude,
      longitude: DEFAULT_COORDENADAS.longitude,
      amenidades: [],
      googlePlaceId: undefined
    }
  });

  const latitudeAtual = watch('latitude');
  const longitudeAtual = watch('longitude');
  const amenidadesSelecionadas = watch('amenidades') ?? [];

  useEffect(() => {
    if (aberto && googlePlaceSuggestion) {
      // Preencher com dados do Google Maps
      setValue('nome', googlePlaceSuggestion.nome);
      setValue('endereco', googlePlaceSuggestion.endereco);
      setValue('latitude', googlePlaceSuggestion.latitude);
      setValue('longitude', googlePlaceSuggestion.longitude);
      setValue('googlePlaceId', googlePlaceSuggestion.placeId);
    } else if (aberto && coordenadasSugestao) {
      setValue('latitude', coordenadasSugestao.latitude);
      setValue('longitude', coordenadasSugestao.longitude);
    }
  }, [aberto, coordenadasSugestao, googlePlaceSuggestion, setValue]);

  const handleSelecionarCoordenadas = useCallback(
    (latitude: number, longitude: number) => {
      setValue('latitude', Number(latitude.toFixed(6)), { shouldValidate: true, shouldDirty: true });
      setValue('longitude', Number(longitude.toFixed(6)), { shouldValidate: true, shouldDirty: true });
    },
    [setValue]
  );

  const mensagensErro = useMemo(() => {
    return Object.values(errors)
      .map((erro) => erro?.message)
      .filter(Boolean)
      .join(' • ');
  }, [errors]);

  const submit = handleSubmit(async (values: FormValues) => {
    await onSubmit(values);
    reset();
    onClose();
  });

  const latitudeParaMapa = Number.isFinite(latitudeAtual) ? latitudeAtual : DEFAULT_COORDENADAS.latitude;
  const longitudeParaMapa = Number.isFinite(longitudeAtual) ? longitudeAtual : DEFAULT_COORDENADAS.longitude;

  return (
    <Modal
      aberto={aberto}
      onClose={onClose}
      titulo={googlePlaceSuggestion ? "Adicionar local do Google Maps" : "Cadastrar novo lugar seguro"}
      descricao={googlePlaceSuggestion ? "Transforme este local em um espaço Pride" : "Compartilhe um espaço acolhedor com a comunidade Prism"}
      largura="lg"
    >
      <form className="form" onSubmit={submit}>
        <input type="hidden" {...register('googlePlaceId')} />
        
        {googlePlaceSuggestion && (
          <div className="form__google-info">
            <div className="form__google-badge">
              📍 Local do Google Maps
            </div>
            <p>Este local será identificado com a borda rainbow no mapa, mostrando que faz parte da rede Prism!</p>
          </div>
        )}
        
        <div className="form__grid">
          <label>
            <span>Nome do lugar</span>
            <input type="text" {...register('nome')} placeholder="Ex: Café Arco-Íris" />
          </label>

          <label>
            <span>Categoria</span>
            <select {...register('categoria')}>
              {CATEGORY_OPTIONS.filter((categoria) => categoria.value !== 'todos').map((categoria) => (
                <option key={categoria.value} value={categoria.value}>
                  {categoria.label}
                </option>
              ))}
            </select>
          </label>

          <label className="form__col-span">
            <span>Descrição</span>
            <textarea rows={3} {...register('descricao')} placeholder="Conte o que torna este lugar especial e acolhedor." />
          </label>

          <label>
            <span>Endereço</span>
            <input type="text" {...register('endereco')} placeholder="Rua, número, bairro" />
          </label>

          <label>
            <span>Contato</span>
            <input type="text" {...register('contato')} placeholder="Telefone, Instagram ou site" />
          </label>

          <div className="form__coordinates">
            <div className="form__coordinates-header">
              <MapPin size={16} />
              <span>Coordenadas geográficas</span>
            </div>

            <CoordinateSelector
              latitude={latitudeParaMapa}
              longitude={longitudeParaMapa}
              onChange={handleSelecionarCoordenadas}
            />

            <div className="form__coordinates-grid">
              <label>
                <span>Latitude</span>
                <input type="number" step="any" {...register('latitude', { valueAsNumber: true })} />
              </label>
              <label>
                <span>Longitude</span>
                <input type="number" step="any" {...register('longitude', { valueAsNumber: true })} />
              </label>
            </div>
            <small>
              Clique no mapa para definir a localização exata ou ajuste manualmente as coordenadas.
            </small>
          </div>
        </div>

        <fieldset className="form__amenities">
          <legend>Cuidados que o espaço oferece</legend>
          <div className="form__amenities-grid">
            {Object.entries(AMENITIES_LABELS).map(([valor, rotulo]) => {
              const amenidade = valor as Amenidade;
              const selecionado = amenidadesSelecionadas.includes(amenidade);
              return (
                <label key={amenidade} className={selecionado ? 'ativo' : ''}>
                  <input
                    type="checkbox"
                    value={amenidade}
                    {...register('amenidades')}
                  />
                  <span>{rotulo}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {mensagensErro ? <p className="form__errors">{mensagensErro}</p> : null}

        <footer className="form__footer">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando…' : googlePlaceSuggestion ? 'Adicionar ao Prism' : 'Cadastrar lugar'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
