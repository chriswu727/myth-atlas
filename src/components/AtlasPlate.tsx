import { memo } from "react";
import type { Locale } from "@/lib/types";

const compass = (
  <g
    transform="translate(62 66) scale(.88)"
    stroke="#705630"
    fill="none"
    strokeWidth=".8"
  >
    <circle r="33" />
    <circle r="29" />
    <circle r="31" strokeDasharray="1 2.043" strokeWidth="2" />
    {Array.from({ length: 16 }, (_, i) => {
      const length = i % 2 ? 25 : i % 4 ? 37 : 46;
      return (
        <g key={i} transform={`rotate(${22.5 * i})`}>
          <path d={`M0 -${length}L-4 0H4Z`} fill="#f5e5bc" />
          <path
            d={`M0 -${length}L4 0H0Z`}
            fill={i % 4 ? "#705630" : "#923d28"}
          />
        </g>
      );
    })}
    <circle r="5" fill="#eee0b9" />
    <circle r="2" fill="#81301e" />
    <text
      stroke="none"
      textAnchor="middle"
      y="-49"
      fontSize="13"
      fill="#493821"
    >
      N
    </text>
  </g>
);

const ship = (
  <g
    transform="translate(82 226) rotate(-5) scale(.9)"
    fill="none"
    stroke="#50462f"
    strokeWidth="1.1"
    strokeLinejoin="round"
  >
    <path d="M-15 5 L1 -24 L32 -47 L74 5 M4 -30 V9 M32 -52 V7 M59 -30 V7 M-15 1 L20 14 M16 -22 L44 -22 M-6 -13 L16 -13 M21 -37 H42 M51 -14 H68" />
    <g fill="#e9dbb9">
      <path d="M16 -21 Q11 -8 16 1 Q31 -3 44 1 Q38 -11 45 -21Z M21 -36 Q20 -28 19 -24 H42 Q39 -30 42 -36 Z M-6 -12 Q-10 -5 -8 2 Q2 1 15 5 Q11 -4 15 -12 Z M50 -14 L49 4 H69Z" />
      <path d="M-7 5 L16 8 H47 L54 4 H68 L60 16 L11 16Z" fill="#8d6842" />
    </g>
    <path
      d="M0 8 L24 11 H55 L65 7 M6 11 L22 14 H60 M-5 18 H70 M-12 20 H29 M40 21 H62 M10 23 H46 M8 -11 Q5 -4 9 2 M11 -11 Q8 -4 12 3 M40 -19 Q35 -10 40 -1 M37 -19 Q32 -10 37 -1 M34 -19 Q29 -10 34 -2 M31 -19 Q26 -10 31 -2 M28 -19 Q23 -10 28 -2 M21 -16 L23 -6 M24 -19 L26 -6 M51 -9 L64 2 M51 -5 L59 2 M32 -36 L32 -25 M35 -36 L35 -25 M38 -36 L38 -25"
      strokeWidth=".65"
    />
    <path
      d="M32 -50 Q26 -54 14 -49 Q23 -50 32 -46Z M4 -28 L-8 -25 H4Z M59 -27 L48 -24 L59 -23Z"
      fill="#9d3929"
    />
  </g>
);

const peaks = (
  <path
    id="ridge"
    d="M0 6L5 0L8 4L14 -5L20 3L23 0L28 6 M3 5L5 1M8 4L7 6M10 5L14 -4L13 4M15 -2L17 4 M21 6L23 1"
    stroke="#635332"
    strokeWidth=".75"
    fill="#dfcc96"
    strokeLinejoin="round"
  />
);

const relief = [
  [158, 88, 45],
  [175, 106, 49],
  [190, 136, 53],
  [209, 164, 48],
  [221, 185, 42],
  [271, 284, 80],
  [279, 308, 76],
  [285, 337, 80],
  [290, 363, 75],
  [285, 396, 85],
  [471, 153, -7],
  [617, 125, 23],
  [664, 135, -21],
  [699, 183, 11],
  [726, 188, -5],
  [759, 140, -28],
  [732, 103, 14],
  [584, 229, 45],
  [543, 267, 74],
  [843, 353, 88],
];

const ornament = (
  <>
    {compass}
    {ship}
    <g clipPath="url(#continent)" opacity=".78">
      {relief.map(([x, y, angle]) => (
        <use
          key={`${x}-${y}`}
          href="#ridge"
          transform={`translate(${x} ${y}) rotate(${angle})`}
        />
      ))}
    </g>
  </>
);

const seas = [
  [142, 292, "Pacific Ocean", "太平洋", -9],
  [438, 339, "Atlantic Ocean", "大西洋", -57],
  [674, 361, "Indian Ocean", "印度洋", 6],
  [904, 243, "Pacific", "太平洋", 0],
] as const;

export default memo(function AtlasPlate({
  land,
  grid,
  locale,
}: {
  land: string;
  grid: string;
  locale: Locale;
}) {
  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <path id="land-outline" d={land} />
        <clipPath id="continent">
          <use href="#land-outline" />
        </clipPath>
        {peaks}
        <pattern
          id="water-lines"
          width="41"
          height="13"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 1H12m2 0h25M6 4H37M0 7H20m3 0h18M3 10H26m1 0h14"
            stroke="#4b746b"
            strokeOpacity=".24"
            strokeWidth=".55"
          />
        </pattern>
        <pattern
          id="drypoint"
          width="4"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M1 0V1M3 3V4"
            stroke="#805b28"
            strokeWidth=".7"
            strokeOpacity=".44"
          />
        </pattern>
        <linearGradient id="sand" x2=".4" y2="1">
          <stop stopColor="#cfbd87" />
          <stop offset=".22" stopColor="#e9d8ab" />
          <stop offset=".5" stopColor="#eed9a5" />
          <stop offset="1" stopColor="#c8b986" />
        </linearGradient>
      </defs>
      <path d="M-30 -10H990V500H-30Z" fill="url(#water-lines)" />
      <g fill="none" strokeLinejoin="round">
        {[18, 12, 7, 3].map((width) => (
          <g key={width}>
            <use
              href="#land-outline"
              stroke="#41645c"
              opacity=".49"
              strokeWidth={width}
            />
            <use
              href="#land-outline"
              stroke="#cbd0b8"
              strokeWidth={width - 1}
            />
          </g>
        ))}
      </g>
      <use
        href="#land-outline"
        fill="url(#sand)"
        stroke="#665538"
        strokeWidth="1.1"
      />
      <use
        href="#land-outline"
        fill="url(#drypoint)"
        clipPath="url(#continent)"
        stroke="#a2582b"
        strokeOpacity=".29"
        strokeWidth="5"
      />
      <path
        d={grid}
        stroke="#66522f"
        strokeWidth=".55"
        opacity=".38"
        fill="none"
      />
      <g
        fill="#345751"
        fontSize="15"
        fontStyle="italic"
        textAnchor="middle"
        letterSpacing="2"
      >
        {seas.map(([x, y, en, zh, angle]) => (
          <text key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
            {locale === "zh" ? zh : en}
          </text>
        ))}
      </g>
      {ornament}
    </g>
  );
});
