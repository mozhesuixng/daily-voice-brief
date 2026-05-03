export type City = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export const CITIES: City[] = [
  { id: 'maanshan', name: '马鞍山', latitude: 31.6707, longitude: 118.5061, timezone: 'Asia/Shanghai' },
  { id: 'nanjing', name: '南京', latitude: 32.0603, longitude: 118.7969, timezone: 'Asia/Shanghai' },
  { id: 'shanghai', name: '上海', latitude: 31.2304, longitude: 121.4737, timezone: 'Asia/Shanghai' },
  { id: 'hangzhou', name: '杭州', latitude: 30.2741, longitude: 120.1551, timezone: 'Asia/Shanghai' },
];

export const DEFAULT_CITY_ID = 'maanshan';

export function getCityById(id: string): City | undefined {
  return CITIES.find((c) => c.id === id);
}

export function getDefaultCity(): City {
  return getCityById(DEFAULT_CITY_ID) ?? CITIES[0];
}
