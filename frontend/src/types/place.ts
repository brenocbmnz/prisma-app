export type CategoriaLugar =
  | 'cafe'
  | 'bar'
  | 'saude'
  | 'educacao'
  | 'cultura'
  | 'servico'
  | 'outro';

export type Amenidade =
  | 'banheiro_genero_neutro'
  | 'treinamento_pronomes'
  | 'apoio_trans'
  | 'acessibilidade'
  | 'seguranca'
  | 'wifi_gratuito'
  | 'pet_friendly'
  | 'outros';

export interface BasePlace {
  _id: string;
  nome: string;
  descricao?: string;
  categoria: CategoriaLugar;
  latitude: number;
  longitude: number;
  endereco?: string;
  contato?: string;
  amenidades: Amenidade[];
  criadoEm: string;
  atualizadoEm: string;
  googlePlaceId?: string; // ID do local do Google Maps, se criado a partir de um
}

export interface Place extends BasePlace {
  mediaNota: number | null;
  totalAvaliacoes: number;
}

export interface ViewportBounds {
  norte: number;
  sul: number;
  leste: number;
  oeste: number;
}

export interface Review {
  _id: string;
  nota: number;
  comentario?: string;
  marcadores: string[];
  criadoEm: string;
  atualizadoEm: string;
}

export interface PlaceDetalhado extends Place {
  avaliacoes: Review[];
}

export interface PlaceFilters {
  categoria?: CategoriaLugar | 'todos';
  amenidades?: Amenidade[];
  notaMinima?: number;
  busca?: string;
  bounds?: ViewportBounds;
}

export interface GooglePlaceSuggestion {
  placeId: string;
  nome: string;
  endereco: string;
  latitude: number;
  longitude: number;
  rating?: number;
  totalAvaliacoes?: number;
  tipos: string[];
  abertoAgora?: boolean;
  referencia?: string;
  origem: 'google';
}
