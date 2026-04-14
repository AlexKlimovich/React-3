import { useRef, useCallback } from 'react';
import type {
  YMapsMap,
  YMapsPlacemark,
  YMapsEvent,
} from '@/modules/weathermodule/types/index';

interface MarkerEntry {
  id: string;
  placemark: YMapsPlacemark;
}

export function useYandexMap() {
  const mapRef = useRef<YMapsMap | null>(null);
  const markersRef = useRef<MarkerEntry[]>([]);

  const initMap = useCallback(
    (
      coordinate: [number, number],
      onAddressFound: (address: string, coords: string) => void,
    ): Promise<void> => {
      return new Promise((resolve) => {
        window.ymaps.ready(() => {
          const myMap: YMapsMap = new window.ymaps.Map('map', {
            center: coordinate,
            zoom: 10,
          });

          myMap.events.add('mousedown', (e: YMapsEvent) => {
            const coords = e.get<[number, number]>('coords');

            setTimeout(() => {
              void window.ymaps
                .geocode(coords)
                .then((res: YMapsGeocodeResponse) => {
                  const firstResult = res.geoObjects.get(0);

                  const rawValue = firstResult?.properties?.get('text');
                  const address = typeof rawValue === 'string' ? rawValue : '';

                  onAddressFound(address, coords.join(','));
                })
                .catch((err: unknown) => {
                  console.error('Geocode error:', err);
                });
            }, 100);
          });

          mapRef.current = myMap;
          resolve();
        });
      });
    },
    [],
  );

  const initMapByAdress = useCallback(
    (address: string): Promise<[number, number]> => {
      return new Promise((resolve, reject) => {
        // ❌ Было: async () => { ... }
        // ✅ Стало: обычная функция + .then() или IIFE

        window.ymaps.ready(() => {
          // Вариант А: Обёртка в IIFE (немедленно вызываемая асинхронная функция)
          void (async () => {
            try {
              const geocodeRes = await window.ymaps.geocode(address);
              const firstGeoObject = geocodeRes.geoObjects.get(0);

              if (!firstGeoObject) {
                reject(new Error(`Адрес "${address}" не найден на карте`));
                return;
              }

              const coords = firstGeoObject.geometry?.getCoordinates() as [
                number,
                number,
              ];

              const myMap: YMapsMap = new window.ymaps.Map('map', {
                center: coords,
                zoom: 17,
                controls: ['zoomControl'],
              });

              const placemark: YMapsPlacemark = new window.ymaps.Placemark(
                coords,
                {
                  balloonContent: name,
                },
              );

              myMap.geoObjects.add(placemark);

              mapRef.current = myMap;
              resolve(coords);
            } catch (error: unknown) {
              // ✅ Гарантируем, что в reject всегда летит объект Error
              const err =
                error instanceof Error ? error : new Error(String(error));
              reject(err);
            }
          })();
        });
      });
    },
    [], // зависимостей нет, т.к. вся логика внутри
  );

  const addMarker = useCallback(
    (id: string, coords: number[], name: string) => {
      if (!mapRef.current) return;

      // ✅ Placemark теперь типизирован
      const placemark: YMapsPlacemark = new window.ymaps.Placemark(coords, {
        balloonContent: name,
      });

      mapRef.current.geoObjects.add(placemark);
      markersRef.current.push({ id, placemark });
      mapRef.current.panTo(coords, { duration: 500 });
    },
    [],
  );

  const removeMarker = useCallback((id: string) => {
    if (!mapRef.current) return;
    const marker = markersRef.current.find((m) => m.id === id);
    if (marker) {
      mapRef.current.geoObjects.remove(marker.placemark);
      markersRef.current = markersRef.current.filter((m) => m.id !== id);
    }
  }, []);

  return { mapRef, initMap, addMarker, removeMarker, initMapByAdress };
}
