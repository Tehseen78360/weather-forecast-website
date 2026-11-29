import { TemperatureUnit, WeatherAlertItem, WeatherBundle } from '../types/weather';

export type WeatherVisualCategory =
  | 'sunny'
  | 'clear-night'
  | 'partly-cloudy'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm';

export interface WeatherConditionMeta {
  label: string;
  shortLabel: string;
  category: WeatherVisualCategory;
  summary: string;
}

export function getWeatherConditionMeta(code: number, isDay = true): WeatherConditionMeta {
  switch (code) {
    case 0:
      return {
        label: isDay ? 'Clear Sky' : 'Clear Night',
        shortLabel: 'Clear',
        category: isDay ? 'sunny' : 'clear-night',
        summary: isDay
          ? 'Abundant sunshine with unobstructed visibility.'
          : 'Clear skies and calm nighttime visibility.',
      };
    case 1:
      return {
        label: isDay ? 'Mainly Clear' : 'Mostly Clear',
        shortLabel: 'Mainly Clear',
        category: isDay ? 'sunny' : 'clear-night',
        summary: 'Minimal cloud cover with steady atmospheric conditions.',
      };
    case 2:
      return {
        label: 'Partly Cloudy',
        shortLabel: 'Partly Cloudy',
        category: isDay ? 'partly-cloudy' : 'partly-cloudy-night',
        summary: 'Scattered clouds drifting across open sky.',
      };
    case 3:
      return {
        label: 'Overcast',
        shortLabel: 'Cloudy',
        category: 'cloudy',
        summary: 'Continuous cloud layer filtering direct sunlight.',
      };
    case 45:
    case 48:
      return {
        label: code === 48 ? 'Depositing Rime Fog' : 'Foggy',
        shortLabel: 'Fog',
        category: 'fog',
        summary: 'Reduced surface visibility due to dense mist or fog.',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: code === 51 ? 'Light Drizzle' : code === 53 ? 'Moderate Drizzle' : 'Dense Drizzle',
        shortLabel: 'Drizzle',
        category: 'drizzle',
        summary: 'Fine, steady precipitation dampening surfaces.',
      };
    case 56:
    case 57:
      return {
        label: 'Freezing Drizzle',
        shortLabel: 'Freezing Drizzle',
        category: 'drizzle',
        summary: 'Light sub-zero drizzle capable of glazing roads.',
      };
    case 61:
    case 63:
    case 65:
      return {
        label: code === 61 ? 'Light Rain' : code === 63 ? 'Moderate Rain' : 'Heavy Rain',
        shortLabel: 'Rain',
        category: 'rain',
        summary:
          code === 65
            ? 'Steady heavy rainfall; expect surface runoff and reduced visibility.'
            : 'Active rainfall moving through the area.',
      };
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        shortLabel: 'Freezing Rain',
        category: 'rain',
        summary: 'Rain freezing on contact; use caution on walkways and roads.',
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label:
          code === 71
            ? 'Light Snow'
            : code === 73
              ? 'Moderate Snow'
              : code === 75
                ? 'Heavy Snow'
                : 'Snow Grains',
        shortLabel: 'Snow',
        category: 'snow',
        summary: 'Wintry precipitation with cold surface temperatures.',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: code === 80 ? 'Light Rain Showers' : code === 81 ? 'Rain Showers' : 'Violent Rain Showers',
        shortLabel: 'Showers',
        category: 'rain',
        summary: 'Passing convective showers with shifting intensity.',
      };
    case 85:
    case 86:
      return {
        label: code === 85 ? 'Light Snow Showers' : 'Heavy Snow Showers',
        shortLabel: 'Snow Showers',
        category: 'snow',
        summary: 'Intermittent bursts of snowfall and gusty air.',
      };
    case 95:
    case 96:
    case 99:
      return {
        label: code === 95 ? 'Thunderstorm' : 'Thunderstorm with Hail',
        shortLabel: 'Storm',
        category: 'storm',
        summary: 'Active convective storm with lightning and strong gusts.',
      };
    default:
      return {
        label: 'Variable Clouds',
        shortLabel: 'Cloudy',
        category: 'cloudy',
        summary: 'Changing atmospheric conditions.',
      };
  }
}

export function formatTemp(celsius: number, unit: TemperatureUnit, includeUnit = false): string {
  const value = unit === 'fahrenheit' ? (celsius * 9) / 5 + 32 : celsius;
  const rounded = Math.round(value);
  return includeUnit ? `${rounded}°${unit === 'fahrenheit' ? 'F' : 'C'}` : `${rounded}°`;
}

export function convertTempNumber(celsius: number, unit: TemperatureUnit): number {
  return unit === 'fahrenheit' ? (celsius * 9) / 5 + 32 : celsius;
}

export function formatWindSpeed(kmh: number, unit: TemperatureUnit): string {
  if (unit === 'fahrenheit') {
    const mph = Math.round(kmh * 0.621371);
    return `${mph} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatVisibility(meters: number, unit: TemperatureUnit): string {
  if (unit === 'fahrenheit') {
    const miles = meters / 1609.344;
    return miles >= 10 ? `${Math.round(miles)} mi` : `${miles.toFixed(1)} mi`;
  }
  const km = meters / 1000;
  return km >= 10 ? `${Math.round(km)} km` : `${km.toFixed(1)} km`;
}

export function getCompassDirection(degrees: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round(((degrees % 360) / 22.5)) % 16;
  return dirs[idx];
}

export function getUvRiskMeta(uv: number): { label: string; colorClass: string; barClass: string } {
  if (uv < 3) {
    return { label: 'Low', colorClass: 'text-emerald-300', barClass: 'bg-emerald-400' };
  }
  if (uv < 6) {
    return { label: 'Moderate', colorClass: 'text-amber-300', barClass: 'bg-amber-400' };
  }
  if (uv < 8) {
    return { label: 'High', colorClass: 'text-orange-300', barClass: 'bg-orange-400' };
  }
  if (uv < 11) {
    return { label: 'Very High', colorClass: 'text-rose-300', barClass: 'bg-rose-400' };
  }
  return { label: 'Extreme', colorClass: 'text-fuchsia-300', barClass: 'bg-fuchsia-400' };
}

export function getUsAqiMeta(aqi: number | null): {
  label: string;
  advice: string;
  textClass: string;
  barClass: string;
} {
  if (aqi === null || Number.isNaN(aqi)) {
    return {
      label: 'Unavailable',
      advice: 'Air quality readings are not reported for this coordinate.',
      textClass: 'text-slate-300',
      barClass: 'bg-slate-400',
    };
  }
  if (aqi <= 50) {
    return {
      label: 'Good',
      advice: 'Air quality is satisfactory with minimal environmental risk.',
      textClass: 'text-emerald-300',
      barClass: 'bg-emerald-400',
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Moderate',
      advice: 'Acceptable air quality; unusually sensitive individuals may notice minor effects.',
      textClass: 'text-amber-300',
      barClass: 'bg-amber-400',
    };
  }
  if (aqi <= 150) {
    return {
      label: 'Unhealthy for Sensitive Groups',
      advice: 'Sensitive groups should limit prolonged outdoor exertion.',
      textClass: 'text-orange-300',
      barClass: 'bg-orange-400',
    };
  }
  if (aqi <= 200) {
    return {
      label: 'Unhealthy',
      advice: 'Everyone may begin to experience health effects; reduce prolonged outdoor activity.',
      textClass: 'text-rose-300',
      barClass: 'bg-rose-400',
    };
  }
  if (aqi <= 300) {
    return {
      label: 'Very Unhealthy',
      advice: 'Health alert: elevated risk for everyone outdoors.',
      textClass: 'text-purple-300',
      barClass: 'bg-purple-400',
    };
  }
  return {
    label: 'Hazardous',
    advice: 'Emergency conditions: avoid outdoor physical exertion.',
    textClass: 'text-red-300',
    barClass: 'bg-red-500',
  };
}

export function formatLocalIsoTime(isoLocal: string): string {
  // Open-Meteo returns local ISO strings like "2026-11-29T08:00"
  const match = isoLocal.match(/T(\d{2}):(\d{2})/);
  if (!match) return isoLocal;
  const hour = parseInt(match[1], 10);
  const minute = match[2];
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${suffix}`;
}

export function formatHourShort(isoLocal: string): string {
  const match = isoLocal.match(/T(\d{2}):(\d{2})/);
  if (!match) return isoLocal;
  const hour = parseInt(match[1], 10);
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
}

export function formatLocalDateReadable(isoDateOrDateTime: string): string {
  const datePart = isoDateOrDateTime.split('T')[0];
  const [y, m, d] = datePart.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return isoDateOrDateTime;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function formatDayName(isoDate: string, index: number): string {
  if (index === 0) return 'Today';
  const [y, m, d] = isoDate.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(dt);
}

export function getBackgroundGradientClass(category: WeatherVisualCategory): string {
  switch (category) {
    case 'sunny':
      return 'from-[#072042] via-[#0E3A6E] to-[#17589E]';
    case 'clear-night':
      return 'from-[#040D1C] via-[#091A36] to-[#102C56]';
    case 'partly-cloudy':
      return 'from-[#081C3A] via-[#10325E] to-[#1A4A80]';
    case 'partly-cloudy-night':
      return 'from-[#051021] via-[#0C2142] to-[#153461]';
    case 'cloudy':
    case 'fog':
      return 'from-[#0B172A] via-[#162B47] to-[#223F63]';
    case 'drizzle':
    case 'rain':
      return 'from-[#07152B] via-[#0F294D] to-[#18406E]';
    case 'snow':
      return 'from-[#0A1E38] via-[#15355B] to-[#234F7D]';
    case 'storm':
      return 'from-[#060E1F] via-[#101F3E] to-[#1C325E]';
    default:
      return 'from-[#071B36] via-[#0F315D] to-[#174882]';
  }
}

export function deriveLiveAdvisories(bundle: Omit<WeatherBundle, 'alerts'>): WeatherAlertItem[] {
  const advisories: WeatherAlertItem[] = [];
  const { current, hourly24, airQuality } = bundle;

  if ([95, 96, 99].includes(current.weatherCode)) {
    advisories.push({
      id: 'adv-storm',
      source: 'Advisory',
      severity: 'severe',
      title: 'Thunderstorm Activity',
      description:
        current.weatherCode === 95
          ? 'Active thunderstorm conditions reported at this station. Seek indoor shelter if lightning is nearby.'
          : 'Severe thunderstorm with hail potential reported. Avoid exposed areas and protect vehicles.',
    });
  }

  if (current.windGusts >= 55 || current.windSpeed >= 45) {
    advisories.push({
      id: 'adv-wind',
      source: 'Advisory',
      severity: current.windGusts >= 75 ? 'severe' : 'moderate',
      title: 'High Wind Advisory',
      description: `Sustained winds at ${Math.round(current.windSpeed)} km/h with gusts reaching ${Math.round(current.windGusts)} km/h.`,
    });
  }

  if (current.uvIndex >= 8) {
    advisories.push({
      id: 'adv-uv',
      source: 'Advisory',
      severity: current.uvIndex >= 11 ? 'severe' : 'moderate',
      title: current.uvIndex >= 11 ? 'Extreme UV Exposure' : 'Very High UV Index',
      description: `Current UV index is ${current.uvIndex.toFixed(1)}. Broad-spectrum SPF 30+ and shade are recommended.`,
    });
  }

  if (current.temperature >= 36 || current.apparentTemperature >= 39) {
    advisories.push({
      id: 'adv-heat',
      source: 'Advisory',
      severity: 'moderate',
      title: 'Heat Stress Advisory',
      description: `Feels-like temperature has reached ${Math.round(current.apparentTemperature)}°C. Stay hydrated and limit midday exertion.`,
    });
  } else if (current.temperature <= -10 || current.apparentTemperature <= -15) {
    advisories.push({
      id: 'adv-freeze',
      source: 'Advisory',
      severity: 'moderate',
      title: 'Cold Weather Advisory',
      description: `Feels-like temperature is ${Math.round(current.apparentTemperature)}°C. Wear layered thermal protection outdoors.`,
    });
  }

  const maxNext6hPrecip = hourly24.slice(0, 6).reduce((acc, h) => Math.max(acc, h.precipitation), 0);
  if (maxNext6hPrecip >= 7.5 && ![95, 96, 99].includes(current.weatherCode)) {
    advisories.push({
      id: 'adv-rain',
      source: 'Advisory',
      severity: 'moderate',
      title: 'Heavy Precipitation Expected',
      description: `Hourly rainfall rates up to ${maxNext6hPrecip.toFixed(1)} mm/h forecast within the next 6 hours.`,
    });
  }

  if (current.visibility <= 1000) {
    advisories.push({
      id: 'adv-vis',
      source: 'Advisory',
      severity: 'moderate',
      title: 'Low Visibility Caution',
      description: `Surface visibility is reduced to ${Math.round(current.visibility)} m. Allow extra braking distance while driving.`,
    });
  }

  if (airQuality?.usAqi !== null && airQuality?.usAqi !== undefined && airQuality.usAqi >= 101) {
    advisories.push({
      id: 'adv-aqi',
      source: 'Advisory',
      severity: airQuality.usAqi >= 151 ? 'severe' : 'moderate',
      title: 'Elevated Air Quality Alert',
      description: `US AQI is currently ${Math.round(airQuality.usAqi)} (${getUsAqiMeta(airQuality.usAqi).label}). Reduce prolonged outdoor activity.`,
    });
  }

  return advisories;
}
