export type City = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export const CITIES: City[] = [
  { id: 'tokyo', name: '东京', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo' },
  { id: 'beijing', name: '北京', latitude: 39.9042, longitude: 116.4074, timezone: 'Asia/Shanghai' },
  { id: 'shanghai', name: '上海', latitude: 31.2304, longitude: 121.4737, timezone: 'Asia/Shanghai' },
  { id: 'shenzhen', name: '深圳', latitude: 22.5431, longitude: 114.0579, timezone: 'Asia/Shanghai' },
  { id: 'hangzhou', name: '杭州', latitude: 30.2741, longitude: 120.1551, timezone: 'Asia/Shanghai' },
];

export const DEFAULT_CITY_ID = 'tokyo';

export function getCityById(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}

export function getDefaultCity(): City {
  return getCityById(DEFAULT_CITY_ID) ?? CITIES[0];
}
