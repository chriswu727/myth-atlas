import { Fragment } from "react";
import type { Locale } from "@/lib/types";
import { worlds, present } from "../../data/five-suns.json";
import styles from "./WorldDial.module.css";

export const roman = ["I", "II", "III", "IV", "V"];

function Rim() {
  return (
    <svg
      viewBox="0 0 600 600"
      className={styles.rim}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle cx="300" cy="300" r="280" strokeWidth="2" />
      <circle cx="300" cy="300" r="276" />
      <circle
        cx="300"
        cy="300"
        r="269"
        strokeWidth="9"
        strokeDasharray="1.42 4.214"
      />
      <circle cx="300" cy="300" r="262" />
      <circle cx="300" cy="300" r="259" strokeWidth="3" />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 15} 300 300)`}>
          <path d="M300 24v14" strokeWidth="2" />
          {i % 6 === 3 && (
            <path d="m300 9 4 11-4 10-4-10Z" fill="currentColor" />
          )}
        </g>
      ))}
    </svg>
  );
}

function EndSymbol({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {index === 0 && (
        <g fill="currentColor" stroke="none">
          <path d="M18 15C14 15 6 22 7 27c1 6 7 2 11 2s10 4 11-2c1-5-7-12-11-12Z" />
          <ellipse
            cx="6"
            cy="15"
            rx="3.1"
            ry="4.6"
            transform="rotate(-25 6 15)"
          />
          <ellipse cx="13.5" cy="9" rx="3.2" ry="4.8" />
          <ellipse cx="22.5" cy="9" rx="3.2" ry="4.8" />
          <ellipse
            cx="30"
            cy="15"
            rx="3.1"
            ry="4.6"
            transform="rotate(25 30 15)"
          />
        </g>
      )}
      {index === 1 && (
        <path d="M5 13h10a4 4 0 1 0-4-4M4 18h23a5 5 0 1 0-5-5M7 23h13a4 4 0 1 1-4 4" />
      )}
      {index === 2 && (
        <path
          fill="currentColor"
          stroke="none"
          d="M17 2c4 10-9 13-5 20-3-1-4-4-4-6-7 12 6 17 9 17-5-5 1-7 2-14 1 5 7 9 2 14 13-5 12-14 7-21 0 3-1 5-3 6C27 10 21 6 17 2Z"
        />
      )}
      {index === 3 &&
        [10, 18, 26].map((y) => (
          <path key={y} d={`M3 ${y}q3.75-5 7.5 0t7.5 0t7.5 0t7.5 0`} />
        ))}
    </svg>
  );
}

function SunSeal() {
  return (
    <svg viewBox="-75 -75 150 150" aria-hidden="true" fill="currentColor">
      <circle r="55" stroke="currentColor" fill="#322719" strokeWidth="3" />
      {Array.from({ length: 32 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 11.25})`}>
          <path
            d={i % 2 ? "M-4-50 0-61 4-50Z" : "M-5.5-50 0-74 5.5-50Z"}
            stroke="#342417"
            strokeWidth="1.5"
          />
          <path d="M0-51v-6" stroke="#714627" strokeWidth="1" />
        </g>
      ))}
      <circle r="46" stroke="currentColor" fill="none" />
      <circle
        r="42"
        stroke="currentColor"
        fill="none"
        strokeDasharray="1.5 4"
        strokeWidth="2.8"
      />
      <circle r="38" />
    </svg>
  );
}

type Props = { locale: Locale; step: number; select: (step: number) => void };

export default function WorldDial({ locale, step, select }: Props) {
  const zh = locale === "zh";
  return (
    <div
      className={styles.dial}
      role="group"
      aria-label={zh ? "五个太阳" : "The Five Suns"}
      data-active={step}
    >
      <Rim />
      {worlds.map((world, index) => {
        const age = index * 2;
        const active = step === age || step === age + 1;
        return (
          <Fragment key={world.id}>
            <button
              type="button"
              className={styles.age}
              data-index={index}
              data-dim={!active}
              aria-pressed={step === age}
              onClick={() => select(age)}
            >
              <span className={styles.scene} />
              <span className={styles.name}>
                <small>{roman[index]}</small>
                {world.name[locale]}
              </span>
            </button>
            <button
              type="button"
              className={styles.spoke}
              data-index={index}
              title={world.ending[locale]}
              aria-label={(zh ? "终结：" : "Ending: ") + world.ending[locale]}
              aria-pressed={step === age + 1}
              onClick={() => select(age + 1)}
            >
              <span className={styles.band} />
              <span className={styles.medal}>
                <EndSymbol index={index} />
              </span>
            </button>
          </Fragment>
        );
      })}
      <button
        type="button"
        className={styles.center}
        aria-pressed={step === 8}
        onClick={() => select(8)}
        aria-label={(zh ? "现世：" : "Our world: ") + present.name[locale]}
      >
        <SunSeal />
        <span>V</span>
      </button>
    </div>
  );
}
