"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GooglePlacesError = void 0;
exports.buscarLugaresGoogle = buscarLugaresGoogle;
const env_1 = require("../config/env");
class GooglePlacesError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.name = 'GooglePlacesError';
        this.statusCode = statusCode;
    }
}
exports.GooglePlacesError = GooglePlacesError;
async function buscarLugaresGoogle(request) {
    if (!env_1.GOOGLE_PLACES_API_KEY) {
        throw new GooglePlacesError('Chave da API do Google Places não configurada.', 503);
    }
    const baseUrl = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json');
    baseUrl.searchParams.set('key', env_1.GOOGLE_PLACES_API_KEY);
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
    const data = (await response.json());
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
//# sourceMappingURL=googlePlacesService.js.map