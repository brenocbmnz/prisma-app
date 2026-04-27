import type { GooglePlaceSuggestion } from '../types/place';

export async function searchNearbyPlaces(
  latitude: number,
  longitude: number,
  radius: number = 100 // metros
): Promise<GooglePlaceSuggestion[]> {
  try {
    if (!window.google || !window.google.maps.places) {
      throw new Error('Google Places API não está carregada');
    }

    const location = new google.maps.LatLng(latitude, longitude);
    const service = new google.maps.places.PlacesService(
      document.createElement('div')
    );

    return new Promise((resolve) => {
      const request: google.maps.places.PlaceSearchRequest = {
        location,
        radius,
        type: 'establishment',
      };

      service.nearbySearch(request, (results, status) => {
        if (status !== google.maps.places.PlacesServiceStatus.OK || !results) {
          resolve([]);
          return;
        }

        const suggestions: GooglePlaceSuggestion[] = results
          .filter((place) => place.place_id && place.name && place.geometry?.location)
          .map((place) => ({
            placeId: place.place_id!,
            nome: place.name!,
            endereco: place.vicinity || '',
            latitude: place.geometry!.location!.lat(),
            longitude: place.geometry!.location!.lng(),
            rating: place.rating,
            totalAvaliacoes: place.user_ratings_total,
            tipos: place.types || [],
            abertoAgora: place.opening_hours?.open_now,
            origem: 'google'
          }));

        resolve(suggestions);
      });
    });
  } catch (error) {
    console.error('Erro ao buscar locais do Google:', error);
    return [];
  }
}

export async function getPlaceDetails(placeId: string): Promise<GooglePlaceSuggestion | null> {
  try {
    if (!window.google || !window.google.maps.places) {
      throw new Error('Google Places API não está carregada');
    }

    const service = new google.maps.places.PlacesService(
      document.createElement('div')
    );

    return new Promise((resolve) => {
      const request: google.maps.places.PlaceDetailsRequest = {
        placeId,
        fields: ['place_id', 'name', 'formatted_address', 'geometry', 'rating', 'user_ratings_total', 'types', 'opening_hours']
      };

      service.getDetails(request, (place, status) => {
        if (status !== google.maps.places.PlacesServiceStatus.OK || !place) {
          resolve(null);
          return;
        }

        if (!place.place_id || !place.name || !place.geometry?.location) {
          resolve(null);
          return;
        }

        const suggestion: GooglePlaceSuggestion = {
          placeId: place.place_id,
          nome: place.name,
          endereco: place.formatted_address || '',
          latitude: place.geometry.location.lat(),
          longitude: place.geometry.location.lng(),
          rating: place.rating,
          totalAvaliacoes: place.user_ratings_total,
          tipos: place.types || [],
          abertoAgora: place.opening_hours?.open_now,
          origem: 'google'
        };

        resolve(suggestion);
      });
    });
  } catch (error) {
    console.error('Erro ao buscar detalhes do local:', error);
    return null;
  }
}