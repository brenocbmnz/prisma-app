import { useCallback, useEffect, useState } from 'react';
import { type PlaceDetalhado } from '../types/place';
import { buscarLugarDetalhado } from '../services/placeApi';

interface UsePlaceDetailsResult {
  lugar: PlaceDetalhado | null;
  carregando: boolean;
  erro: string | null;
  refetch: () => Promise<void>;
}

export function usePlaceDetails(lugarId: string | null): UsePlaceDetailsResult {
  const [lugar, setLugar] = useState<PlaceDetalhado | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!lugarId) {
      setLugar(null);
      return;
    }

    try {
      setCarregando(true);
      setErro(null);
      const resultado = await buscarLugarDetalhado(lugarId);
      setLugar(resultado);
    } catch (error) {
      if (error instanceof Error) {
        setErro(error.message);
      } else {
        setErro('Não foi possível carregar os detalhes do lugar.');
      }
    } finally {
      setCarregando(false);
    }
  }, [lugarId]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return {
    lugar,
    carregando,
    erro,
    refetch: carregar
  };
}
