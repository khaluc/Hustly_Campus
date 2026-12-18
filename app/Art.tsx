import {
  GraduationCap,
  UsersRound,
  Lightbulb,
  Presentation,
  FolderKanban,
} from "lucide-react";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Logo() {
  return (
    <a className="logo" href="/" aria-label="hustly campus">
      <svg
        width="46"
        height="40"
        viewBox="0 0 50 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      >
        <path d="M2 29 19 5 48 23Q27 39 2 29Z" fill="#72dcc211" />
        <path d="M2 29Q19 19 48 23M19 5l-8 20m8-20 1 18M19 5l10 17M19 5l19 17" />
        <path d="M13 32q14 11 23-3" strokeWidth="1.6" />
      </svg>
      <span>
        hustly <b>campus</b>
      </span>
    </a>
  );
}
const nodes = [
  { x: 106, y: 82, t: "Campus", I: GraduationCap },
  { x: 492, y: 63, t: "Mentor", I: Lightbulb },
  { x: 555, y: 239, t: "Workshop", I: Presentation },
  { x: 401, y: 372, t: "Project", I: FolderKanban },
  { x: 62, y: 300, t: "Team", I: UsersRound },
];
export function Hat() {
  return (
    <svg className="hat" viewBox="0 0 610 435" aria-hidden="true">
      <defs>
        <radialGradient id="aura">
          <stop stopColor="#237283" stopOpacity=".32" />
          <stop offset="1" stopColor="#163453" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="leaf">
          <stop stopColor="#745535" />
          <stop offset=".17" stopColor="#d6a961" />
          <stop offset=".37" stopColor="#ffe2a2" />
          <stop offset=".6" stopColor="#ad8248" />
          <stop offset=".86" stopColor="#654628" />
          <stop offset="1" stopColor="#b9945c" />
        </linearGradient>
        <linearGradient id="straw">
          <stop stopColor="#e2aa5b" />
          <stop offset=".32" stopColor="#ffefbf" />
          <stop offset=".7" stopColor="#eac084" />
          <stop offset="1" stopColor="#ffd995" />
        </linearGradient>
        <radialGradient id="inside">
          <stop stopColor="#0b121b" />
          <stop offset=".67" stopColor="#191c21" />
          <stop offset="1" stopColor="#57432e" />
        </radialGradient>
        <linearGradient id="silk" x2=".9" y2=".4">
          <stop stopColor="#122d3c" />
          <stop offset=".3" stopColor="#48bba7" />
          <stop offset=".62" stopColor="#137477" />
          <stop offset="1" stopColor="#72dcc2" />
        </linearGradient>
        <filter id="light" x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <pattern id="grain" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".55" fill="#fff4be" opacity=".56" />
        </pattern>
      </defs>
      <ellipse cx="305" cy="227" rx="370" ry="238" fill="url(#aura)" />
      {range(145).map((i) => (
        <circle
          key={i}
          cx={(i * 47.22) % 608}
          cy={(i * i * 11.53) % 426}
          r={i % 11 === 0 ? 1.45 : 0.7}
          fill={i % 3 ? "#87becf" : "#eac88a"}
          opacity={0.12 + (i % 10) * 0.052}
        />
      ))}
      <g fill="none" strokeWidth=".9">
        <ellipse
          cx="307"
          cy="213"
          rx="288"
          ry="125"
          transform="rotate(-19 307 213)"
          stroke="#5792a5"
          opacity=".66"
        />
        <ellipse
          cx="302"
          cy="219"
          rx="280"
          ry="127"
          transform="rotate(23 302 219)"
          stroke="#838662"
          strokeDasharray="3 6"
        />
        <ellipse
          cx="310"
          cy="221"
          rx="248"
          ry="166"
          transform="rotate(-32 310 221)"
          stroke="#426578"
          opacity=".53"
        />
        <ellipse
          cx="306"
          cy="216"
          rx="196"
          ry="202"
          stroke="#396075"
          strokeDasharray="2 6"
          opacity=".65"
        />
        <path
          d="M108 82 314 209 492 63M55 300 329 175 555 239M401 372 310 194"
          stroke="#528a90"
          strokeDasharray="3 6"
        />
      </g>
      {[
        [180, 56],
        [344, 29],
        [482, 321],
        [53, 212],
        [155, 359],
        [291, 381],
        [518, 105],
        [567, 174],
        [227, 410],
        [386, 96],
        [89, 157],
        [541, 301],
      ].map(([x, y], i) => (
        <g key={x} fill={i % 3 ? "#82ead7" : "#ffd793"}>
          <circle cx={x} cy={y} r="6" opacity=".64" filter="url(#light)" />
          <circle cx={x} cy={y} r={i % 3 ? 2.5 : 3} />
        </g>
      ))}
      <g transform="translate(299 254) rotate(-12)">
        <path
          d="M-202 0 Q-91 -89 -5 -167 Q-2 -170 2 -167 Q85 -91 202 0Z"
          fill="url(#leaf)"
        />
        {range(170).map((i) => {
          const t = (i - 84.5) / 84.5,
            x = t * 202,
            y = -53 * Math.sqrt(1 - t * t);
          return (
            <path
              key={i}
              d={`M-2 -168 Q${x * 0.46} ${-94 + y * 0.32} ${x} ${y}`}
              fill="none"
              stroke={i % 4 === 0 ? "#634019" : "#ffebaf"}
              strokeWidth={i % 5 === 0 ? 0.88 : 0.55}
              opacity={0.25 + (i % 5) * 0.115}
            />
          );
        })}
        {range(23).map((i) => {
          const t = (i + 1) / 24,
            w = 202 * t,
            y = -168 + 168 * t;
          return (
            <path
              key={i}
              d={`M${-w} ${y}a${w} ${53 * t} 0 0 1 ${2 * w} 0`}
              stroke={i % 2 ? "#fff1bd" : "#6c4625"}
              strokeWidth={i % 4 ? 0.65 : 1.25}
              opacity=".6"
              fill="none"
            />
          );
        })}
        {range(9).map((i) => {
          const t = (i - 4) / 4;
          return (
            <path
              key={i}
              d={`M-2 -168 Q${t * 91} -91 ${t * 202} ${-53 * Math.sqrt(1 - t * t)}`}
              stroke="url(#straw)"
              strokeWidth="1.55"
              fill="none"
            />
          );
        })}
        <path
          d="M-202 0 Q-91 -89 -5 -167 Q-2 -170 2 -167 Q85 -91 202 0"
          fill="url(#grain)"
          stroke="#ffe4a0"
          strokeWidth="1.8"
        />
        <path
          d="M-13 -159 Q-1 -165 9 -159 L0 -168 Q-2 -171 -6 -167Z"
          fill="#fff0bf"
        />
        <ellipse
          rx="203"
          ry="54"
          fill="url(#inside)"
          stroke="#ffdf9a"
          strokeWidth="3.5"
        />
        {range(21).map((i) => (
          <ellipse
            key={i}
            rx={15 + i * 9.2}
            ry={5 + i * 2.3}
            fill="none"
            stroke={i % 3 ? "#b88f58" : "#ecc788"}
            strokeWidth={i % 3 ? 0.48 : 0.88}
            opacity=".63"
          />
        ))}
        {range(64).map((i) => (
          <path
            key={i}
            d={`M0 -4 L${201 * Math.cos((i * Math.PI) / 32)} ${52 * Math.sin((i * Math.PI) / 32)}`}
            stroke="#edc586"
            opacity={i % 4 ? 0.32 : 0.85}
            strokeWidth={i % 4 ? 0.55 : 1.25}
          />
        ))}
        <ellipse
          rx="65"
          ry="16"
          stroke="#d4a361"
          strokeWidth="2"
          fill="#151a1f"
        />
        <ellipse
          rx="204"
          ry="55"
          fill="none"
          stroke="url(#straw)"
          strokeWidth="2.3"
        />
        <path
          d="M-118 6 C-98 115 -19 150 116 7 C19 151 -79 179 -130 11Z"
          fill="url(#silk)"
          stroke="#76e4ca"
          strokeWidth="1"
        />
        <path
          d="M-125 9 C-92 125 0 154 116 7 M-117 7q-5-6-14 4M111 8q4-6 10-1"
          fill="none"
          stroke="#a1f5d7"
          opacity=".85"
        />
      </g>
      {nodes.map(({ x, y, t, I }) => (
        <g transform={`translate(${x} ${y})`} key={t}>
          <circle r="27" fill="#102432" stroke="#355a63" />
          <circle r="22" fill="#122633" stroke="#74d7c0" strokeWidth="1.2" />
          <I x="-11" y="-11" size={22} color="#8fe5ce" strokeWidth={1.65} />
          <text
            y="47"
            textAnchor="middle"
            fontSize="14"
            fontWeight="500"
            fill="#dae6f2"
            stroke="#0b1420"
            strokeWidth="5"
            paintOrder="stroke"
          >
            {t}
          </text>
        </g>
      ))}
    </svg>
  );
}
