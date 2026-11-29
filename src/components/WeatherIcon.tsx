import React from 'react';
import { getWeatherConditionMeta } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<WeatherIconProps['size']>, string> = {
  sm: 'w-6 h-6',
  md: 'w-9 h-9',
  lg: 'w-14 h-14',
  xl: 'w-24 h-24',
};

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = true,
  size = 'md',
  animated = true,
  className = '',
}) => {
  const { category, label } = getWeatherConditionMeta(code, isDay);
  const sizeClass = SIZE_CLASSES[size];
  const floatAnim = animated ? 'animate-float-slow' : '';

  if (category === 'sunny') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label={label}
        className={`${sizeClass} ${className} shrink-0`}
      >
        <defs>
          <radialGradient id="sunCoreGrad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
        </defs>
        <g className={animated ? 'origin-center animate-spin-slow' : ''}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <line
              key={angle}
              x1="32"
              y1="6"
              x2="32"
              y2="13"
              stroke="#FCD34D"
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${angle} 32 32)`}
            />
          ))}
        </g>
        <circle cx="32" cy="32" r="14" fill="url(#sunCoreGrad)" />
      </svg>
    );
  }

  if (category === 'clear-night') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label={label}
        className={`${sizeClass} ${floatAnim} ${className} shrink-0`}
      >
        <defs>
          <linearGradient id="moonGrad" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#7DD3FC" />
          </linearGradient>
        </defs>
        <path
          d="M42.5 40.8A16.5 16.5 0 0 1 23.2 21.5a16.6 16.6 0 0 1 2.2-8.2A17 17 0 1 0 50.7 38.6a16.5 16.5 0 0 1-8.2 2.2Z"
          fill="url(#moonGrad)"
        />
        <circle cx="46" cy="18" r="2" fill="#BAE6FD" />
        <circle cx="51" cy="26" r="1.4" fill="#BAE6FD" opacity="0.75" />
      </svg>
    );
  }

  if (category === 'partly-cloudy' || category === 'partly-cloudy-night') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label={label}
        className={`${sizeClass} ${floatAnim} ${className} shrink-0`}
      >
        <defs>
          <linearGradient id="cloudFrontGrad" x1="16" y1="24" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
        </defs>
        {category === 'partly-cloudy' ? (
          <g>
            <circle cx="24" cy="24" r="10" fill="#FACC15" />
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <line
                key={angle}
                x1="24"
                y1="9"
                x2="24"
                y2="12"
                stroke="#FDE047"
                strokeWidth="2.5"
                strokeLinecap="round"
                transform={`rotate(${angle} 24 24)`}
              />
            ))}
          </g>
        ) : (
          <path
            d="M27.5 29a9.5 9.5 0 0 1-9.5-9.5c0-1.6.4-3.1 1.1-4.5a9.8 9.8 0 1 0 12.9 12.9c-1.4.7-2.9 1.1-4.5 1.1Z"
            fill="#BAE6FD"
          />
        )}
        <path
          d="M21 48h25a9 9 0 0 0 1.4-17.9A12 12 0 0 0 24.4 27a9.5 9.5 0 0 0-3.4 21Z"
          fill="url(#cloudFrontGrad)"
        />
      </svg>
    );
  }

  if (category === 'cloudy') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label={label}
        className={`${sizeClass} ${floatAnim} ${className} shrink-0`}
      >
        <path
          d="M27 36h22a7.5 7.5 0 0 0 1.1-14.9A10 10 0 0 0 30.8 18a8 8 0 0 0-3.8 18Z"
          fill="#7DD3FC"
          opacity="0.45"
        />
        <path
          d="M17 48h28a9.5 9.5 0 0 0 1.5-18.9A12.5 12.5 0 0 0 22.3 25a10 10 0 0 0-5.3 23Z"
          fill="#E2E8F0"
        />
      </svg>
    );
  }

  if (category === 'fog') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label={label}
        className={`${sizeClass} ${className} shrink-0`}
      >
        <path
          d="M18 35h28a8 8 0 0 0 1.2-15.9A11 11 0 0 0 25.7 16a8.5 8.5 0 0 0-7.7 19Z"
          fill="#CBD5E1"
        />
        <line x1="14" y1="42" x2="50" y2="42" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="18" y1="49" x2="46" y2="49" stroke="#7DD3FC" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
      </svg>
    );
  }

  if (category === 'drizzle' || category === 'rain') {
    const isHeavy = category === 'rain';
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label={label}
        className={`${sizeClass} ${className} shrink-0`}
      >
        <path
          d="M17 39h29a9 9 0 0 0 1.3-17.9A12 12 0 0 0 24.3 17.5a9.5 9.5 0 0 0-7.3 21.5Z"
          fill="#CBD5E1"
        />
        <g className={animated ? 'animate-rain-drop' : ''}>
          <line x1="23" y1="44" x2="20" y2={isHeavy ? '53' : '50'} stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <line x1="33" y1="44" x2="30" y2={isHeavy ? '55' : '51'} stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <line x1="43" y1="44" x2="40" y2={isHeavy ? '53' : '50'} stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (category === 'snow') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-label={label}
        className={`${sizeClass} ${className} shrink-0`}
      >
        <path
          d="M17 38h29a9 9 0 0 0 1.3-17.9A12 12 0 0 0 24.3 16.5a9.5 9.5 0 0 0-7.3 21.5Z"
          fill="#E2E8F0"
        />
        <g className={animated ? 'animate-float-slow' : ''}>
          <circle cx="22" cy="47" r="2.6" fill="#E0F2FE" />
          <circle cx="32" cy="51" r="2.8" fill="#BAE6FD" />
          <circle cx="42" cy="47" r="2.6" fill="#E0F2FE" />
        </g>
      </svg>
    );
  }

  // Storm
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-label={label}
      className={`${sizeClass} ${className} shrink-0`}
    >
      <path
        d="M17 38h29a9 9 0 0 0 1.3-17.9A12 12 0 0 0 24.3 16.5a9.5 9.5 0 0 0-7.3 21.5Z"
        fill="#94A3B8"
      />
      <path
        d="M34 38l-6 10h6l-3 9 10-12h-6l3-7h-4Z"
        fill="#FACC15"
      />
    </svg>
  );
};
