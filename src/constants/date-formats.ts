export const argentinaTimeZone = "America/Argentina/Buenos_Aires";

export const shortArgentinaDateTime = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: argentinaTimeZone,
});

export const mediumArgentinaDateTime = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: argentinaTimeZone,
});

export const argentinaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: argentinaTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const fullDate = new Intl.DateTimeFormat("es-AR", { dateStyle: "full" });
const monthFormat = new Intl.DateTimeFormat("es-AR", { month: "long" });

export const months = Array.from({ length: 12 }, (_, index) =>
  monthFormat.format(new Date(2000, index, 1)),
);
