import React, { useMemo } from 'react';

interface PetalRainProps {
  count?: number;
  tone?: 'ivory' | 'burgundy';
}

export const PetalRain: React.FC<PetalRainProps> = ({ count = 18, tone = 'burgundy' }) => {
  const petals = useMemo(() => {
    return Array.from({ length: count }, (_, idx) => {
      const left = ((idx * 37 + 11) % 96) + 2;
      const delay = -((idx * 1.37) % 12);
      const duration = 9 + ((idx * 1.9) % 7);
      const drift = ((idx % 2 === 0 ? 1 : -1) * (25 + ((idx * 13) % 45)));
      const size = 14 + ((idx * 5) % 12);
      const fill =
        tone === 'ivory'
          ? idx % 3 === 0
            ? '#E8C99B'
            : idx % 2 === 0
              ? '#FFF8F3'
              : '#D48A95'
          : idx % 3 === 0
            ? '#A20D32'
            : idx % 2 === 0
              ? '#B76E79'
              : '#650018';

      return { idx, left, delay, duration, drift, size, fill };
    });
  }, [count, tone]);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-10"
      aria-hidden="true"
    >
      {petals.map((petal) => (
        <div
          key={petal.idx}
          className="animate-petal absolute -top-8"
          style={
            {
              left: `${petal.left}%`,
              '--petal-delay': `${petal.delay}s`,
              '--petal-duration': `${petal.duration}s`,
              '--petal-drift': `${petal.drift}px`,
            } as React.CSSProperties
          }
        >
          <svg
            width={petal.size}
            height={petal.size * 1.25}
            viewBox="0 0 24 30"
            fill="none"
            className="opacity-75"
          >
            <path
              d="M12 1C18.5 5.5 23 12.2 21.8 19.8C20.8 25.8 16.2 29 12 29C7.8 29 3.2 25.8 2.2 19.8C1 12.2 5.5 5.5 12 1Z"
              fill={petal.fill}
            />
          </svg>
        </div>
      ))}
    </div>
  );
};
