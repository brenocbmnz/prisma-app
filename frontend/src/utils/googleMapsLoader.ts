// Declaração para callback global
declare global {
  interface Window {
    initGoogleMaps?: () => void;
  }
}

let loadPromise: Promise<typeof google> | undefined;

const DEFAULT_LIBRARIES: Array<'places' | 'geometry'> = ['places'];

export function loadGoogleMapsApi(libraries: Array<'places' | 'geometry'> = DEFAULT_LIBRARIES): Promise<typeof google> {
  if (typeof window === 'undefined') {
    throw new Error('Google Maps só pode ser carregado no ambiente do navegador.');
  }

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    throw new Error('VITE_GOOGLE_MAPS_API_KEY não está configurada.');
  }

  if (!loadPromise) {
    // Usar o carregamento padrão do Google Maps sem loader externo
    loadPromise = new Promise((resolve, reject) => {
      // Verificar se o Google Maps já foi carregado
      if (window.google && window.google.maps) {
        resolve(window.google);
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=${libraries.join(',')}&v=weekly&loading=async&callback=initGoogleMaps`;
      script.async = true;
      
      // Callback global para quando o Google Maps carregar
      window.initGoogleMaps = () => {
        delete window.initGoogleMaps;
        if (window.google && window.google.maps) {
          resolve(window.google);
        } else {
          reject(new Error('Google Maps API failed to initialize'));
        }
      };

      script.onerror = () => {
        delete window.initGoogleMaps;
        reject(new Error('Failed to load Google Maps script'));
      };
      
      document.head.appendChild(script);
    });
  }

  return loadPromise;
}
