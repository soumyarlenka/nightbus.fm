import { useState, useEffect } from 'react';

export function useUserLocationWeather() {
  const [locationState, setLocationState] = useState({
    status: 'LOADING', // 'LOADING', 'ACTIVE', 'DENIED'
    city: 'DETECTING LOCATION...',
    country: '',
    lat: null,
    lon: null,
    loading: true,
    permissionDenied: false,
    error: false
  });

  const [weatherState, setWeatherState] = useState({
    status: 'LOADING',
    temp: null,
    condition: '',
    code: null
  });

  useEffect(() => {
    let isMounted = true;

    const fetchGeoData = async (lat, lon) => {
      try {
        // Reverse Geocoding for City & Country
        const geoRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
        );
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          if (isMounted) {
            const detectedCity = (
              geoData.city ||
              geoData.locality ||
              geoData.principalSubdivision ||
              'CURRENT CITY'
            ).toUpperCase();
            const detectedCountry = (geoData.countryName || '').toUpperCase();

            setLocationState({
              status: 'ACTIVE',
              city: detectedCity,
              country: detectedCountry,
              lat,
              lon,
              loading: false,
              permissionDenied: false,
              error: false
            });
          }
        }
      } catch (err) {
        if (isMounted) {
          setLocationState({
            status: 'ACTIVE',
            city: 'LOCATION DETECTED',
            country: '',
            lat,
            lon,
            loading: false,
            permissionDenied: false,
            error: false
          });
        }
      }

      // Real-time Weather
      try {
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
        );
        if (weatherRes.ok) {
          const wData = await weatherRes.json();
          const current = wData.current_weather;
          if (isMounted && current) {
            const tempC = Math.round(current.temperature);
            const code = current.weathercode;

            let cond = 'CLOUDY';
            if (code === 0) cond = 'CLEAR';
            else if ([1, 2].includes(code)) cond = 'PARTLY CLOUDY';
            else if (code === 3) cond = 'CLOUDY';
            else if ([45, 48].includes(code)) cond = 'FOGGY';
            else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) cond = 'RAINY';
            else if ([71, 73, 75, 85, 86].includes(code)) cond = 'SNOWY';
            else if ([95, 96, 99].includes(code)) cond = 'STORM';

            setWeatherState({
              status: 'SUCCESS',
              temp: tempC,
              condition: cond,
              code
            });
          }
        } else {
          if (isMounted) setWeatherState({ status: 'UNAVAILABLE', temp: null, condition: 'WEATHER UNAVAILABLE', code: null });
        }
      } catch (wErr) {
        if (isMounted) setWeatherState({ status: 'UNAVAILABLE', temp: null, condition: 'WEATHER UNAVAILABLE', code: null });
      }
    };

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchGeoData(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          if (isMounted) {
            setLocationState({
              status: 'DENIED',
              city: 'LOCATION ACCESS REQUIRED',
              country: '',
              lat: null,
              lon: null,
              loading: false,
              permissionDenied: true,
              error: true
            });
            setWeatherState({
              status: 'UNAVAILABLE',
              temp: null,
              condition: 'WEATHER UNAVAILABLE',
              code: null
            });
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } else {
      if (isMounted) {
        setLocationState({
          status: 'DENIED',
          city: 'LOCATION ACCESS REQUIRED',
          country: '',
          lat: null,
          lon: null,
          loading: false,
          permissionDenied: true,
          error: true
        });
        setWeatherState({
          status: 'UNAVAILABLE',
          temp: null,
          condition: 'WEATHER UNAVAILABLE',
          code: null
        });
      }
    }

    return () => {
      isMounted = false;
    };
  }, []);

  return { locationState, weatherState };
}
