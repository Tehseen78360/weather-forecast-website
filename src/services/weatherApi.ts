import {
  AirQualityData,
  DailyForecastItem,
  GeoLocation,
  HourlyForecastItem,
  WeatherAlertItem,
  WeatherBundle,
} from '../types/weather';
import { deriveLiveAdvisories } from '../utils/weatherCodes';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
const NWS_ALERTS_URL = 'https://api.weather.gov/alerts/active';

export const DEFAULT_LOCATION: GeoLocation = {
  id: '2643743',
  name: 'London',
  admin1: 'England',
  country: 'United Kingdom',
  countryCode: 'GB',
  latitude: 51.50853,
  longitude: -0.12574,
  timezone: 'Europe/London',
};

export const COMPARISON_PRESET_LOCATIONS: GeoLocation[] = [
  {
    id: '5128581',
    name: 'New York',
    admin1: 'New York',
    country: 'United States',
    countryCode: 'US',
    latitude: 40.71427,
    longitude: -74.00597,
    timezone: 'America/New_York',
  },
  {
    id: '1850147',
    name: 'Tokyo',
    admin1: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    latitude: 35.6895,
    longitude: 139.69171,
    timezone: 'Asia/Tokyo',
  },
  {
    id: '2643743',
    name: 'London',
    admin1: 'England',
    country: 'United Kingdom',
    countryCode: 'GB',
    latitude: 51.50853,
    longitude: -0.12574,
    timezone: 'Europe/London',
  },
  {
    id: '2147714',
    name: 'Sydney',
    admin1: 'New South Wales',
    country: 'Australia',
    countryCode: 'AU',
    latitude: -33.86785,
    longitude: 151.20732,
    timezone: 'Australia/Sydney',
  },
];

interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<GeoLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`City search failed (${response.status}). Please try again.`);
  }

  const data = (await response.json()) as { results?: OpenMeteoGeocodingResult[] };
  if (!data.results || data.results.length === 0) {
    return [];
  }

  return data.results.map((item) => ({
    id: String(item.id),
    name: item.name,
    admin1: item.admin1,
    country: item.country || item.country_code || 'Unknown',
    countryCode: item.country_code,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
  }));
}

export async function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number
): Promise<GeoLocation> {
  const fallback: GeoLocation = {
    id: `coord-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    country: 'Current Location',
    latitude,
    longitude,
  };

  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'en',
    });
    const res = await fetch(`${REVERSE_GEOCODE_URL}?${params.toString()}`);
    if (!res.ok) return fallback;

    const data = (await res.json()) as {
      city?: string;
      locality?: string;
      principalSubdivision?: string;
      countryName?: string;
      countryCode?: string;
    };

    const cityName = data.city || data.locality || data.principalSubdivision;
    if (!cityName) return fallback;

    return {
      id: `coord-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
      name: cityName,
      admin1: data.principalSubdivision && data.principalSubdivision !== cityName ? data.principalSubdivision : undefined,
      country: data.countryName || 'Detected Location',
      countryCode: data.countryCode,
      latitude,
      longitude,
    };
  } catch {
    return fallback;
  }
}

async function fetchNwsAlerts(latitude: number, longitude: number): Promise<WeatherAlertItem[]> {
  try {
    const res = await fetch(
      `${NWS_ALERTS_URL}?point=${latitude.toFixed(4)},${longitude.toFixed(4)}`,
      {
        headers: {
          Accept: 'application/geo+json',
        },
      }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      features?: Array<{
        id?: string;
        properties?: {
          event?: string;
          headline?: string;
          description?: string;
          severity?: string;
          effective?: string;
          expires?: string;
        };
      }>;
    };
    if (!data.features || data.features.length === 0) return [];

    return data.features.slice(0, 4).map((feature, index) => {
      const props = feature.properties ?? {};
      const rawSev = (props.severity || '').toLowerCase();
      const severity: WeatherAlertItem['severity'] =
        rawSev === 'extreme'
          ? 'extreme'
          : rawSev === 'severe'
            ? 'severe'
            : rawSev === 'moderate'
              ? 'moderate'
              : 'minor';
      return {
        id: feature.id || `nws-${index}`,
        source: 'NWS',
        severity,
        title: props.event || 'Weather Alert',
        description: props.headline || props.description?.slice(0, 220) || 'Official National Weather Service bulletin.',
        effective: props.effective,
        expires: props.expires,
      };
    });
  } catch {
    return [];
  }
}

export async function fetchWeatherBundle(
  location: GeoLocation,
  signal?: AbortSignal
): Promise<WeatherBundle> {
  const forecastParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'visibility',
      'uv_index',
      'wind_speed_10m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const airQualityParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: [
      'us_aqi',
      'european_aqi',
      'pm10',
      'pm2_5',
      'carbon_monoxide',
      'nitrogen_dioxide',
      'sulphur_dioxide',
      'ozone',
    ].join(','),
    timezone: 'auto',
  });

  const [forecastRes, aqiRes, nwsAlerts] = await Promise.all([
    fetch(`${FORECAST_URL}?${forecastParams.toString()}`, { signal }),
    fetch(`${AIR_QUALITY_URL}?${airQualityParams.toString()}`, { signal }).catch(() => null),
    location.countryCode === 'US'
      ? fetchNwsAlerts(location.latitude, location.longitude)
      : Promise.resolve([]),
  ]);

  if (!forecastRes.ok) {
    throw new Error(`Weather service returned status ${forecastRes.status}. Please retry.`);
  }

  const forecastJson = await forecastRes.json();

  if (!forecastJson?.current || !forecastJson?.hourly || !forecastJson?.daily) {
    throw new Error('Incomplete forecast payload received from Open-Meteo.');
  }

  const currentHourPrefix = String(forecastJson.current.time).slice(0, 13);
  const hourlyTimes: string[] = forecastJson.hourly.time ?? [];
  let startIndex = hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIndex === -1) startIndex = 0;

  const hourly24: HourlyForecastItem[] = hourlyTimes
    .slice(startIndex, startIndex + 24)
    .map((time, idx) => {
      const i = startIndex + idx;
      return {
        time,
        temperature: forecastJson.hourly.temperature_2m?.[i] ?? 0,
        apparentTemperature: forecastJson.hourly.apparent_temperature?.[i] ?? 0,
        precipitationProbability: forecastJson.hourly.precipitation_probability?.[i] ?? 0,
        precipitation: forecastJson.hourly.precipitation?.[i] ?? 0,
        weatherCode: forecastJson.hourly.weather_code?.[i] ?? 0,
        visibility: forecastJson.hourly.visibility?.[i] ?? 10000,
        uvIndex: forecastJson.hourly.uv_index?.[i] ?? 0,
        windSpeed: forecastJson.hourly.wind_speed_10m?.[i] ?? 0,
        humidity: forecastJson.hourly.relative_humidity_2m?.[i] ?? 0,
        isDay: Boolean(forecastJson.hourly.is_day?.[i] ?? 1),
      };
    });

  const dailyTimes: string[] = forecastJson.daily.time ?? [];
  const daily7: DailyForecastItem[] = dailyTimes.map((date, i) => ({
    date,
    weatherCode: forecastJson.daily.weather_code?.[i] ?? 0,
    tempMax: forecastJson.daily.temperature_2m_max?.[i] ?? 0,
    tempMin: forecastJson.daily.temperature_2m_min?.[i] ?? 0,
    sunrise: forecastJson.daily.sunrise?.[i] ?? '',
    sunset: forecastJson.daily.sunset?.[i] ?? '',
    uvIndexMax: forecastJson.daily.uv_index_max?.[i] ?? 0,
    precipitationSum: forecastJson.daily.precipitation_sum?.[i] ?? 0,
    precipitationProbabilityMax: forecastJson.daily.precipitation_probability_max?.[i] ?? 0,
    windSpeedMax: forecastJson.daily.wind_speed_10m_max?.[i] ?? 0,
    windGustsMax: forecastJson.daily.wind_gusts_10m_max?.[i] ?? 0,
  }));

  const currentHourSample = hourly24[0];

  let airQuality: AirQualityData | null = null;
  if (aqiRes && aqiRes.ok) {
    try {
      const aqiJson = await aqiRes.json();
      if (aqiJson?.current) {
        airQuality = {
          time: aqiJson.current.time ?? forecastJson.current.time,
          usAqi: aqiJson.current.us_aqi ?? null,
          europeanAqi: aqiJson.current.european_aqi ?? null,
          pm25: aqiJson.current.pm2_5 ?? null,
          pm10: aqiJson.current.pm10 ?? null,
          ozone: aqiJson.current.ozone ?? null,
          nitrogenDioxide: aqiJson.current.nitrogen_dioxide ?? null,
          sulphurDioxide: aqiJson.current.sulphur_dioxide ?? null,
          carbonMonoxide: aqiJson.current.carbon_monoxide ?? null,
        };
      }
    } catch {
      airQuality = null;
    }
  }

  const baseBundle: Omit<WeatherBundle, 'alerts'> = {
    location: {
      ...location,
      timezone: forecastJson.timezone || location.timezone,
    },
    timezone: forecastJson.timezone || 'UTC',
    timezoneAbbreviation: forecastJson.timezone_abbreviation || 'GMT',
    utcOffsetSeconds: forecastJson.utc_offset_seconds ?? 0,
    fetchedAt: new Date().toISOString(),
    current: {
      time: forecastJson.current.time,
      temperature: forecastJson.current.temperature_2m,
      apparentTemperature: forecastJson.current.apparent_temperature,
      humidity: forecastJson.current.relative_humidity_2m,
      isDay: Boolean(forecastJson.current.is_day),
      precipitation: forecastJson.current.precipitation,
      weatherCode: forecastJson.current.weather_code,
      cloudCover: forecastJson.current.cloud_cover,
      pressureMsl: forecastJson.current.pressure_msl,
      surfacePressure: forecastJson.current.surface_pressure,
      windSpeed: forecastJson.current.wind_speed_10m,
      windDirection: forecastJson.current.wind_direction_10m,
      windGusts: forecastJson.current.wind_gusts_10m,
      visibility: currentHourSample?.visibility ?? 10000,
      uvIndex: currentHourSample?.uvIndex ?? 0,
      precipitationProbability: currentHourSample?.precipitationProbability ?? 0,
    },
    hourly24,
    daily7,
    airQuality,
  };

  const derivedAdvisories = deriveLiveAdvisories(baseBundle);
  const alerts: WeatherAlertItem[] = [...nwsAlerts, ...derivedAdvisories];

  return {
    ...baseBundle,
    alerts,
  };
}
