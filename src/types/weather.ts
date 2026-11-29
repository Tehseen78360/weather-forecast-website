export type TemperatureUnit = 'celsius' | 'fahrenheit';

export type DashboardSection = 'overview' | 'forecast' | 'air-alerts' | 'compare';

export interface GeoLocation {
  id: string;
  name: string;
  admin1?: string;
  country: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface CurrentWeatherData {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  isDay: boolean;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  pressureMsl: number;
  surfacePressure: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  visibility: number; // meters
  uvIndex: number;
  precipitationProbability: number;
}

export interface HourlyForecastItem {
  time: string;
  temperature: number;
  apparentTemperature: number;
  precipitationProbability: number;
  precipitation: number;
  weatherCode: number;
  visibility: number;
  uvIndex: number;
  windSpeed: number;
  humidity: number;
  isDay: boolean;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
  windSpeedMax: number;
  windGustsMax: number;
}

export interface AirQualityData {
  time: string;
  usAqi: number | null;
  europeanAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  ozone: number | null;
  nitrogenDioxide: number | null;
  sulphurDioxide: number | null;
  carbonMonoxide: number | null;
}

export interface WeatherAlertItem {
  id: string;
  source: 'NWS' | 'Advisory';
  severity: 'extreme' | 'severe' | 'moderate' | 'minor';
  title: string;
  description: string;
  effective?: string;
  expires?: string;
}

export interface WeatherBundle {
  location: GeoLocation;
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  fetchedAt: string;
  current: CurrentWeatherData;
  hourly24: HourlyForecastItem[];
  daily7: DailyForecastItem[];
  airQuality: AirQualityData | null;
  alerts: WeatherAlertItem[];
}
