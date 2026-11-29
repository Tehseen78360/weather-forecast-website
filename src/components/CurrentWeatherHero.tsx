import React from 'react';
import {
  Droplets,
  Wind,
  Gauge,
  Eye,
  Sun,
  CloudRain,
  Cloud,
  Thermometer,
  Sunrise,
  Sunset,
  Navigation,
} from 'lucide-react';
import { TemperatureUnit, WeatherBundle } from '../types/weather';
import {
  formatLocalDateReadable,
  formatLocalIsoTime,
  formatTemp,
  formatVisibility,
  formatWindSpeed,
  getCompassDirection,
  getUvRiskMeta,
  getWeatherConditionMeta,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherHeroProps {
  data: WeatherBundle;
  unit: TemperatureUnit;
}

export const CurrentWeatherHero: React.FC<CurrentWeatherHeroProps> = ({ data, unit }) => {
  const { location, current, daily7, timezoneAbbreviation, fetchedAt } = data;
  const condition = getWeatherConditionMeta(current.weatherCode, current.isDay);
  const today = daily7[0];
  const uvMeta = getUvRiskMeta(current.uvIndex);
  const compass = getCompassDirection(current.windDirection);

  const fetchedDate = new Date(fetchedAt);
  const updatedTimeFormatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(fetchedDate);

  // Calculate daylight progress between sunrise and sunset
  const parseMinutes = (iso: string): number | null => {
    const match = iso.match(/T(\d{2}):(\d{2})/);
    if (!match) return null;
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  };

  const nowMins = parseMinutes(current.time);
  const sunriseMins = today?.sunrise ? parseMinutes(today.sunrise) : null;
  const sunsetMins = today?.sunset ? parseMinutes(today.sunset) : null;

  let daylightProgress = 0;
  let daylightLabel = '';
  if (nowMins !== null && sunriseMins !== null && sunsetMins !== null && sunsetMins > sunriseMins) {
    const total = sunsetMins - sunriseMins;
    const hours = Math.floor(total / 60);
    const mins = total % 60;
    daylightLabel = `${hours}h ${mins}m daylight`;
    if (nowMins <= sunriseMins) daylightProgress = 0;
    else if (nowMins >= sunsetMins) daylightProgress = 100;
    else daylightProgress = Math.round(((nowMins - sunriseMins) / total) * 100);
  }

  return (
    <section
      id="overview"
      aria-label="Current weather overview"
      className="rounded-2xl bg-slate-900/55 backdrop-blur-md border border-sky-200/15 overflow-hidden"
    >
      {/* Top hero split */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Location & primary temperature */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-sky-200/75">
              <span>{formatLocalDateReadable(current.time)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Local {formatLocalIsoTime(current.time)} {timezoneAbbreviation}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-sky-200/60">
                Updated {updatedTimeFormatted}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight text-balance">
              {location.name}
              {location.admin1 || location.country ? (
                <span className="font-medium text-sky-200/75 text-xl sm:text-2xl">
                  {' '}
                  · {[location.admin1, location.country].filter(Boolean).join(', ')}
                </span>
              ) : null}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <WeatherIcon code={current.weatherCode} isDay={current.isDay} size="xl" />
            <div>
              <div className="font-display text-6xl sm:text-7xl font-bold text-white tracking-tight tabular-nums leading-none">
                {formatTemp(current.temperature, unit)}
              </div>
              <p className="mt-2 text-lg font-semibold text-sky-100">{condition.label}</p>
              <p className="text-sm text-sky-200/70 max-w-md">{condition.summary}</p>
            </div>
          </div>

          {today && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-sky-100/85 pt-1">
              <span className="tabular-nums">
                High{' '}
                <strong className="font-semibold text-white">
                  {formatTemp(today.tempMax, unit, true)}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-200/35">
                /
              </span>
              <span className="tabular-nums">
                Low{' '}
                <strong className="font-semibold text-white">
                  {formatTemp(today.tempMin, unit, true)}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-200/35">
                ·
              </span>
              <span className="tabular-nums">
                Feels like{' '}
                <strong className="font-semibold text-white">
                  {formatTemp(current.apparentTemperature, unit, true)}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Right: Sunrise / Sunset & Solar Progression */}
        <div className="lg:col-span-5 lg:border-l lg:border-sky-200/12 lg:pl-8 space-y-5">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span className="font-medium text-sky-100">Daylight Cycle</span>
            {daylightLabel && <span className="font-mono tabular-nums">{daylightLabel}</span>}
          </div>

          {today?.sunrise && today?.sunset ? (
            <div className="space-y-4">
              <div className="relative h-2 rounded-full bg-slate-950/60 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 via-sky-400 to-indigo-400 transition-all duration-500"
                  style={{ width: `${daylightProgress}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Sunrise className="w-5 h-5 text-amber-300 shrink-0" />
                  <div>
                    <p className="text-xs text-sky-200/65">Sunrise</p>
                    <p className="font-mono tabular-nums text-base font-semibold text-white">
                      {formatLocalIsoTime(today.sunrise)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 justify-end text-right">
                  <div>
                    <p className="text-xs text-sky-200/65">Sunset</p>
                    <p className="font-mono tabular-nums text-base font-semibold text-white">
                      {formatLocalIsoTime(today.sunset)}
                    </p>
                  </div>
                  <Sunset className="w-5 h-5 text-orange-300 shrink-0" />
                </div>
              </div>
            </div>
          ) : null}

          <div className="pt-3 border-t border-sky-200/10 flex items-center justify-between text-xs text-sky-200/65">
            <span>Station Coordinates</span>
            <span className="font-mono tabular-nums text-sky-100">
              {location.latitude.toFixed(3)}°N, {location.longitude.toFixed(3)}°E
            </span>
          </div>
        </div>
      </div>

      {/* Bottom 8-metric atmospheric telemetry grid separated by hairlines */}
      <div className="border-t border-sky-200/12 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-sky-200/10">
        {/* 1. Feels Like */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 border-b border-sky-200/10 sm:border-b">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span>Feels Like</span>
            <Thermometer className="w-4 h-4 text-sky-300/80" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-white">
              {formatTemp(current.apparentTemperature, unit, true)}
            </p>
            <p className="text-xs text-sky-200/60 mt-0.5">
              {Math.abs(current.apparentTemperature - current.temperature) < 1.5
                ? 'Matches air temperature'
                : current.apparentTemperature > current.temperature
                  ? 'Warmer due to humidity'
                  : 'Cooler with wind chill'}
            </p>
          </div>
        </div>

        {/* 2. Humidity */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 border-b border-sky-200/10 sm:border-b">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span>Humidity</span>
            <Droplets className="w-4 h-4 text-sky-300/80" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-white">
              {Math.round(current.humidity)}%
            </p>
            <p className="text-xs text-sky-200/60 mt-0.5">
              {current.humidity >= 75
                ? 'High moisture'
                : current.humidity >= 40
                  ? 'Comfortable range'
                  : 'Dry air'}
            </p>
          </div>
        </div>

        {/* 3. Wind Speed & Direction */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 border-b border-sky-200/10 sm:border-b">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span>Wind</span>
            <Wind className="w-4 h-4 text-sky-300/80" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-mono tabular-nums text-xl font-semibold text-white">
                {formatWindSpeed(current.windSpeed, unit)}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-sky-200">
                <Navigation
                  className="w-3.5 h-3.5 text-sky-400"
                  style={{ transform: `rotate(${current.windDirection}deg)` }}
                />
                {compass}
              </span>
            </div>
            <p className="text-xs text-sky-200/60 mt-0.5 tabular-nums">
              Gusts up to {formatWindSpeed(current.windGusts, unit)}
            </p>
          </div>
        </div>

        {/* 4. Atmospheric Pressure */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2 border-b border-sky-200/10 sm:border-b">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span>Pressure</span>
            <Gauge className="w-4 h-4 text-sky-300/80" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-white">
              {Math.round(current.pressureMsl)} hPa
            </p>
            <p className="text-xs text-sky-200/60 mt-0.5">
              {current.pressureMsl >= 1020
                ? 'High pressure system'
                : current.pressureMsl <= 1005
                  ? 'Low pressure trough'
                  : 'Normal sea-level'}
            </p>
          </div>
        </div>

        {/* 5. Visibility */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span>Visibility</span>
            <Eye className="w-4 h-4 text-sky-300/80" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-white">
              {formatVisibility(current.visibility, unit)}
            </p>
            <p className="text-xs text-sky-200/60 mt-0.5">
              {current.visibility >= 10000 ? 'Clear sightline' : 'Reduced range'}
            </p>
          </div>
        </div>

        {/* 6. UV Index */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span>UV Index</span>
            <Sun className="w-4 h-4 text-amber-300/85" />
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <p className="font-mono tabular-nums text-xl font-semibold text-white">
                {current.uvIndex.toFixed(1)}
              </p>
              <span className={`text-xs font-semibold ${uvMeta.colorClass}`}>
                {uvMeta.label}
              </span>
            </div>
            <p className="text-xs text-sky-200/60 mt-0.5 tabular-nums">
              {today ? `Peak ${today.uvIndexMax.toFixed(1)} today` : 'Solar radiation'}
            </p>
          </div>
        </div>

        {/* 7. Rain Probability */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span>Rain Probability</span>
            <CloudRain className="w-4 h-4 text-sky-300/80" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-white">
              {Math.round(current.precipitationProbability)}%
            </p>
            <p className="text-xs text-sky-200/60 mt-0.5 tabular-nums">
              {current.precipitation > 0
                ? `${current.precipitation.toFixed(1)} mm current`
                : 'No active rainfall'}
            </p>
          </div>
        </div>

        {/* 8. Cloud Cover */}
        <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-sky-200/70">
            <span>Cloud Cover</span>
            <Cloud className="w-4 h-4 text-sky-300/80" />
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-white">
              {Math.round(current.cloudCover)}%
            </p>
            <p className="text-xs text-sky-200/60 mt-0.5">
              {current.cloudCover < 20
                ? 'Mostly open sky'
                : current.cloudCover < 65
                  ? 'Scattered cloud deck'
                  : 'Dense overcast'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
