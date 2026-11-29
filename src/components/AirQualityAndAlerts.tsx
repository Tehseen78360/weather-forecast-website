import React from 'react';
import { Wind, ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AirQualityData, WeatherAlertItem } from '../types/weather';
import { getUsAqiMeta } from '../utils/weatherCodes';

interface AirQualityAndAlertsProps {
  airQuality: AirQualityData | null;
  alerts: WeatherAlertItem[];
}

export const AirQualityAndAlerts: React.FC<AirQualityAndAlertsProps> = ({
  airQuality,
  alerts,
}) => {
  const usAqi = airQuality?.usAqi ?? null;
  const aqiMeta = getUsAqiMeta(usAqi);
  const aqiProgress = usAqi !== null ? Math.min(100, Math.max(4, (usAqi / 300) * 100)) : 0;

  const pollutants = [
    { label: 'PM2.5', value: airQuality?.pm25, unit: 'µg/m³' },
    { label: 'PM10', value: airQuality?.pm10, unit: 'µg/m³' },
    { label: 'Ozone (O₃)', value: airQuality?.ozone, unit: 'µg/m³' },
    { label: 'Nitrogen Dioxide (NO₂)', value: airQuality?.nitrogenDioxide, unit: 'µg/m³' },
    { label: 'Sulphur Dioxide (SO₂)', value: airQuality?.sulphurDioxide, unit: 'µg/m³' },
    { label: 'Carbon Monoxide (CO)', value: airQuality?.carbonMonoxide, unit: 'µg/m³' },
  ];

  return (
    <section
      id="air-alerts"
      aria-label="Air quality index and weather alerts"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* Air Quality Panel */}
      <div className="lg:col-span-7 rounded-2xl bg-slate-900/55 backdrop-blur-md border border-sky-200/15 p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
              Air Quality Index
            </h2>
            <p className="text-xs sm:text-sm text-sky-200/65 mt-0.5">
              Live atmospheric particulate and gas readings from Open-Meteo
            </p>
          </div>
          <Wind className="w-5 h-5 text-sky-300/80 shrink-0" />
        </div>

        {airQuality && usAqi !== null ? (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono tabular-nums text-4xl font-bold text-white">
                  {Math.round(usAqi)}
                </span>
                <span className="text-xs text-sky-200/65 font-mono">US AQI</span>
                <span className={`text-sm font-semibold ${aqiMeta.textClass}`}>
                  {aqiMeta.label}
                </span>
              </div>
              {airQuality.europeanAqi !== null && (
                <span className="font-mono tabular-nums text-xs text-sky-200/70">
                  European AQI: {Math.round(airQuality.europeanAqi)}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div className="h-2 rounded-full bg-slate-950/70 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${aqiMeta.barClass}`}
                  style={{ width: `${aqiProgress}%` }}
                />
              </div>
              <p className="text-xs sm:text-sm text-sky-100/80">{aqiMeta.advice}</p>
            </div>

            <div className="pt-3 border-t border-sky-200/12 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {pollutants.map((item) => (
                <div key={item.label} className="space-y-0.5">
                  <p className="text-xs text-sky-200/60">{item.label}</p>
                  <p className="font-mono tabular-nums text-sm font-semibold text-white">
                    {item.value !== null && item.value !== undefined
                      ? `${item.value.toFixed(1)} ${item.unit}`
                      : 'N/A'}
                  </p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="py-6 text-sm text-sky-200/70">
            Air quality telemetry is temporarily unavailable for this location.
          </div>
        )}
      </div>

      {/* Weather Alerts & Advisories Panel */}
      <div className="lg:col-span-5 rounded-2xl bg-slate-900/55 backdrop-blur-md border border-sky-200/15 p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
              Weather Alerts & Advisories
            </h2>
            <p className="text-xs sm:text-sm text-sky-200/65 mt-0.5">
              Active bulletins and live threshold monitoring
            </p>
          </div>
          <ShieldAlert className="w-5 h-5 text-sky-300/80 shrink-0" />
        </div>

        {alerts.length === 0 ? (
          <div className="py-6 flex items-start gap-3 text-sm text-sky-100/85">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">No active weather alerts</p>
              <p className="text-xs text-sky-200/65 mt-1 leading-relaxed">
                Current wind gusts, precipitation rates, UV exposure, visibility, and air quality are within normal ranges for this station.
              </p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-sky-200/12">
            {alerts.map((alert) => {
              const isSevere = alert.severity === 'extreme' || alert.severity === 'severe';
              return (
                <div key={alert.id} className="py-3.5 first:pt-1 last:pb-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 ${
                          isSevere ? 'text-rose-400' : 'text-amber-300'
                        }`}
                      />
                      <h3 className="text-sm font-semibold text-white">{alert.title}</h3>
                    </div>
                    <span
                      className={`text-xs font-mono ${
                        isSevere ? 'text-rose-300' : 'text-amber-200'
                      }`}
                    >
                      {alert.source === 'NWS' ? 'Official NWS' : 'Live Advisory'}
                    </span>
                  </div>
                  <p className="text-xs text-sky-100/75 leading-relaxed">
                    {alert.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
