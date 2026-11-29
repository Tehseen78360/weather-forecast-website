import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  DashboardSection,
  GeoLocation,
  TemperatureUnit,
  WeatherBundle,
} from './types/weather';
import {
  DEFAULT_LOCATION,
  fetchWeatherBundle,
  reverseGeocodeCoordinates,
} from './services/weatherApi';
import {
  getBackgroundGradientClass,
  getWeatherConditionMeta,
} from './utils/weatherCodes';
import { TopBar } from './components/TopBar';
import { SearchToolbar } from './components/SearchToolbar';
import { CurrentWeatherHero } from './components/CurrentWeatherHero';
import { TemperatureTrendChart } from './components/TemperatureTrendChart';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { AirQualityAndAlerts } from './components/AirQualityAndAlerts';
import { CityComparison } from './components/CityComparison';
import { WeatherSkeleton } from './components/WeatherSkeleton';

const RECENT_STORAGE_KEY = 'swf_recent_cities_v1';
const UNIT_STORAGE_KEY = 'swf_temp_unit_v1';

function loadInitialRecentCities(): GeoLocation[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GeoLocation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, 6);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [DEFAULT_LOCATION];
}

function loadInitialUnit(): TemperatureUnit {
  try {
    const raw = localStorage.getItem(UNIT_STORAGE_KEY);
    if (raw === 'fahrenheit' || raw === 'celsius') return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'celsius';
}

export default function App() {
  const [recentCities, setRecentCities] = useState<GeoLocation[]>(loadInitialRecentCities);
  const [selectedLocation, setSelectedLocation] = useState<GeoLocation>(
    () => loadInitialRecentCities()[0] ?? DEFAULT_LOCATION
  );
  const [unit, setUnit] = useState<TemperatureUnit>(loadInitialUnit);
  const [weatherData, setWeatherData] = useState<WeatherBundle | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');

  // Persist unit preference
  useEffect(() => {
    try {
      localStorage.setItem(UNIT_STORAGE_KEY, unit);
    } catch {
      // Ignore storage write errors
    }
  }, [unit]);

  // Persist recent cities
  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentCities));
    } catch {
      // Ignore storage write errors
    }
  }, [recentCities]);

  const loadWeatherForLocation = useCallback(
    async (location: GeoLocation, options?: { silent?: boolean; signal?: AbortSignal }) => {
      const silent = options?.silent ?? false;
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const bundle = await fetchWeatherBundle(location, options?.signal);
        setWeatherData(bundle);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setErrorMessage(
          (err as Error).message ||
            'Unable to fetch live weather data. Please verify your connection and retry.'
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  // Fetch whenever selectedLocation changes
  useEffect(() => {
    const controller = new AbortController();
    loadWeatherForLocation(selectedLocation, { signal: controller.signal });
    return () => controller.abort();
  }, [selectedLocation, loadWeatherForLocation]);

  const registerRecentCity = useCallback((city: GeoLocation) => {
    setRecentCities((prev) => {
      const filtered = prev.filter((item) => item.id !== city.id);
      return [city, ...filtered].slice(0, 6);
    });
  }, []);

  const handleSelectCity = useCallback(
    (city: GeoLocation) => {
      setLocationNotice(null);
      setSelectedLocation(city);
      registerRecentCity(city);
    },
    [registerRecentCity]
  );

  const handleRemoveRecent = useCallback((cityId: string) => {
    setRecentCities((prev) => {
      const next = prev.filter((c) => c.id !== cityId);
      return next.length > 0 ? next : prev;
    });
  }, []);

  const handleRefresh = useCallback(() => {
    loadWeatherForLocation(selectedLocation, { silent: Boolean(weatherData) });
  }, [loadWeatherForLocation, selectedLocation, weatherData]);

  const handleDetectLocation = useCallback(() => {
    setLocationNotice(null);

    if (!('geolocation' in navigator)) {
      setLocationNotice(
        'Geolocation is not supported by your browser. Search for your city above instead.'
      );
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const resolvedLocation = await reverseGeocodeCoordinates(latitude, longitude);
          setSelectedLocation(resolvedLocation);
          registerRecentCity(resolvedLocation);
        } catch {
          setLocationNotice(
            'Your coordinates were detected, but city lookup failed. Showing forecast by coordinates.'
          );
        } finally {
          setIsLocating(false);
        }
      },
      (geoError) => {
        setIsLocating(false);
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setLocationNotice(
              'Location permission was denied. Enable location access in your browser settings or search by city name.'
            );
            break;
          case geoError.POSITION_UNAVAILABLE:
            setLocationNotice(
              'Location information is currently unavailable. Please search for your city manually.'
            );
            break;
          case geoError.TIMEOUT:
            setLocationNotice(
              'Location detection timed out. Please try again or search by city name.'
            );
            break;
          default:
            setLocationNotice('Could not determine your current location.');
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }, [registerRecentCity]);

  const handleNavigate = useCallback((section: DashboardSection) => {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const conditionCategory = weatherData
    ? getWeatherConditionMeta(
        weatherData.current.weatherCode,
        weatherData.current.isDay
      ).category
    : 'partly-cloudy';
  const bgGradient = getBackgroundGradientClass(conditionCategory);

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${bgGradient} text-slate-50 relative overflow-x-hidden transition-colors duration-700`}
    >
      {/* Subtle atmospheric sky light glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 -right-24 w-[520px] h-[520px] rounded-full bg-sky-400/12 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-[460px] h-[460px] rounded-full bg-blue-400/10 blur-3xl" />
      </div>

      <TopBar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onDetectLocation={handleDetectLocation}
        isLocating={isLocating}
      />

      <main className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <SearchToolbar
          unit={unit}
          onToggleUnit={setUnit}
          onSelectCity={handleSelectCity}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          recentCities={recentCities}
          activeCityId={selectedLocation.id}
          onRemoveRecent={handleRemoveRecent}
        />

        {/* Geolocation Permission / Error Notice */}
        {locationNotice && (
          <div
            role="alert"
            className="rounded-xl bg-amber-950/60 border border-amber-300/30 px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm text-amber-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>{locationNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setLocationNotice(null)}
              aria-label="Dismiss location notice"
              className="text-amber-200/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* API Fetch Error Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-950/60 border border-rose-300/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Unable to load weather forecast
                </h2>
                <p className="text-xs sm:text-sm text-rose-100/80 mt-0.5">
                  {errorMessage}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="px-4 py-2 rounded-lg bg-rose-400/20 hover:bg-rose-400/30 border border-rose-300/30 text-xs font-semibold text-white whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Primary Dashboard Content */}
        {isLoading && !weatherData ? (
          <WeatherSkeleton />
        ) : weatherData ? (
          <div className="space-y-6">
            <CurrentWeatherHero data={weatherData} unit={unit} />

            <TemperatureTrendChart hourly={weatherData.hourly24} unit={unit} />

            <HourlyForecast hourly={weatherData.hourly24} unit={unit} />

            <DailyForecast daily={weatherData.daily7} unit={unit} />

            <AirQualityAndAlerts
              airQuality={weatherData.airQuality}
              alerts={weatherData.alerts}
            />

            <CityComparison
              activeLocation={weatherData.location}
              unit={unit}
              onSelectAsPrimary={(loc) => {
                handleSelectCity(loc);
                handleNavigate('overview');
              }}
            />
          </div>
        ) : null}
      </main>

      <footer className="relative z-10 border-t border-sky-200/12 mt-10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-sky-200/60">
          <p>Smart Weather Forecast · Live meteorological &amp; air quality data via Open-Meteo</p>
          <p className="font-mono tabular-nums">
            {weatherData
              ? `Active station: ${weatherData.location.name} (${weatherData.timezone})`
              : 'Global forecast stations'}
          </p>
        </div>
      </footer>
    </div>
  );
}
