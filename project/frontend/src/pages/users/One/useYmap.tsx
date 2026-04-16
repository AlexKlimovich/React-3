import { useEffect, useRef } from 'react';
import { useYandexMap } from '@/modules/weathermodule/hooks/useYandexMap';

const YANDEX_API_KEY = '92919462-ef6e-4734-a74e-75d141550eb4';
const YANDEX_SCRIPT_SRC = `https://api-maps.yandex.ru/2.1/?apikey=${YANDEX_API_KEY}&lang=ru_RU`;

interface MapWidgetProps {
  address?: string;
  onCoordsUpdate: (coords: [number, number] | null) => void;
}

const MapWidget = ({ address, onCoordsUpdate }: MapWidgetProps) => {
  const { initMapByAdress, mapRef } = useYandexMap();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!address || initializedRef.current) return;

    const initMap = () => {
      initializedRef.current = true;
      window.mapJsLoaded = true;

      initMapByAdress(address)
        .then((coords) => {
          onCoordsUpdate(coords);
        })
        .catch((err: unknown) => {
          console.error('Map init error:', err);
          onCoordsUpdate(null);
        });
    };

    if (window.ymaps) {
      initMap();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src^="https://api-maps.yandex.ru"]`,
    );

    if (existing) {
      existing.addEventListener('load', initMap, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = YANDEX_SCRIPT_SRC;
    script.onload = initMap;
    document.head.appendChild(script);

    return () => {
      if (mapRef.current) {
        mapRef.current.destroy();
        mapRef.current = null;
        initializedRef.current = false;
      }
    };
  }, [address]);

  return <div id="map" style={{ width: '40%', height: '400px' }} />;
};

export default MapWidget;
