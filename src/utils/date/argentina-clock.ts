import { argentinaTimeZone, hourMs, minuteMs } from "@/constants/time";

const localClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: argentinaTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
  timeZoneName: "longOffset",
});

export function argentinaClock(value: number) {
  const parts = Object.fromEntries(
    localClock.formatToParts(value).map(({ type, value }) => [type, value]),
  );
  const offset = /^GMT([+-])(\d\d):(\d\d)$/.exec(parts.timeZoneName);
  if (!offset) throw new RangeError("El huso horario no tiene un desplazamiento GMT válido.");
  const [, sign, hours, minutes] = offset;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    offsetMs: (sign === "-" ? -1 : 1) * (Number(hours) * hourMs + Number(minutes) * minuteMs),
  };
}
