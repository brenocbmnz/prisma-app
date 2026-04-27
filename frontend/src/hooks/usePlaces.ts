import { useCallback, useEffect, useState } from 'react';
import { type Place, type PlaceFilters } from '../types/place';
import { buscarLugares } from '../services/placeApi';

interface UsePlacesResult {
  lugares: Place[];
  carregando: boolean;
  erro: string | null;
  refetch: () => Promise<void>;
}

export function usePlaces(filtros: PlaceFilters): UsePlacesResult {
  const [lugares, setLugares] = useState<Place[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setCarregando(true);
      setErro(null);
      const resultado = await buscarLugares(filtros);
      setLugares(resultado);
    } catch (error) {
      if (error instanceof Error) {
        setErro(error.message);
      } else {
        setErro('Não foi possível carregar os lugares.');
      }
    } finally {
      setCarregando(false);
    }
  }, [filtros]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return {
    lugares,
    carregando,
    erro,
    refetch: carregar
  };
}
