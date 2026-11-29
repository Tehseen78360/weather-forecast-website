import React, { useMemo, useState } from 'react';
import { HourlyForecastItem, TemperatureUnit } from '../types/weather';
import {
  convertTempNumber,
  formatHourShort,
  formatTemp,
  getWeatherConditionMeta,
} from '../utils/weatherCodes';

interface TemperatureTrendChartProps {
  hourly: HourlyForecastItem[];
  unit: TemperatureUnit;
}

type ChartMode = 'temperature' | 'precipitation';

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

export const TemperatureTrendChart: React.FC<TemperatureTrendChartProps> = ({
  hourly,
  unit,
}) => {
  const [mode, setMode] = useState<ChartMode>('temperature');
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const items = hourly.slice(0, 24);
  const width = 880;
  const height = 240;
  const padLeft = 44;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const chartData = useMemo(() => {
    if (items.length === 0) return null;

    if (mode === 'temperature') {
      const temps = items.map((h) => convertTempNumber(h.temperature, unit));
      const feels = items.map((h) => convertTempNumber(h.apparentTemperature, unit));
      const allVals = [...temps, ...feels];
      const rawMin = Math.min(...allVals);
      const rawMax = Math.max(...allVals);
      const spread = Math.max(4, rawMax - rawMin);
      const minVal = Math.floor(rawMin - spread * 0.15);
      const maxVal = Math.ceil(rawMax + spread * 0.15);
      const denom = Math.max(1, maxVal - minVal);

      const tempPoints = items.map((_, i) => ({
        x: padLeft + (i / Math.max(1, items.length - 1)) * plotW,
        y: padTop + (1 - (temps[i] - minVal) / denom) * plotH,
      }));
      const feelsPoints = items.map((_, i) => ({
        x: padLeft + (i / Math.max(1, items.length - 1)) * plotW,
        y: padTop + (1 - (feels[i] - minVal) / denom) * plotH,
      }));

      const linePath = buildSmoothPath(tempPoints);
      const feelsPath = buildSmoothPath(feelsPoints);
      const areaPath = `${linePath} L ${tempPoints[tempPoints.length - 1].x.toFixed(2)} ${(
        padTop + plotH
      ).toFixed(2)} L ${tempPoints[0].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} Z`;

      const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
        const val = maxVal - ratio * denom;
        return {
          y: padTop + ratio * plotH,
          label: `${Math.round(val)}°`,
        };
      });

      return {
        primaryPoints: tempPoints,
        secondaryPoints: feelsPoints,
        linePath,
        secondaryPath: feelsPath,
        areaPath,
        yTicks,
        minDisplay: `${Math.round(rawMin)}°${unit === 'fahrenheit' ? 'F' : 'C'}`,
        maxDisplay: `${Math.round(rawMax)}°${unit === 'fahrenheit' ? 'F' : 'C'}`,
      };
    }

    // Precipitation probability mode (0 - 100%)
    const probs = items.map((h) => h.precipitationProbability);
    const probPoints = items.map((_, i) => ({
      x: padLeft + (i / Math.max(1, items.length - 1)) * plotW,
      y: padTop + (1 - probs[i] / 100) * plotH,
    }));

    const linePath = buildSmoothPath(probPoints);
    const areaPath = `${linePath} L ${probPoints[probPoints.length - 1].x.toFixed(2)} ${(
      padTop + plotH
    ).toFixed(2)} L ${probPoints[0].x.toFixed(2)} ${(padTop + plotH).toFixed(2)} Z`;

    const yTicks = [100, 75, 50, 25, 0].map((pct) => ({
      y: padTop + (1 - pct / 100) * plotH,
      label: `${pct}%`,
    }));

    return {
      primaryPoints: probPoints,
      secondaryPoints: null,
      linePath,
      secondaryPath: null,
      areaPath,
      yTicks,
      minDisplay: `${Math.min(...probs)}%`,
      maxDisplay: `${Math.max(...probs)}%`,
    };
  }, [items, mode, unit, plotW, plotH]);

  if (!chartData || items.length === 0) return null;

  const safeIndex = Math.min(activeIndex, items.length - 1);
  const selectedHour = items[safeIndex];
  const selectedPoint = chartData.primaryPoints[safeIndex];
  const selectedCond = getWeatherConditionMeta(selectedHour.weatherCode, selectedHour.isDay);

  return (
    <section
      aria-label="24-hour weather trend chart"
      className="rounded-2xl bg-slate-900/55 backdrop-blur-md border border-sky-200/15 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
            24-Hour Atmospheric Trend
          </h2>
          <p className="text-xs sm:text-sm text-sky-200/65 mt-0.5 tabular-nums">
            {mode === 'temperature'
              ? `Range ${chartData.minDisplay} to ${chartData.maxDisplay} · Solid curve: air temp · Dashed: feels like`
              : `Peak precipitation probability ${chartData.maxDisplay} over the next 24 hours`}
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart metric mode"
          className="inline-flex items-center p-1 rounded-xl bg-slate-950/60 border border-sky-200/15 self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            onClick={() => setMode('temperature')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'temperature'
                ? 'bg-sky-500 text-slate-950'
                : 'text-sky-100/75 hover:text-white'
            }`}
          >
            Temperature
          </button>
          <button
            type="button"
            onClick={() => setMode('precipitation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'precipitation'
                ? 'bg-sky-500 text-slate-950'
                : 'text-sky-100/75 hover:text-white'
            }`}
          >
            Rain Chance
          </button>
        </div>
      </div>

      {/* Selected Hour Inspection Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-950/45 border border-sky-200/10 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono tabular-nums font-semibold text-sky-300">
            {safeIndex === 0 ? 'Now' : formatHourShort(selectedHour.time)}
          </span>
          <span aria-hidden="true" className="text-sky-200/35">·</span>
          <span className="text-white font-medium">{selectedCond.label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums text-xs sm:text-sm">
          <span className="text-white">
            Temp <strong>{formatTemp(selectedHour.temperature, unit, true)}</strong>
          </span>
          <span className="text-sky-200/75">
            Feels {formatTemp(selectedHour.apparentTemperature, unit, true)}
          </span>
          <span className="text-sky-300">
            Rain {Math.round(selectedHour.precipitationProbability)}%
          </span>
        </div>
      </div>

      {/* Interactive SVG Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[600px] h-auto select-none"
          role="img"
          aria-label="Interactive 24-hour trend chart"
        >
          <defs>
            <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={mode === 'temperature' ? '#38BDF8' : '#60A5FA'}
                stopOpacity="0.35"
              />
              <stop
                offset="100%"
                stopColor={mode === 'temperature' ? '#38BDF8' : '#60A5FA'}
                stopOpacity="0.01"
              />
            </linearGradient>
          </defs>

          {/* Horizontal Y gridlines */}
          {chartData.yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="rgba(186, 230, 253, 0.10)"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                fill="rgba(186, 230, 253, 0.65)"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Area fill */}
          <path d={chartData.areaPath} fill="url(#trendAreaGrad)" />

          {/* Secondary dashed line (Feels Like) */}
          {chartData.secondaryPath && (
            <path
              d={chartData.secondaryPath}
              fill="none"
              stroke="rgba(186, 230, 253, 0.45)"
              strokeWidth="1.75"
              strokeDasharray="5 5"
            />
          )}

          {/* Primary curve */}
          <path
            d={chartData.linePath}
            fill="none"
            stroke={mode === 'temperature' ? '#38BDF8' : '#60A5FA'}
            strokeWidth="2.75"
            strokeLinecap="round"
          />

          {/* Vertical inspection crosshair */}
          {selectedPoint && (
            <line
              x1={selectedPoint.x}
              y1={padTop}
              x2={selectedPoint.x}
              y2={padTop + plotH}
              stroke="rgba(56, 189, 248, 0.45)"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
          )}

          {/* X-axis labels every 3 hours + interactive hit columns */}
          {items.map((hour, i) => {
            const pt = chartData.primaryPoints[i];
            const isSelected = i === safeIndex;
            const showLabel = i === 0 || i % 3 === 0 || i === items.length - 1;
            const colWidth = plotW / items.length;

            return (
              <g key={hour.time}>
                {showLabel && (
                  <text
                    x={pt.x}
                    y={height - 10}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : 'rgba(186, 230, 253, 0.65)'}
                    fontSize="11"
                    fontWeight={isSelected ? '600' : '400'}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {i === 0 ? 'Now' : formatHourShort(hour.time)}
                  </text>
                )}

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 5.5 : 2.5}
                  fill={isSelected ? '#FFFFFF' : '#38BDF8'}
                  stroke={isSelected ? '#0EA5E9' : 'none'}
                  strokeWidth={isSelected ? 2.5 : 0}
                  className="pointer-events-none"
                />

                <rect
                  x={pt.x - colWidth / 2}
                  y={padTop}
                  width={colWidth}
                  height={plotH + padBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => setActiveIndex(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};
