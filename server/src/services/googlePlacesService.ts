import { GOOGLE_PLACES_API_KEY } from '../config/env';

export interface GooglePlacesRequest {
  latitude: number;
  longitude: number;
  radius: number;
  keyword?: string;
  type?: string;
}

export interface GooglePlaceResult {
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

interface GooglePlacesApiResponse {
  results: Array<{
    place_id: string;
    name: string;
    vicinity?: string;
    formatted_address?: string;
    geometry: {
      location: {
        lat: number;
        lng: number;
      };
    };
    rating?: number;
    user_ratings_total?: number;
    types?: string[];
    opening_hours?: {
      open_now?: boolean;
    };
    reference?: string;
  }>;
  status: string;
  error_message?: string;
  next_page_token?: string;
}

export class GooglePlacesError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = 'GooglePlacesError';
    this.statusCode = statusCode;
  }
}

export async function buscarLugaresGoogle(request: GooglePlacesRequest): Promise<GooglePlaceResult[]> {
  if (!GOOGLE_PLACES_API_KEY) {
    throw new GooglePlacesError('Chave da API do Google Places não configurada.', 503);
  }

  const baseUrl = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json');
  baseUrl.searchParams.set('key', GOOGLE_PLACES_API_KEY);
  baseUrl.searchParams.set('location', `${request.latitude},${request.longitude}`);
  baseUrl.searchParams.set('radius', request.radius.toString());

  if (request.keyword) {
    baseUrl.searchParams.set('keyword', request.keyword);
  }

  if (request.type) {
    baseUrl.searchParams.set('type', request.type);
  }

  const response = await fetch(baseUrl);

  if (!response.ok) {
    throw new GooglePlacesError(`Falha ao consultar Google Places (status ${response.status}).`, response.status);
  }

  const data = (await response.json()) as GooglePlacesApiResponse;

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    const message = data.error_message ?? `Resposta inesperada do Google Places: ${data.status}`;
    throw new GooglePlacesError(message, data.status === 'OVER_QUERY_LIMIT' ? 429 : 502);
  }

  return (data.results ?? []).map((result) => ({
    placeId: result.place_id,
    nome: result.name,
    endereco: result.formatted_address ?? result.vicinity ?? 'Endereço não informado',
    latitude: result.geometry.location.lat,
    longitude: result.geometry.location.lng,
    rating: result.rating,
    totalAvaliacoes: result.user_ratings_total,
    tipos: result.types ?? [],
    abertoAgora: result.opening_hours?.open_now,
    referencia: result.reference,
    origem: 'google'
  }));
}
