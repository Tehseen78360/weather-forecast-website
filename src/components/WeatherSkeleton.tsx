import React from 'react';

export const WeatherSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading weather forecast">
      {/* Hero Skeleton */}
      <div className="rounded-2xl bg-slate-900/55 border border-sky-200/15 p-6 sm:p-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <div className="h-4 w-56 bg-sky-200/15 rounded" />
              <div className="h-9 w-72 bg-sky-200/15 rounded" />
            </div>
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-sky-200/15" />
              <div className="space-y-3">
                <div className="h-16 w-32 bg-sky-200/15 rounded" />
                <div className="h-5 w-44 bg-sky-200/15 rounded" />
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="h-4 w-32 bg-sky-200/15 rounded" />
            <div className="h-2 w-full bg-sky-200/15 rounded-full" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-12 bg-sky-200/10 rounded-lg" />
              <div className="h-12 bg-sky-200/10 rounded-lg" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-sky-200/10">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-20 bg-sky-200/10 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Chart Skeleton */}
      <div className="rounded-2xl bg-slate-900/55 border border-sky-200/15 p-6 space-y-4">
        <div className="h-6 w-52 bg-sky-200/15 rounded" />
        <div className="h-52 w-full bg-sky-200/10 rounded-xl" />
      </div>

      {/* Hourly & Daily Skeleton */}
      <div className="rounded-2xl bg-slate-900/55 border border-sky-200/15 p-6 space-y-4">
        <div className="h-6 w-40 bg-sky-200/15 rounded" />
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="min-w-[96px] h-36 bg-sky-200/10 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
};
