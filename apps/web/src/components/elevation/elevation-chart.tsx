'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { ElevationProfile } from '@moto/types';
import { metersToKm } from '@moto/utils';

interface Props {
  profile: ElevationProfile;
  totalDistance: number;
}

interface ChartPoint {
  distance: number; // km
  elevation: number; // m
}

export function ElevationChart({ profile }: Props) {
  const data: ChartPoint[] = profile.samples.map(([distM, elevM]) => ({
    distance: metersToKm(distM),
    elevation: Math.round(elevM),
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="elevGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#f97316" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis
          dataKey="distance"
          tickFormatter={(v: number) => `${v}km`}
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={{ stroke: '#334155' }}
          tickLine={false}
        />
        <YAxis
          tickFormatter={(v: number) => `${v}m`}
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={false}
          tickLine={false}
          width={45}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#0f172a',
            border: '1px solid #1e293b',
            borderRadius: 6,
            fontSize: 11,
          }}
          labelStyle={{ color: '#94a3b8', fontSize: 10 }}
          itemStyle={{ color: '#f97316' }}
          formatter={(value: number) => [`${value}m`, 'Elevation']}
          labelFormatter={(v: number) => `${v} km`}
        />
        <Area
          type="monotone"
          dataKey="elevation"
          stroke="#f97316"
          strokeWidth={2}
          fill="url(#elevGradient)"
          dot={false}
          activeDot={{ r: 4, fill: '#f97316' }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
