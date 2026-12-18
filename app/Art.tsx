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

export function CampusPoster() {
  return (
    <div className="campus-poster">
      <picture>
        <img
          width={960}
          height={1200}
          src="/campus-poster.webp?v=2"
          alt="Hustly Campus – hai sinh viên bên giảng đường. Cùng học, cùng xây dựng dự án."
          fetchPriority="high"
        />
      </picture>
    </div>
  );
}
