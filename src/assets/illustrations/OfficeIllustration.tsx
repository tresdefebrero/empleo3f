import { aqua, coral, gold, leaf, navy, paper } from "./colors";

export function OfficeIllustration() {
  return (
    <>
      <path
        d="M20 126C13 102 24 63 48 54c22-9 28-38 62-37 43 0 39 30 68 30s30-20 60-16c34 5 56 44 56 95Z"
        fill={aqua}
        stroke="none"
      />
      <path d="M35 66h39v38H35z" fill={paper} />
      <path d="M54 66v38M35 84h39" fill="none" />
      <path d="M33 123c0-24 15-44 40-44 21 0 33 21 42 44" fill={leaf} />
      <path d="M62 83l3-14 14-1 2 13-7 8z" fill={coral} />
      <path
        d="M55 55c0-13 9-21 20-19 13 2 18 13 15 26l3 5-7 3c-4 8-9 10-16 6-11-6-15-13-15-21Z"
        fill={coral}
      />
      <path
        d="M55 63c-9-2-12-12-7-18 0-9 8-15 17-14 7-7 21-5 25 3 10 6 6 15 0 17-5-1-10-4-14-8-1 9-7 14-15 13l-1 8Z"
        fill={navy}
      />
      <circle cx="84" cy="58" r="1.4" fill={navy} stroke="none" />
      <path d="m69 97 21 14 22-12 5 7-25 16c-4 2-6 2-10 0l-24-14" fill={leaf} />
      <path d="m109 100 7-6 6 2 3 5-9 7z" fill={coral} />
      <g transform="rotate(-8 132 82)">
        <path d="M111 57h32l9 9v41h-41z" fill={paper} />
        <path d="M143 57v10h9M119 80h24m-24 7h17m-17 7h20" fill="none" />
        <path d="M119 68h12" strokeWidth="4" stroke={gold} />
      </g>
      <path d="M24 127h269" strokeWidth="4" />
      <path d="m147 120 9-42h62l-9 42z" fill={leaf} />
      <path d="M138 121h75l-3 5h-69z" fill={paper} />
      <circle cx="184" cy="100" r="4" fill={paper} />
      <path d="M237 107h26l-3 19h-19z" fill={gold} />
      <path
        d="M250 106V79m0 21c-11 1-17-7-15-16 11 0 16 8 15 16Zm1-9c-1-11 8-20 17-21 1 10-7 21-17 21Z"
        fill={leaf}
      />
      <path
        d="M164 20h38a6 6 0 016 6v18a6 6 0 01-6 6h-16l-11 8v-8h-11a6 6 0 01-6-6V26a6 6 0 016-6Z"
        fill={paper}
      />
      <path d="m171 35 6 6 12-13" fill="none" strokeWidth="3" />
      <path d="M224 14v8m-4-4h8m39 32v6m-3-3h6" strokeWidth="2" />
    </>
  );
}
