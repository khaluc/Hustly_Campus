import {
  GraduationCap,
  UsersRound,
  Lightbulb,
  Presentation,
  FolderKanban,
} from "lucide-react";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function HatDivider() {
  return (
    <div className="hat-divider" aria-hidden="true">
      <svg
        viewBox="0 0 960 144"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        <defs>
          <linearGradient id="thread" x1="0" x2="1">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset=".38" stopColor="currentColor" />
            <stop offset=".62" stopColor="currentColor" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g stroke="url(#thread)" opacity=".62">
          {range(6).map((i) => (
            <path
              key={i}
              strokeWidth=".85"
              d={`M0 ${69 + i * 5} C190 ${13 + i * 11} 240 ${129 - i * 10} 376 79 M584 66 C730 ${12 + i * 10} 757 ${120 - i * 12} 960 ${52 + i * 5}`}
            />
          ))}
        </g>
        <g transform="translate(480 86) rotate(-10)" strokeLinejoin="round">
          <path
            d="M-88 0 Q-40 -37 -3 -69 Q-1 -71 1 -69 Q39 -35 88 0"
            strokeWidth="1.7"
            fill="currentColor"
            fillOpacity=".12"
          />
          {range(17).map((i) => {
            const x = (i - 8) / 9;
            return (
              <path
                key={i}
                d={`M-1 -69 Q${x * 38} -39 ${x * 88} ${-20 * Math.sqrt(1 - x * x)}`}
                opacity={i % 2 ? 0.9 : 0.45}
                strokeWidth={i % 2 ? 1.15 : 0.7}
              />
            );
          })}
          {range(9).map((i) => {
            const f = (i + 1) / 10;
            return (
              <path
                key={i}
                d={`M${-88 * f} ${-69 + 69 * f} a${88 * f} ${20 * f} 0 0 1 ${176 * f} 0`}
                strokeWidth=".8"
                opacity=".72"
              />
            );
          })}
          <ellipse
            rx="88"
            ry="20"
            strokeWidth="2"
            fill="currentColor"
            fillOpacity=".15"
          />
          {range(6).map((i) => (
            <ellipse
              key={i}
              rx={21 + 11 * i}
              ry={5 + 2.4 * i}
              strokeWidth=".8"
            />
          ))}
          {range(24).map((i) => {
            const a = (i * Math.PI) / 12;
            return (
              <path
                key={i}
                d={`M${21 * Math.cos(a)} ${5 * Math.sin(a)} L${88 * Math.cos(a)} ${20 * Math.sin(a)}`}
                strokeWidth=".8"
                opacity=".72"
              />
            );
          })}
          <path
            d="M-50 3 C-39 53 -10 58 50 3 C-10 68 -42 56 -55 5Z"
            fill="currentColor"
            fillOpacity=".6"
            strokeWidth="1.2"
          />
        </g>
      </svg>
    </div>
  );
}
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
        <path d="M2 29 19 5 48 23Q27 39 2 29Z" fill="#f9c449" />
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
          <stop stopColor="#d59221" stopOpacity=".32" />
          <stop offset="1" stopColor="#e3a03e" stopOpacity="0" />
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
          <stop stopColor="#4c260d" />
          <stop offset=".67" stopColor="#70401c" />
          <stop offset="1" stopColor="#aa6931" />
        </radialGradient>
        <linearGradient id="silk" x2=".9" y2=".4">
          <stop stopColor="#123b35" />
          <stop offset=".3" stopColor="#209780" />
          <stop offset=".62" stopColor="#00574d" />
          <stop offset="1" stopColor="#38b39c" />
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
          fill={i % 3 ? "#9c641e" : "#bf7b19"}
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
          stroke="#8b6a29"
          opacity=".66"
        />
        <ellipse
          cx="302"
          cy="219"
          rx="280"
          ry="127"
          transform="rotate(23 302 219)"
          stroke="#9e732b"
          strokeDasharray="3 6"
        />
        <ellipse
          cx="310"
          cy="221"
          rx="248"
          ry="166"
          transform="rotate(-32 310 221)"
          stroke="#ae791f"
          opacity=".53"
        />
        <ellipse
          cx="306"
          cy="216"
          rx="196"
          ry="202"
          stroke="#996b26"
          strokeDasharray="2 6"
          opacity=".65"
        />
        <path
          d="M108 82 314 209 492 63M55 300 329 175 555 239M401 372 310 194"
          stroke="#9f752c"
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
        <g key={x} fill={i % 3 ? "#08786b" : "#c76c10"}>
          <circle cx={x} cy={y} r="6" opacity=".64" filter="url(#light)" />
          <circle cx={x} cy={y} r={i % 3 ? 2.5 : 3} />
        </g>
      ))}
      <g
        transform="translate(299 254) rotate(-12)"
        style={{ filter: "drop-shadow(0 10px 10px #8b59192e)" }}
      >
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
          stroke="#995515"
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
          stroke="#8e4e16"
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
          fill="#613619"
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
          stroke="#005b4a"
          strokeWidth="1"
        />
        <path
          d="M-125 9 C-92 125 0 154 116 7 M-117 7q-5-6-14 4M111 8q4-6 10-1"
          fill="none"
          stroke="#8ae2bc"
          opacity=".85"
        />
      </g>
      {nodes.map(({ x, y, t, I }) => (
        <g transform={`translate(${x} ${y})`} key={t}>
          <rect
            x="-19"
            y="-19"
            width="45"
            height="45"
            fill="#8a642e"
            opacity=".18"
          />
          <rect
            x="-23"
            y="-23"
            width="46"
            height="46"
            fill="#fffbed"
            stroke="#b28a3c"
            strokeWidth="1.4"
          />
          <I x="-11" y="-11" size={22} color="#006354" strokeWidth={1.65} />
          <text
            y="45"
            textAnchor="middle"
            fontSize="14"
            fontWeight="500"
            fill="#22372e"
            stroke="#ffefb8"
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
