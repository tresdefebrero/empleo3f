export const goals = [
  [
    "crear",
    "Armar mi primer CV",
    "Podés empezar con lo que hiciste en la escuela, por tu cuenta o en tu barrio.",
  ],
  [
    "adaptar",
    "Adaptar un CV al puesto",
    "Usá el nombre del puesto del aviso para destacar las tareas que tengan relación.",
  ],
  [
    "revisar",
    "Revisar un CV existente",
    "Podés pedir mejoras en el orden o la redacción de las experiencias que ya incluiste.",
  ],
] as const;

export const background = [
  {
    key: "experience",
    art: "offer",
    title: "Experiencias y tareas",
    example:
      "En el almacén familiar armé pedidos y anoté las entregas en una planilla.",
    hint: "Pensá en una tarea concreta y cómo la hacías. También cuentan changas, proyectos y voluntariados.",
  },
  {
    key: "studies",
    art: "apply",
    title: "Estudios y cursos",
    example:
      "Secundario completo. Estoy cursando electricidad domiciliaria en un centro de formación profesional.",
    hint: "Indicá el nombre de la formación y si está completa, en curso o interrumpida.",
  },
  {
    key: "interests",
    art: "skill",
    title: "Intereses y hobbies",
    example: "Arreglo bicicletas y aprendí a cambiar frenos y ajustar cadenas.",
    hint: "Elegí un interés que muestre una habilidad relacionada con el puesto.",
  },
] as const;

export const providers = [
  ["ChatGPT", "https://chatgpt.com/"],
  ["Claude", "https://claude.ai/"],
  ["Gemini", "https://gemini.google.com/"],
] as const;

export const headings = [
  "Elegí tu objetivo y el puesto",
  "Contá algo de tu trayectoria",
  "Tu instrucción está lista",
];

export type ContextArt = "cv" | "search" | "offer" | "apply" | "skill";

export const contextColors: Record<ContextArt, string> = {
  cv: "border-teal-600 bg-mint",
  search: "border-blue bg-[#e9f3fa]",
  offer: "border-[#bc821e] bg-[#fff5d9]",
  apply: "border-[#806da7] bg-[#f1edf8]",
  skill: "border-[#ba725c] bg-[#fbede8]",
};
