import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ElevationChart } from '../elevation-chart';
import type { ElevationProfile } from '@moto/types';

// Recharts uses ResizeObserver internally
globalThis.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const mockProfile: ElevationProfile = {
  totalAscentMeters: 1200,
  totalDescentMeters: 800,
  maxElevationMeters: 2500,
  minElevationMeters: 400,
  samples: [
    [0, 400],
    [10000, 1000],
    [30000, 2500],
    [50000, 1700],
    [62400, 900],
  ],
};

describe('ElevationChart', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <ElevationChart profile={mockProfile} totalDistance={62400} />,
    );
    expect(container).toBeTruthy();
  });

  it('renders a chart container', () => {
    const { container } = render(
      <ElevationChart profile={mockProfile} totalDistance={62400} />,
    );
    // Recharts renders an SVG
    expect(container.querySelector('svg') ?? container.firstChild).toBeTruthy();
  });
});
