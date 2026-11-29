import React from 'react';
import { Droplets, Wind } from 'lucide-react';
import { HourlyForecastItem, TemperatureUnit } from '../types/weather';
import {
  formatHourShort,
  formatTemp,
  formatWindSpeed,
  getWeatherConditionMeta,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyForecastItem[];
  unit: TemperatureUnit;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourly, unit }) => {
  const items = hourly.slice(0, 24);

  return (
    <section
      id="forecast"
      aria-label="Hourly weather forecast"
      className="rounded-2xl bg-slate-900/55 backdrop-blur-md border border-sky-200/15 p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
            Next 24 Hours
          </h2>
          <p className="text-xs sm:text-sm text-sky-200/65 mt-0.5">
            Hour-by-hour temperature, precipitation probability, and wind speed
          </p>
        </div>
        <span className="font-mono text-xs text-sky-200/60 whitespace-nowrap shrink-0">
          24 intervals
        </span>
      </div>

      <div className="weather-scroll flex gap-3 overflow-x-auto pb-3 pt-1">
        {items.map((item, idx) => {
          const cond = getWeatherConditionMeta(item.weatherCode, item.isDay);
          const isNow = idx === 0;
          return (
            <div
              key={item.time}
              className={`min-w-[96px] sm:min-w-[104px] shrink-0 rounded-xl px-3 py-3.5 flex flex-col items-center justify-between gap-2.5 border transition-colors ${
                isNow
                  ? 'bg-sky-500/18 border-sky-400/45'
                  : 'bg-slate-950/35 border-sky-200/10 hover:border-sky-300/25'
              }`}
            >
              <span
                className={`font-mono text-xs whitespace-nowrap ${
                  isNow ? 'text-sky-200 font-semibold' : 'text-sky-200/70'
                }`}
              >
                {isNow ? 'Now' : formatHourShort(item.time)}
              </span>

              <WeatherIcon
                code={item.weatherCode}
                isDay={item.isDay}
                size="md"
                animated={false}
              />

              <span className="text-[11px] text-sky-100/75 text-center leading-tight line-clamp-1">
                {cond.shortLabel}
              </span>

              <span className="font-mono tabular-nums text-lg font-semibold text-white">
                {formatTemp(item.temperature, unit)}
              </span>

              <div className="w-full pt-1.5 border-t border-sky-200/10 flex flex-col items-center gap-1 text-[11px] font-mono tabular-nums text-sky-200/70">
                <span className="inline-flex items-center gap-1 text-sky-300">
                  <Droplets className="w-3 h-3" />
                  {Math.round(item.precipitationProbability)}%
                </span>
                <span className="inline-flex items-center gap-1 text-sky-200/65">
                  <Wind className="w-3 h-3" />
                  {formatWindSpeed(item.windSpeed, unit)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
