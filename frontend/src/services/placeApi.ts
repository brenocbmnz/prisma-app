import { api } from './api';
import {
  type Place,
  type PlaceDetalhado,
  type PlaceFilters,
  type Amenidade,
  type CategoriaLugar,
  type GooglePlaceSuggestion
} from '../types/place';

const serializeFilters = (filters: PlaceFilters) => {
  const params = new URLSearchParams();

  if (filters.categoria && filters.categoria !== 'todos') {
    params.set('categoria', filters.categoria);
  }

  if (filters.notaMinima && filters.notaMinima > 0) {
    params.set('notaMinima', filters.notaMinima.toString());
  }

  if (filters.amenidades && filters.amenidades.length > 0) {
    params.set('amenidades', filters.amenidades.join(','));
  }

  if (filters.busca && filters.busca.trim().length > 0) {
    params.set('busca', filters.busca.trim());
  }

  if (filters.bounds) {
    params.set('latitudeMin', filters.bounds.sul.toString());
    params.set('latitudeMax', filters.bounds.norte.toString());
    params.set('longitudeMin', filters.bounds.oeste.toString());
    params.set('longitudeMax', filters.bounds.leste.toString());
  }

  return params;
};

export async function buscarLugares(filters: PlaceFilters): Promise<Place[]> {
  const params = serializeFilters(filters);
  const resposta = await api.get('/lugares', { params });
  return resposta.data.dados as Place[];
}

export async function buscarLugarDetalhado(id: string): Promise<PlaceDetalhado> {
  const resposta = await api.get(`/lugares/${id}`);
  return resposta.data.dados as PlaceDetalhado;
}

export async function criarLugar(payload: {
  nome: string;
  descricao?: string;
  categoria: CategoriaLugar;
  latitude: number;
  longitude: number;
  endereco?: string;
  contato?: string;
  amenidades: Amenidade[];
  googlePlaceId?: string;
}): Promise<PlaceDetalhado> {
  const resposta = await api.post('/lugares', payload);
  return resposta.data.dados as PlaceDetalhado;
}

export async function criarAvaliacao(
  lugarId: string,
  payload: {
    nota: number;
    comentario?: string;
    marcadores: string[];
  }
) {
  const resposta = await api.post(`/lugares/${lugarId}/avaliacoes`, payload);
  return resposta.data.dados;
}

export async function buscarLugaresGoogle(params: {
  latitude: number;
  longitude: number;
  raio?: number;
  palavraChave?: string;
  tipo?: string;
}): Promise<GooglePlaceSuggestion[]> {
  const resposta = await api.get('/lugares/externo/google', {
    params
  });

  return resposta.data.dados as GooglePlaceSuggestion[];
}
