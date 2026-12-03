import {
  Bell,
  BriefcaseBusiness,
  Check,
  Hammer,
  MapPin,
  Pencil,
  Search,
  Send,
  Wrench,
} from "@/assets/icons";

import { aqua, coral, gold, leaf, navy, paper } from "./colors";

export const guideScenes = {
  search: (
    <>
      <path d="m8 19 16-6 16 8 13-5v32l-15 6-15-7-15 5z" fill={paper} />
      <path d="m24 13-1 34m17-26-2 33" stroke={navy} opacity=".5" />
      <path
        d="m12 39 10-9 15 8 11-8"
        stroke={leaf}
        strokeWidth="4"
        fill="none"
      />
      <MapPin x="12" y="13" width="19" height="21" fill={coral} />
      <circle cx="45" cy="33" r="12" fill={aqua} />
      <Search x="30" y="18" width="38" height="38" strokeWidth="2.2" />
    </>
  ),
  apply: (
    <>
      <g transform="rotate(-8 30 34)">
        <rect x="10" y="12" width="38" height="45" rx="3" fill={aqua} />
        <rect x="13" y="9" width="38" height="45" rx="3" fill={paper} />
        <rect x="23" y="6" width="16" height="7" rx="2" fill={gold} />
        <path d="M20 23h24m-24 6h19m-19 8h10" fill="none" />
      </g>
      <path d="m38 37 7-5 20 10-9 10-11 1z" fill={leaf} stroke="none" />
      <Send
        x="36"
        y="29"
        width="29"
        height="29"
        fill={leaf}
        strokeWidth="1.7"
      />
    </>
  ),
  alerts: (
    <>
      <rect x="9" y="21" width="43" height="31" rx="3" fill={aqua} />
      <path d="m10 49 16-14m25 14L35 35m-25-12 20 15 20-15" fill="none" />
      <g transform="rotate(10 47 24)">
        <Bell x="32" y="8" width="31" height="32" fill={gold} />
      </g>
      <path d="m31 11-4-3m31 1 3-3m2 12 4-1" fill="none" />
    </>
  ),
  offer: (
    <>
      <rect x="8" y="12" width="47" height="37" rx="3" fill={gold} />
      <rect x="11" y="9" width="47" height="37" rx="3" fill={paper} />
      <path d="M12 18h45" fill="none" />
      <circle cx="17" cy="14" r="1" fill={navy} stroke="none" />
      <circle cx="21" cy="14" r="1" fill={navy} stroke="none" />
      <path d="M17 26h22m-22 6h14m-14 6h10" fill="none" />
      <BriefcaseBusiness
        x="34"
        y="29"
        width="32"
        height="30"
        fill={leaf}
        strokeWidth="1.7"
      />
    </>
  ),
  skill: (
    <>
      <path d="m11 29 8-10h31l9 10v23H11z" fill={coral} />
      <g transform="rotate(-17 28 26)">
        <Hammer
          x="13"
          y="7"
          width="29"
          height="32"
          fill={gold}
          strokeWidth="1.6"
        />
      </g>
      <g transform="rotate(10 44 26)">
        <Wrench
          x="31"
          y="9"
          width="29"
          height="31"
          fill={aqua}
          strokeWidth="1.6"
        />
      </g>
      <path d="m10 30 11 6h28l11-6v22l-8 4H18l-8-4z" fill={leaf} />
      <path d="M27 37v4h15v-4" fill={paper} />
    </>
  ),
  assistant: (
    <>
      <path
        d="M31 26h28a5 5 0 015 5v14a5 5 0 01-5 5h-1v6l-10-6H31a5 5 0 01-5-5V31a5 5 0 015-5Z"
        fill={gold}
      />
      <path
        d="M13 10h30a6 6 0 016 6v17a6 6 0 01-6 6H26l-12 8v-8h-1a6 6 0 01-6-6V16a6 6 0 016-6Z"
        fill={aqua}
      />
      {[18, 28, 38].map((x) => (
        <circle key={x} cx={x} cy="24" r="2" fill={navy} />
      ))}
      <path d="M40 43h15" fill="none" />
    </>
  ),
  cv: (
    <>
      <g transform="rotate(-8 28 32)">
        <rect x="11" y="8" width="36" height="48" rx="2" fill={leaf} />
      </g>
      <path d="M17 6h30l8 8v40H17z" fill={paper} />
      <path d="M46 6v9h9" fill={aqua} />
      <circle cx="28" cy="21" r="4" fill={coral} />
      <path d="M21 32c0-8 14-8 14 0Z" fill={aqua} />
      <path d="M39 24h9m-9 6h6m-22 9h24m-24 6h19" fill="none" />
      <Pencil
        x="39"
        y="28"
        width="28"
        height="29"
        strokeWidth="1.5"
        fill={gold}
      />
      <circle cx="17" cy="48" r="7" fill={leaf} />
      <Check x="12" y="43" width="10" height="10" strokeWidth="3" />
    </>
  ),
};
