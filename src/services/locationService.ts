import * as Location from 'expo-location';
import type { WeatherLocation } from '../types/settings';

export async function requestCurrentWeatherLocation(): Promise<WeatherLocation> {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== 'granted') {
    throw new Error('定位权限被拒绝，请在系统设置中允许位置权限后重试。');
  }

  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Low,
  });

  const { latitude, longitude } = pos.coords;

  let cityName = '当前位置';

  try {
    const geocode = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    const best = geocode[0];
    if (best) {
      cityName = best.city ?? best.district ?? best.region ?? '当前位置';
    }
  } catch {
    // reverseGeocode 失败时使用默认名称
  }

  return {
    mode: 'gps',
    cityName,
    latitude: roundCoord(latitude),
    longitude: roundCoord(longitude),
    timezone: guessTimezone(longitude),
  };
}

function roundCoord(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function guessTimezone(lon: number): string {
  const tzOffset = Math.round(lon / 15);
  if (tzOffset >= 6 && tzOffset <= 9) return 'Asia/Shanghai';
  if (tzOffset === 10) return 'Asia/Tokyo';
  return 'Asia/Shanghai';
}
