
import { useState, useEffect } from 'react';
import { GeolocationPosition } from '../types';

interface GeolocationState {
  position: GeolocationPosition | null;
  error: string | null;
  loading: boolean;
}

export const useGeolocation = () => {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    loading: false,
  });

  const getPosition = () => {
    setState({ position: null, error: null, loading: true });
    if (!navigator.geolocation) {
      setState({ position: null, error: 'Geolocation tidak didukung oleh browser ini.', loading: false });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState({
          position: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
          error: null,
          loading: false,
        });
      },
      (err) => {
        setState({
          position: null,
          error: `ERROR(${err.code}): ${err.message}`,
          loading: false,
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return { ...state, getPosition };
};
