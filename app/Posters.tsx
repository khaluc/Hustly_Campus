import { useId } from "react";
const arr = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Poster({ art }: { art: number }) {
  const id = useId().replace(/\W/g, "");
  const url = (suffix: string) => "url(#" + id + suffix + ")";
  const colors = [
    ["#347df0", "#06193f"],
    ["#b385ef", "#311a66"],
    ["#ffa857", "#c44a28"],
  ][art];
  return (
    <svg
      className="poster"
      viewBox="0 0 480 216"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id + "bg"} cx=".55" cy=".4" r=".78">
          <stop stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </radialGradient>
        <linearGradient id={id + "chip"} x2=".8" y2=".6">
          <stop stopColor="#91eaff" />
          <stop offset=".28" stopColor="#448cff" />
          <stop offset=".68" stopColor="#12398a" />
          <stop offset="1" stopColor="#0b1c54" />
        </linearGradient>
        <linearGradient id={id + "ring"} x2=".5" y2="1">
          <stop stopColor="#ffd8fa" />
          <stop offset=".24" stopColor="#dc99fb" />
          <stop offset=".52" stopColor="#964df5" />
          <stop offset=".74" stopColor="#5321c1" />
          <stop offset="1" stopColor="#290f79" />
        </linearGradient>
        <pattern
          id={id + "dots"}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r=".65" fill="#fff" opacity=".3" />
        </pattern>
      </defs>
      <rect width="480" height="216" fill={url("bg")} />
      {art === 0 ? (
        <g transform="translate(232 99) scale(1 .64) rotate(-33)">
          {arr(4).map((i) => (
            <g key={i} transform={`rotate(${i * 90})`}>
              {arr(19).map((j) => (
                <g key={j}>
                  <path
                    d={`M${10 * j - 90} 94v${12 + (j % 4) * 13}l${j * 6 - 54} ${Math.abs(j * 6 - 54)}v180`}
                    stroke={j % 4 ? "#6bb5ff" : "#a3f5ff"}
                    opacity={j % 3 ? 0.47 : 0.94}
                    strokeWidth={j % 4 ? 1 : 2}
                    fill="none"
                  />
                  <circle
                    cx={16 * j - 144}
                    cy={156 + Math.abs(j * 6 - 54) + (j % 5) * 23}
                    r={j % 2 ? 2.8 : 1.7}
                    fill="#9de7ff"
                  />
                </g>
              ))}
            </g>
          ))}
          {arr(8).map((i) => (
            <rect
              key={i}
              x={-89 + i * 2.4}
              y={-55 - i * 3.6}
              width="178"
              height="178"
              rx="18"
              fill={i === 7 ? url("chip") : "#122d84"}
              stroke={i % 2 ? "#71ddff" : "#3963fb"}
              strokeWidth="2"
            />
          ))}
          <rect
            x="-59"
            y="-67"
            width="153"
            height="153"
            rx="11"
            stroke="#91e7ff"
            strokeWidth="2"
            fill="#164ccb"
            fillOpacity=".52"
          />
          <text
            x="16"
            y="43"
            textAnchor="middle"
            fontSize="98"
            fontWeight="700"
            fill="#ecfbff"
            letterSpacing="-5"
          >
            AI
          </text>
        </g>
      ) : art === 1 ? (
        <g transform="translate(248 110) rotate(-23)">
          {arr(9).map((i) => (
            <ellipse
              key={i}
              rx={163 + i * 13}
              ry={88 + i * 11}
              stroke="#e6c8ff"
              strokeWidth=".7"
              fill="none"
              opacity=".35"
            />
          ))}
          {arr(88).map((i) => {
            const a = (i * Math.PI) / 44;
            return (
              <rect
                key={i}
                x="-49"
                y="-64"
                width="98"
                height="128"
                rx="28"
                transform={`translate(${95 * Math.cos(a)} ${55 * Math.sin(a)}) rotate(${i * 6.14})`}
                fill={url("ring")}
                stroke="#edb8ff"
                strokeWidth=".9"
              />
            );
          })}
        </g>
      ) : (
        <g>
          <circle cx="291" cy="91" r="67" fill="#ffe4a2" />
          {arr(15).map((i) => (
            <path
              key={i}
              d={`M0 ${93 + i * 8}H480`}
              stroke="#e9763c"
              strokeWidth={i * 0.34}
            />
          ))}
          <path
            d="M0 163 81 97l22 13 39-29 77 52 57 20 90-77 114 74v66H0"
            fill="#d75b2a"
          />
          <path
            d="M0 182 109 131 199 165 316 68 395 134 480 95V216H0"
            fill="#8c3227"
          />
          <path
            d="M0 128 121 188 164 173 216 188 316 68 279 149 324 137 407 171 480 145V216H0"
            fill="#351f2c"
          />
          <path
            d="m316 71v-37m0 1q15 6 32-1l-7 9 7 6q-18 6-32 1"
            stroke="#321d29"
            strokeWidth="2.6"
            fill="#321d29"
          />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${138 + i * 26} ${54 - (i % 2) * 18}q7 -2 12 6 5-9 14-8`}
              stroke="#572a22"
              strokeWidth="2.3"
              fill="none"
            />
          ))}
        </g>
      )}
      <rect width="480" height="216" fill={url("dots")} opacity=".48" />
    </svg>
  );
}
