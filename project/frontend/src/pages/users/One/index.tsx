import { useNavigate, useParams } from 'react-router';
import { useEffect } from 'react';
import { Spin } from 'antd';
import { withLocalState } from '@/states';
import { State } from './state';
import { WeatherWidget } from '@/modules/weathermodule/components/WeatherWidget';
import { useWeather } from '@/modules/weathermodule/hooks/useWeather';
import '@/modules/weathermodule/style/style.css';
import '@/modules/weathermodule/style/variables.css';
import MapWidget from './useYmap';

const One = withLocalState<unknown, State>(({ state }) => {
  const { user, loading } = state;

  const navigate = useNavigate();
  const { userId } = useParams<{ userId?: string }>();
  const { currentWeather, forecast, fetchWeather } = useWeather(
    'ddd826aab61b18f65ce24e744897ab90',
  );

  useEffect(() => {
    if (!userId) return;
    void state.load(userId);
  }, [userId, state]);

  const handleCoordsUpdate = (coords: [number, number] | null) => {
    if (coords) {
      const [lat, lon] = coords;
      fetchWeather(lat, lon);
    }
  };

  return (
    <Spin spinning={loading}>
      <button onClick={() => void navigate(-1)}>Back</button>
      <div>One: {JSON.stringify(user)}</div>
      <MapWidget
        address={state.user?.address}
        onCoordsUpdate={handleCoordsUpdate}
      />
      <WeatherWidget currentWeather={currentWeather} forecast={forecast} />
    </Spin>
  );
}, State);

export default One;
