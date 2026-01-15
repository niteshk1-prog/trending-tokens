'use client';

import { ChartPoint } from '@/lib/types';

interface PriceChartProps {
  data: ChartPoint[];
  height?: number;
}

export default function PriceChart({ data, height = 60 }: PriceChartProps) {
  if (data.length < 2) {
    return (
      <div
        className="flex items-center justify-center text-gray-500 text-xs"
        style={{ height }}
      >
        No chart data
      </div>
    );
  }

  const prices = data.map((d) => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;

  const isPositive = prices[prices.length - 1] >= prices[0];
  const strokeColor = isPositive ? '#22c55e' : '#ef4444';

  // Create SVG path
  const width = 100;
  const points = data.map((point, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((point.price - minPrice) / priceRange) * (height - 10) - 5;
    return `${x},${y}`;
  });

  const pathD = `M ${points.join(' L ')}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      style={{ height }}
      preserveAspectRatio="none"
    >
      <path
        d={pathD}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
