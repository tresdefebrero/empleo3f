const patterns = [
  {
    name: "Industria",
    pattern:
      /produccion|ensambl|metalurg|impre|guillotin|preprensa|operador de maquina/,
  },
  {
    name: "Logística",
    pattern: /logistica|deposito|chofer|clarkista|reparto|pedidos/,
  },
  {
    name: "Técnica y oficios",
    pattern:
      /tecnic|mecanic|mantenimiento|herrero|electric|refriger|torner|soldad/,
  },
  {
    name: "Administración",
    pattern: /administ|contab|comercio exterior|compras/,
  },
  { name: "Comercio", pattern: /vended|comercial|caja|atencion al cliente/ },
  {
    name: "Salud y educación",
    pattern: /enferm|bioquim|profesor|docen|orientador|laboratorio|terapeu/,
  },
  {
    name: "Gastronomía",
    pattern: /cocin|carnic|bartender|gastronom|mozo|moza/,
  },
] as const;

export type JobSector = (typeof patterns)[number]["name"] | "Otras áreas";
export const sectorNames: JobSector[] = [
  ...patterns.map(({ name }) => name),
  "Otras áreas",
];

export function sectorName(title: string): JobSector {
  const normalized = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return (
    patterns.find(({ pattern }) => pattern.test(normalized))?.name ??
    (/operari/.test(normalized) ? "Industria" : "Otras áreas")
  );
}
