import * as Location from 'expo-location';
import type { WeatherLocation } from '../types/settings';

const LAST_KNOWN_MAX_AGE_MS = 10 * 60 * 1000; // 10 分钟
const CURRENT_POSITION_TIMEOUT_MS = 12_000; // 12 秒

export async function requestCurrentWeatherLocation(): Promise<WeatherLocation> {
  // 1. 检查系统定位服务是否开启
  const hasServices = await Location.hasServicesEnabledAsync();
  console.log('[定位] 系统定位服务状态:', hasServices);

  if (!hasServices) {
    throw new Error('系统定位服务未开启，请先打开手机定位。');
  }

  // 2. 检查 / 请求前台定位权限
  let permission = await Location.getForegroundPermissionsAsync();
  console.log('[定位] 当前权限状态:', permission.status);

  if (permission.status !== 'granted') {
    permission = await Location.requestForegroundPermissionsAsync();
    console.log('[定位] 请求权限后状态:', permission.status);

    if (permission.status !== 'granted') {
      throw new Error('定位权限被拒绝，请在系统设置中允许定位权限。');
    }
  }

  let latitude = 0;
  let longitude = 0;
  let fromLastKnown = false;

  // 3. 优先尝试最近一次位置
  try {
    const lastKnown = await Location.getLastKnownPositionAsync({
      maxAge: LAST_KNOWN_MAX_AGE_MS,
    });

    if (lastKnown) {
      latitude = lastKnown.coords.latitude;
      longitude = lastKnown.coords.longitude;
      fromLastKnown = true;
      console.log('[定位] 使用 lastKnownPosition:', latitude.toFixed(4), longitude.toFixed(4));

      const age = Date.now() - lastKnown.timestamp;
      console.log('[定位] lastKnownPosition 时间:', Math.round(age / 1000), '秒前');
    }
  } catch {
    console.warn('[定位] getLastKnownPositionAsync 失败，将尝试 getCurrentPositionAsync');
  }

  // 4. 如果最近位置不可用，获取当前位置（带超时）
  if (!fromLastKnown) {
    const pos = await Promise.race<Location.LocationObject | null>([
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),
      new Promise<null>((resolve) =>
        setTimeout(() => {
          console.warn('[定位] getCurrentPositionAsync 超时');
          resolve(null);
        }, CURRENT_POSITION_TIMEOUT_MS),
      ),
    ]);

    if (!pos) {
      throw new Error('获取当前位置超时，请稍后重试或手动选择城市。');
    }

    latitude = pos.coords.latitude;
    longitude = pos.coords.longitude;
    console.log('[定位] 使用 currentPosition:', latitude.toFixed(4), longitude.toFixed(4));
  }

  // 5. 坐标成功，保存
  latitude = roundCoord(latitude);
  longitude = roundCoord(longitude);

  // 6. 反地理编码（失败不影响定位结果）
  let cityName = '当前位置';

  try {
    const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
    const best = geocode[0];
    if (best) {
      const foundCity = best.city ?? best.district ?? best.region ?? null;
      if (foundCity) {
        cityName = foundCity;
        console.log('[定位] reverseGeocode 成功，城市:', cityName);
      } else {
        console.warn('[定位] reverseGeocode 未获取到城市名，使用默认名称');
      }
    }
  } catch {
    console.warn('[定位] reverseGeocodeAsync 失败，使用默认名称');
  }

  return {
    mode: 'gps',
    cityName,
    latitude,
    longitude,
    timezone: guessTimezone(longitude),
  };
}

function roundCoord(value: number): number {
  return Math.round(value * 100000) / 100000;
}

function guessTimezone(lon: number): string {
  const tzOffset = Math.round(lon / 15);
  if (tzOffset >= 6 && tzOffset <= 9) return 'Asia/Shanghai';
  if (tzOffset === 10) return 'Asia/Tokyo';
  return 'Asia/Shanghai';
}
