import React, { useEffect, useState } from 'react';
import { Plus, X, ArrowUpRight, Loader2, Search, MapPin } from 'lucide-react';
import { GeoLocation, TemperatureUnit, WeatherBundle } from '../types/weather';
import {
  COMPARISON_PRESET_LOCATIONS,
  fetchWeatherBundle,
  searchCities,
} from '../services/weatherApi';
import {
  formatTemp,
  formatWindSpeed,
  getCompassDirection,
  getUsAqiMeta,
  getWeatherConditionMeta,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CityComparisonProps {
  activeLocation: GeoLocation;
  unit: TemperatureUnit;
  onSelectAsPrimary: (location: GeoLocation) => void;
}

const MAX_COMPARE_CITIES = 4;

export const CityComparison: React.FC<CityComparisonProps> = ({
  activeLocation,
  unit,
  onSelectAsPrimary,
}) => {
  const [compareCities, setCompareCities] = useState<GeoLocation[]>(() => {
    const initial: GeoLocation[] = [activeLocation];
    for (const preset of COMPARISON_PRESET_LOCATIONS) {
      if (initial.length >= 3) break;
      if (preset.id !== activeLocation.id && preset.name !== activeLocation.name) {
        initial.push(preset);
      }
    }
    return initial;
  });

  const [bundles, setBundles] = useState<Record<string, WeatherBundle>>({});
  const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({});
  const [errorIds, setErrorIds] = useState<Record<string, string>>({});

  const [addQuery, setAddQuery] = useState('');
  const [addResults, setAddResults] = useState<GeoLocation[]>([]);
  const [isSearchingAdd, setIsSearchingAdd] = useState(false);

  // Fetch live weather for any city in compareCities not yet loaded
  useEffect(() => {
    compareCities.forEach((city) => {
      if (bundles[city.id] || loadingIds[city.id]) return;

      setLoadingIds((prev) => ({ ...prev, [city.id]: true }));
      setErrorIds((prev) => {
        const next = { ...prev };
        delete next[city.id];
        return next;
      });

      fetchWeatherBundle(city)
        .then((data) => {
          setBundles((prev) => ({ ...prev, [city.id]: data }));
        })
        .catch(() => {
          setErrorIds((prev) => ({
            ...prev,
            [city.id]: 'Failed to load weather data.',
          }));
        })
        .finally(() => {
          setLoadingIds((prev) => ({ ...prev, [city.id]: false }));
        });
    });
  }, [compareCities, bundles, loadingIds]);

  // Debounced city search for adding to comparison
  useEffect(() => {
    const trimmed = addQuery.trim();
    if (trimmed.length < 2) {
      setAddResults([]);
      setIsSearchingAdd(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearchingAdd(true);
      try {
        const results = await searchCities(trimmed, controller.signal);
        setAddResults(results.slice(0, 5));
      } catch {
        setAddResults([]);
      } finally {
        setIsSearchingAdd(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [addQuery]);

  const handleAddCity = (city: GeoLocation) => {
    if (compareCities.some((c) => c.id === city.id)) {
      setAddQuery('');
      setAddResults([]);
      return;
    }
    if (compareCities.length >= MAX_COMPARE_CITIES) return;
    setCompareCities((prev) => [...prev, city]);
    setAddQuery('');
    setAddResults([]);
  };

  const handleRemoveCity = (cityId: string) => {
    setCompareCities((prev) => prev.filter((c) => c.id !== cityId));
  };

  const handleRetryCity = (city: GeoLocation) => {
    setBundles((prev) => {
      const next = { ...prev };
      delete next[city.id];
      return next;
    });
    setErrorIds((prev) => {
      const next = { ...prev };
      delete next[city.id];
      return next;
    });
  };

  const isActiveAlreadyIncluded = compareCities.some((c) => c.id === activeLocation.id);

  return (
    <section
      id="compare"
      aria-label="Multi-city weather comparison"
      className="rounded-2xl bg-slate-900/55 backdrop-blur-md border border-sky-200/15 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
            City Weather Comparison
          </h2>
          <p className="text-xs sm:text-sm text-sky-200/65 mt-0.5">
            Compare live conditions side-by-side for up to {MAX_COMPARE_CITIES} cities
          </p>
        </div>

        {/* Add City to Comparison */}
        <div className="flex flex-wrap items-center gap-2.5">
          {!isActiveAlreadyIncluded && compareCities.length < MAX_COMPARE_CITIES && (
            <button
              type="button"
              onClick={() => handleAddCity(activeLocation)}
              className="h-9 px-3 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-xs font-semibold text-sky-100 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add {activeLocation.name}</span>
            </button>
          )}

          {compareCities.length < MAX_COMPARE_CITIES && (
            <div className="relative w-64">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-sky-300/70 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={addQuery}
                  onChange={(e) => setAddQuery(e.target.value)}
                  placeholder="Add city to compare..."
                  aria-label="Add city to comparison"
                  className="w-full h-9 pl-8 pr-8 rounded-lg bg-slate-950/60 border border-sky-200/18 text-xs text-white placeholder:text-sky-200/45 focus:outline-none focus:border-sky-400"
                />
                {isSearchingAdd && (
                  <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin absolute right-2.5" />
                )}
              </div>

              {addResults.length > 0 && (
                <ul className="absolute left-0 right-0 mt-1.5 rounded-xl bg-[#0B1D36] border border-sky-200/20 shadow-xl divide-y divide-sky-200/10 z-20 max-h-52 overflow-y-auto">
                  {addResults.map((res) => (
                    <li key={res.id}>
                      <button
                        type="button"
                        onClick={() => handleAddCity(res)}
                        className="w-full px-3 py-2 text-left hover:bg-sky-500/15 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white truncate">{res.name}</p>
                          <p className="text-[11px] text-sky-200/60 truncate">
                            {[res.admin1, res.country].filter(Boolean).join(', ')}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick preset additions when slots remain */}
      {compareCities.length < MAX_COMPARE_CITIES && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-sky-200/60">Quick add:</span>
          {COMPARISON_PRESET_LOCATIONS.filter(
            (p) => !compareCities.some((c) => c.id === p.id)
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleAddCity(preset)}
              className="px-2.5 py-1 rounded-lg bg-slate-950/45 hover:bg-sky-500/20 border border-sky-200/12 text-sky-100/80 hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      )}

      {compareCities.length === 0 ? (
        <div className="py-8 text-center text-sm text-sky-200/70">
          Add two or more cities above to compare live temperatures, wind, humidity, and air quality.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {compareCities.map((city) => {
            const bundle = bundles[city.id];
            const isLoading = Boolean(loadingIds[city.id]);
            const errorMsg = errorIds[city.id];

            if (isLoading || (!bundle && !errorMsg)) {
              return (
                <div
                  key={city.id}
                  className="rounded-xl bg-slate-950/40 border border-sky-200/10 p-4 space-y-3 animate-pulse"
                >
                  <div className="h-5 w-28 bg-sky-200/15 rounded" />
                  <div className="h-10 w-20 bg-sky-200/15 rounded" />
                  <div className="space-y-2 pt-2">
                    <div className="h-3.5 w-full bg-sky-200/10 rounded" />
                    <div className="h-3.5 w-3/4 bg-sky-200/10 rounded" />
                    <div className="h-3.5 w-5/6 bg-sky-200/10 rounded" />
                  </div>
                </div>
              );
            }

            if (errorMsg || !bundle) {
              return (
                <div
                  key={city.id}
                  className="rounded-xl bg-slate-950/40 border border-rose-300/25 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-white">{city.name}</p>
                      <p className="text-xs text-rose-200/80 mt-1">{errorMsg}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCity(city.id)}
                      aria-label={`Remove ${city.name}`}
                      className="text-sky-200/50 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRetryCity(city)}
                    className="px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-200 text-xs font-semibold hover:bg-sky-500/30 self-start cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              );
            }

            const cond = getWeatherConditionMeta(
              bundle.current.weatherCode,
              bundle.current.isDay
            );
            const aqiMeta = getUsAqiMeta(bundle.airQuality?.usAqi ?? null);
            const today = bundle.daily7[0];

            return (
              <div
                key={city.id}
                className="rounded-xl bg-slate-950/40 border border-sky-200/12 p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold text-white truncate">
                        {bundle.location.name}
                      </h3>
                      <p className="text-xs text-sky-200/60 truncate">
                        {bundle.location.country}
                      </p>
                    </div>
                    {compareCities.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCity(city.id)}
                        aria-label={`Remove ${bundle.location.name} from comparison`}
                        className="p-1 text-sky-200/50 hover:text-white transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono tabular-nums text-3xl font-bold text-white">
                        {formatTemp(bundle.current.temperature, unit)}
                      </p>
                      <p className="text-xs text-sky-100/80 mt-0.5">{cond.label}</p>
                    </div>
                    <WeatherIcon
                      code={bundle.current.weatherCode}
                      isDay={bundle.current.isDay}
                      size="lg"
                      animated={false}
                    />
                  </div>

                  <div className="pt-2 border-t border-sky-200/10 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-sky-200/65">Feels Like</span>
                      <span className="font-mono tabular-nums text-white">
                        {formatTemp(bundle.current.apparentTemperature, unit, true)}
                      </span>
                    </div>
                    {today && (
                      <div className="flex justify-between">
                        <span className="text-sky-200/65">Today High / Low</span>
                        <span className="font-mono tabular-nums text-white">
                          {formatTemp(today.tempMax, unit)} / {formatTemp(today.tempMin, unit)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-sky-200/65">Humidity</span>
                      <span className="font-mono tabular-nums text-white">
                        {Math.round(bundle.current.humidity)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sky-200/65">Wind</span>
                      <span className="font-mono tabular-nums text-white">
                        {formatWindSpeed(bundle.current.windSpeed, unit)}{' '}
                        {getCompassDirection(bundle.current.windDirection)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sky-200/65">Rain Chance</span>
                      <span className="font-mono tabular-nums text-sky-300">
                        {Math.round(bundle.current.precipitationProbability)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sky-200/65">UV / Pressure</span>
                      <span className="font-mono tabular-nums text-white">
                        {bundle.current.uvIndex.toFixed(1)} · {Math.round(bundle.current.pressureMsl)} hPa
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sky-200/65">Air Quality</span>
                      <span className={`font-mono tabular-nums font-medium ${aqiMeta.textClass}`}>
                        {bundle.airQuality?.usAqi !== null && bundle.airQuality?.usAqi !== undefined
                          ? `${Math.round(bundle.airQuality.usAqi)} · ${aqiMeta.label}`
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectAsPrimary(bundle.location)}
                  className="w-full py-2 px-3 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/25 text-xs font-semibold text-sky-100 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>View Full Forecast</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
