import React, { useState } from 'react';
import { ChevronDown, Droplets, Sun, Wind, Sunrise, Sunset } from 'lucide-react';
import { DailyForecastItem, TemperatureUnit } from '../types/weather';
import {
  formatDayName,
  formatLocalDateReadable,
  formatLocalIsoTime,
  formatTemp,
  formatWindSpeed,
  getUvRiskMeta,
  getWeatherConditionMeta,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({ daily, unit }) => {
  const [expandedDate, setExpandedDate] = useState<string | null>(daily[0]?.date ?? null);

  if (daily.length === 0) return null;

  const weekMin = Math.min(...daily.map((d) => d.tempMin));
  const weekMax = Math.max(...daily.map((d) => d.tempMax));
  const weekSpan = Math.max(1, weekMax - weekMin);

  return (
    <section
      aria-label="7-day weather forecast"
      className="rounded-2xl bg-slate-900/55 backdrop-blur-md border border-sky-200/15 p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
            7-Day Extended Outlook
          </h2>
          <p className="text-xs sm:text-sm text-sky-200/65 mt-0.5">
            Select any day to inspect solar, wind, and precipitation details
          </p>
        </div>
        <span className="font-mono text-xs text-sky-200/60 whitespace-nowrap shrink-0">
          7 days
        </span>
      </div>

      <div className="divide-y divide-sky-200/10">
        {daily.map((day, idx) => {
          const cond = getWeatherConditionMeta(day.weatherCode, true);
          const uvMeta = getUvRiskMeta(day.uvIndexMax);
          const isExpanded = expandedDate === day.date;
          const leftPct = ((day.tempMin - weekMin) / weekSpan) * 100;
          const widthPct = Math.max(6, ((day.tempMax - day.tempMin) / weekSpan) * 100);

          return (
            <div key={day.date} className="py-1">
              <button
                type="button"
                onClick={() => setExpandedDate(isExpanded ? null : day.date)}
                aria-expanded={isExpanded}
                className="w-full py-3 px-2 rounded-xl hover:bg-sky-500/10 transition-colors grid grid-cols-12 items-center gap-2 sm:gap-4 text-left cursor-pointer"
              >
                {/* Day & Date */}
                <div className="col-span-4 sm:col-span-3">
                  <p className="text-sm font-semibold text-white">
                    {formatDayName(day.date, idx)}
                  </p>
                  <p className="text-xs text-sky-200/60">
                    {formatLocalDateReadable(day.date)}
                  </p>
                </div>

                {/* Condition Icon & Label */}
                <div className="col-span-3 sm:col-span-3 flex items-center gap-2.5 min-w-0">
                  <WeatherIcon code={day.weatherCode} isDay size="sm" animated={false} />
                  <span className="text-xs sm:text-sm text-sky-100/85 truncate hidden sm:inline">
                    {cond.shortLabel}
                  </span>
                </div>

                {/* Rain Probability */}
                <div className="col-span-2 sm:col-span-2 flex items-center gap-1 font-mono tabular-nums text-xs text-sky-300">
                  <Droplets className="w-3.5 h-3.5 shrink-0" />
                  <span>{Math.round(day.precipitationProbabilityMax)}%</span>
                </div>

                {/* Min / Range Bar / Max */}
                <div className="col-span-3 sm:col-span-4 flex items-center justify-end gap-2 sm:gap-3">
                  <span className="font-mono tabular-nums text-xs sm:text-sm text-sky-200/70 w-9 text-right">
                    {formatTemp(day.tempMin, unit)}
                  </span>

                  <div className="hidden sm:block flex-1 max-w-[120px] h-1.5 rounded-full bg-slate-950/70 relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-300"
                      style={{
                        left: `${leftPct}%`,
                        width: `${Math.min(100 - leftPct, widthPct)}%`,
                      }}
                    />
                  </div>

                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-white w-9 text-right">
                    {formatTemp(day.tempMax, unit)}
                  </span>

                  <ChevronDown
                    className={`w-4 h-4 text-sky-200/55 transition-transform duration-200 shrink-0 ${
                      isExpanded ? 'rotate-180 text-sky-300' : ''
                    }`}
                  />
                </div>
              </button>

              {isExpanded && (
                <div className="px-3 pb-3 pt-2 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-sky-200/10 bg-slate-950/30 rounded-b-xl text-xs">
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <p className="text-sky-200/60">Max UV Index</p>
                      <p className="font-mono tabular-nums font-semibold text-white">
                        {day.uvIndexMax.toFixed(1)}{' '}
                        <span className={uvMeta.colorClass}>({uvMeta.label})</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Wind className="w-4 h-4 text-sky-300 shrink-0" />
                    <div>
                      <p className="text-sky-200/60">Peak Wind / Gusts</p>
                      <p className="font-mono tabular-nums font-semibold text-white">
                        {formatWindSpeed(day.windSpeedMax, unit)} /{' '}
                        {formatWindSpeed(day.windGustsMax, unit)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-sky-300 shrink-0" />
                    <div>
                      <p className="text-sky-200/60">Total Precipitation</p>
                      <p className="font-mono tabular-nums font-semibold text-white">
                        {day.precipitationSum.toFixed(1)} mm
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 shrink-0">
                      <Sunrise className="w-3.5 h-3.5 text-amber-300" />
                      <Sunset className="w-3.5 h-3.5 text-orange-300" />
                    </div>
                    <div>
                      <p className="text-sky-200/60">Sunrise / Sunset</p>
                      <p className="font-mono tabular-nums font-semibold text-white">
                        {formatLocalIsoTime(day.sunrise)} · {formatLocalIsoTime(day.sunset)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
