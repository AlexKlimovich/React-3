import { useNavigate, useParams } from 'react-router';
import { useEffect } from 'react';
import { Spin } from 'antd';
import { withLocalState } from '@/states';
import { State } from './state';
import { WeatherWidget } from '@/modules/weathermodule/components/WeatherWidget';
import { useWeather } from '@/modules/weathermodule/hooks/useWeather';
import '@/modules/weathermodule/style/style.css';
import '@/modules/weathermodule/style/variables.css';
import { useYandexMap } from '@/modules/weathermodule/hooks/useYandexMap';

console.log('stript from USER_ONE component');

const One = withLocalState<unknown, State>(({ state }) => {
  const { user, loading } = state;

  const navigate = useNavigate();

  const { userId } = useParams<{ userId?: string }>();
  const { currentWeather, forecast, fetchWeather } = useWeather(
    'ddd826aab61b18f65ce24e744897ab90',
  );
  const { initMapByAdress } = useYandexMap();

  useEffect(() => {
    if (!userId) return;
    state.load(userId).then((user) => {
      if (user) {
        const script = document.createElement('script');
        script.src = `https://api-maps.yandex.ru/2.1/?apikey=92919462-ef6e-4734-a74e-75d141550eb4
&lang=ru_RU`;
        script.onload = () => {
          window.mapJsLoaded = true;
          initMapByAdress(state.getAddress() || 'г. Минск').then((coords) => {
            const [lat, lon] = coords;
            fetchWeather(lat, lon);
          });
        };
        document.head.appendChild(script);
      }
    });
  }, [userId, state]);

  return (
    <Spin spinning={loading}>
      <button
        onClick={() => {
          void navigate(-1);
        }}
      >
        Back
      </button>
      <div>One: {JSON.stringify(user)}</div>
      <div id="map" className="mapStyle" />
      <WeatherWidget currentWeather={currentWeather} forecast={forecast} />
    </Spin>
  );
}, State);

export default One;
