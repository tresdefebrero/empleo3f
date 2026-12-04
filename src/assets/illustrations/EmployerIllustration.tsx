import { aqua, coral, gold, leaf, navy, paper } from "./colors";

export function EmployerIllustration() {
  return (
    <svg viewBox="0 0 360 200" fill="none" stroke={navy} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" className="mx-auto w-full max-w-80">
      <path d="M17 174V83l48-31v31l48-31v31l48-31v36h30l5-57h22l7 57h38v86Z" fill={aqua} stroke="none" />
      <path d="M33 106h24v24H33zm39 0h24v24H72zm39 0h24v24h-24z" fill={paper} stroke="none" />
      <path d="M21 176h320" />
      <path d="M74 174v-23c0-22 12-36 35-36s37 18 37 40v19Z" fill={gold} />
      <path d="M99 119v-17h17v17l-8 6Z" fill={coral} />
      <path d="M88 82c0-16 35-18 37 0v10l4 5-6 2c-1 10-7 14-14 13-11-2-18-10-19-18Z" fill={coral} />
      <path d="M85 84c0-18 7-27 22-27s21 12 21 21l8 3v4H85Z" fill={gold} />
      <path d="M101 62v12m9-14v13" />
      <path d="m91 142 19 14 31-10 5 9-34 15c-4 1-7 1-11-1l-20-13" fill={gold} />
      <path d="m141 146 8-5 8 3 1 6-12 5Z" fill={coral} />
      <path d="M238 174v-29c0-22 13-37 33-37 22 0 38 14 44 41l5 25Z" fill={leaf} />
      <path d="M265 112v-17h17v15l-9 9Z" fill={coral} />
      <path d="M257 69c12-10 34-3 34 13-1 15-6 24-18 24-9 0-14-6-15-12l-5-3 4-6Z" fill={coral} />
      <path d="M254 78c-4-6-1-14 5-18 2-9 14-11 21-7 12-4 22 7 21 17 8 5 12 14 6 22l-11 7-12-10 1-8c-8-2-12-7-13-12-4 6-10 9-18 9Z" fill={navy} />
      <path d="m286 134-20 24-37-13-4 10 41 19c4 1 8-1 11-4l20-23" fill={leaf} />
      <path d="m229 145-10-6-7 3 3 7 10 6Z" fill={coral} />
      <path d="M140 165h101v10H140z" fill={paper} />
      <g className="motion-safe:animate-portal-enter">
        <path d="m157 159 8-44h54l-8 44Z" fill={paper} />
        <path d="m174 130 3 3 6-7m4 4h19m-35 13 3 3 6-7m4 4h15" />
        <path d="M150 160h64l-2 4h-62Z" fill={navy} />
      </g>
    </svg>
  );
}
