import React, { useEffect, useRef, useState } from 'react';
import { Search, X, RefreshCw, MapPin, Loader2 } from 'lucide-react';
import { GeoLocation, TemperatureUnit } from '../types/weather';
import { searchCities } from '../services/weatherApi';

interface SearchToolbarProps {
  unit: TemperatureUnit;
  onToggleUnit: (unit: TemperatureUnit) => void;
  onSelectCity: (location: GeoLocation) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  recentCities: GeoLocation[];
  activeCityId: string;
  onRemoveRecent: (cityId: string) => void;
}

export const SearchToolbar: React.FC<SearchToolbarProps> = ({
  unit,
  onToggleUnit,
  onSelectCity,
  onRefresh,
  isRefreshing,
  recentCities,
  activeCityId,
  onRemoveRecent,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeoLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const results = await searchCities(trimmed, controller.signal);
        setSuggestions(results);
        setIsOpen(true);
        setHighlightedIndex(results.length > 0 ? 0 : -1);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchError('Could not look up city names. Check your connection.');
          setSuggestions([]);
          setIsOpen(true);
        }
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleChoose = (city: GeoLocation) => {
    onSelectCity(city);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
    setSearchError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
      handleChoose(suggestions[highlightedIndex]);
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    try {
      const results = await searchCities(trimmed);
      if (results.length > 0) {
        handleChoose(results[0]);
      } else {
        setSuggestions([]);
        setSearchError(`No matching city found for "${trimmed}".`);
        setIsOpen(true);
      }
    } catch {
      setSearchError('Unable to reach geocoding service. Please try again.');
      setIsOpen(true);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <section aria-label="Location search and controls" className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* City Search Form */}
        <div ref={containerRef} className="relative flex-1 max-w-xl">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-sky-300/80 absolute left-3.5 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0 || searchError) setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search city or region (e.g. Tokyo, Paris, Chicago)..."
              aria-label="Search city by name"
              className="w-full h-11 pl-10 pr-24 rounded-xl bg-slate-900/70 border border-sky-200/18 text-sm text-white placeholder:text-sky-100/45 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSuggestions([]);
                  setSearchError(null);
                  setIsOpen(false);
                }}
                aria-label="Clear search"
                className="absolute right-20 p-1.5 text-sky-200/60 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 h-8 px-3.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSearching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                'Search'
              )}
            </button>
          </form>

          {/* Live Geocoding Dropdown */}
          {isOpen && (query.trim().length >= 2 || searchError) && (
            <div
              role="listbox"
              aria-label="City suggestions"
              className="absolute left-0 right-0 mt-2 rounded-xl bg-[#0B1D36] border border-sky-200/20 shadow-2xl overflow-hidden z-30"
            >
              {isSearching && suggestions.length === 0 ? (
                <div className="px-4 py-3 text-sm text-sky-100/70 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                  <span>Searching global stations...</span>
                </div>
              ) : searchError ? (
                <div className="px-4 py-3 text-sm text-amber-200">{searchError}</div>
              ) : suggestions.length === 0 ? (
                <div className="px-4 py-3 text-sm text-sky-100/70">
                  No cities found matching &ldquo;{query.trim()}&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-sky-200/10 max-h-72 overflow-y-auto">
                  {suggestions.map((city, idx) => (
                    <li key={city.id}>
                      <button
                        type="button"
                        onClick={() => handleChoose(city)}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          highlightedIndex === idx ? 'bg-sky-500/20' : 'hover:bg-sky-500/10'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                              {city.name}
                            </p>
                            <p className="text-xs text-sky-200/65 truncate">
                              {[city.admin1, city.country].filter(Boolean).join(', ')}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-xs text-sky-200/50 shrink-0">
                          {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Unit Toggle & Refresh */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex items-center p-1 rounded-xl bg-slate-900/70 border border-sky-200/15"
          >
            <button
              type="button"
              onClick={() => onToggleUnit('celsius')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unit === 'celsius'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-sky-100/75 hover:text-white'
              }`}
            >
              °C Metric
            </button>
            <button
              type="button"
              onClick={() => onToggleUnit('fahrenheit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unit === 'fahrenheit'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-sky-100/75 hover:text-white'
              }`}
            >
              °F Imperial
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh forecast"
            className="h-10 px-3.5 rounded-xl bg-slate-900/70 hover:bg-slate-800/80 border border-sky-200/15 text-sky-100 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Recently Searched Cities */}
      {recentCities.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap pt-0.5">
          <span className="text-xs text-sky-200/60 mr-1 whitespace-nowrap">Recent cities:</span>
          {recentCities.map((city) => {
            const isCurrent = city.id === activeCityId;
            return (
              <div
                key={city.id}
                className={`inline-flex items-center rounded-lg border text-xs transition-colors ${
                  isCurrent
                    ? 'bg-sky-500/20 border-sky-400/45 text-white'
                    : 'bg-slate-900/50 border-sky-200/12 text-sky-100/80 hover:border-sky-300/30 hover:text-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectCity(city)}
                  className="px-2.5 py-1.5 font-medium whitespace-nowrap cursor-pointer"
                >
                  {city.name}
                </button>
                {recentCities.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveRecent(city.id)}
                    aria-label={`Remove ${city.name} from recent cities`}
                    className="pr-2 pl-0.5 py-1.5 text-sky-200/50 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
