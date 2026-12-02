import React from 'react';

const PETALS = [
  { left: '4%', size: 15, dur: '13s', sway: '3.8s', delay: '0s', opacity: 0.78 },
  { left: '11%', size: 18, dur: '16s', sway: '4.4s', delay: '-4s', opacity: 0.62 },
  { left: '19%', size: 13, dur: '11s', sway: '3.2s', delay: '-7s', opacity: 0.72 },
  { left: '27%', size: 17, dur: '15s', sway: '4.1s', delay: '-2s', opacity: 0.65 },
  { left: '35%', size: 14, dur: '12.5s', sway: '3.6s', delay: '-9s', opacity: 0.6 },
  { left: '44%', size: 19, dur: '17s', sway: '4.8s', delay: '-5s', opacity: 0.58 },
  { left: '53%', size: 14, dur: '14s', sway: '3.9s', delay: '-1s', opacity: 0.72 },
  { left: '62%', size: 16, dur: '15.5s', sway: '4.3s', delay: '-11s', opacity: 0.68 },
  { left: '71%', size: 13, dur: '11.5s', sway: '3.4s', delay: '-3s', opacity: 0.75 },
  { left: '79%', size: 17, dur: '16.5s', sway: '4.5s', delay: '-8s', opacity: 0.62 },
  { left: '87%', size: 15, dur: '13.5s', sway: '3.7s', delay: '-6s', opacity: 0.7 },
  { left: '94%', size: 14, dur: '12s', sway: '3.5s', delay: '-10s', opacity: 0.66 },
];

export default function SakuraPetals() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Anime Golden Yellow Blossom Tree Canopy (Top-Right Backdrop) */}
      <svg
        viewBox="0 0 420 420"
        className="absolute -right-10 -top-8 h-[340px] w-[340px] opacity-65 drop-shadow-[0_12px_28px_rgba(234,179,8,0.28)] dark:opacity-45 sm:h-[430px] sm:w-[430px]"
      >
        {/* Tree trunk & sweeping branches */}
        <path
          d="M395 420 C375 315, 360 250, 320 190 C285 135, 225 105, 130 92"
          fill="none"
          stroke="#713f12"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M335 215 C295 190, 250 185, 195 198"
          fill="none"
          stroke="#854d0e"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M300 160 C275 115, 255 75, 210 38"
          fill="none"
          stroke="#854d0e"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M362 280 C320 265, 285 268, 248 282"
          fill="none"
          stroke="#713f12"
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Golden Yellow Blossom Clusters */}
        {[
          [135, 88, 44, '#fde047'],
          [185, 65, 52, '#facc15'],
          [245, 52, 56, '#fde047'],
          [310, 82, 60, '#eab308'],
          [358, 128, 54, '#facc15'],
          [215, 122, 48, '#fef08a'],
          [278, 136, 52, '#fde047'],
          [190, 194, 42, '#facc15'],
          [245, 196, 46, '#fef08a'],
          [325, 185, 50, '#fde047'],
          [250, 276, 38, '#facc15'],
          [295, 260, 42, '#fef08a'],
          [372, 210, 44, '#fde047'],
          [102, 108, 32, '#fef08a'],
        ].map(([cx, cy, r, fill], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r={r} fill={fill} fillOpacity="0.88" />
            <circle cx={cx - r * 0.28} cy={cy - r * 0.2} r={r * 0.45} fill="#fef9c3" fillOpacity="0.6" />
          </g>
        ))}

        {/* Hanging Kanikonna / Golden Yellow Flower Garlands */}
        {[
          [145, 132, 62],
          [205, 152, 74],
          [268, 174, 80],
          [322, 224, 68],
          [195, 232, 54],
        ].map(([gx, gy, len], i) => (
          <g key={`garland-${i}`}>
            <line
              x1={gx}
              y1={gy - 18}
              x2={gx}
              y2={gy + len}
              stroke="#ca8a04"
              strokeWidth="2"
              strokeOpacity="0.55"
            />
            {[0, 14, 28, 42, 56].map(
              (offset, j) =>
                offset <= len && (
                  <circle
                    key={j}
                    cx={gx + (j % 2 === 0 ? -4 : 4)}
                    cy={gy + offset}
                    r={6 - j * 0.5}
                    fill={j % 2 === 0 ? '#fde047' : '#facc15'}
                  />
                )
            )}
          </g>
        ))}
      </svg>

      {/* Falling Golden Yellow Petals */}
      {PETALS.map((p, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: `${p.dur}, ${p.sway}`,
            animationDelay: `${p.delay}, ${p.delay}`,
            opacity: p.opacity,
          }}
          className="yellow-petal absolute -top-8 text-yellow-400 drop-shadow-[0_2px_6px_rgba(234,179,8,0.45)] dark:text-yellow-300/75"
        >
          <path
            fill="currentColor"
            d="M12 2C9.5 5.2 7 8.4 7 12.2c0 3.2 2.2 5.8 5 6.8 2.8-1 5-3.6 5-6.8C17 8.4 14.5 5.2 12 2zm0 15.2c-.8-1-1.3-2.5-1.3-4.2 0-1.9.6-3.7 1.3-5.2.7 1.5 1.3 3.3 1.3 5.2 0 1.7-.5 3.2-1.3 4.2z"
          />
        </svg>
      ))}
    </div>
  );
}
