import { whatsapp } from "@/constants/office";

export const human = {
  href: whatsapp,
  label: "Consultar con la Oficina de Empleo por WhatsApp",
};

export const fillers = new Set(
  "a al algo algun alguna algunas algunos ante aqui avisa busco buscamos buscar buscando buscame busquedas busqueda busca buscas cargo cargos como con conseguir consulta cual cuales cuando donde cuanto cuantos cuanta cuantas cual de del de el ella en entre es esa ese esta estas este estos estoy estan gente haber hacen hay informacion la las lo los me mi mis necesito necesita necesitan necesitaria nombre ofrecen para piden pido por podria puedo puede pueden puesto puestos que queda quedan queria quiero requisitos saber se seria si sobre son su sus te tiene tienen tengo trabaja trabajar trabajo trabajos un una unas unos vacante vacantes ver y yo oferta ofertas empleo empleos postular postularme postulo postulacion postularse abierta abiertas abierto abiertos disponibles disponible vigente vigentes referencia ref numero nro the a an of in is are at and for i do does job jobs hiring opening openings role roles where what which how looking find show please".split(
    /\s+/,
  ),
);

export type Topic = { question: RegExp; evidence: RegExp; label: string };

export const topics: Topic[] = [
  {
    question:
      /\b(?:edad(?:es)?|anos cumplidos|tengo \d{1,3} anos|age|age limit)\b/,
    evidence:
      /\bedad(?:es)?\b|\b(?:mayor(?:es)?|menor(?:es)?|entre|desde|hasta|a partir de) (?:de )?\d{1,2}\b[^.\n]{0,24}\banos\b|\b\d{1,2} anos (?:cumplidos|de edad)\b/,
    label: "edad",
  },
  {
    question: /\b(?:salario|sueldo|remuneracion|pagan|paga|salary|pay)\b/,
    evidence: /\b(?:salario|sueldo|remuneracion|salarial|salary|pay)\b/,
    label: "remuneración",
  },
  {
    question: /\b(?:horarios?|jornada|turnos?|schedule|shift)\b/,
    evidence:
      /\b(?:horarios?|jornada|turnos?|lunes|martes|miercoles|jueves|viernes|sabados?|domingos?|hours|shift|schedule)\b/,
    label: "horario",
  },
];

export const topicWords = new Set(
  "edad edades anos cumplidos age limit minimo minima maximo maxima limites limite requerida requerido aceptan exigen exige requerida admiten aplicar postulacion postularme salario sueldo remuneracion pagan paga salary pay horarios horario jornada turnos turno schedule shift".split(
    " ",
  ),
);

export const unrelatedSubject =
  /\b(?:tu edad|tu nombre|tu familia|tus padres|tu creador|tu sueldo|how old are you|your age|your name|you married)\b|\b(?:edad|anos|familia|hermanos|mascotas) (?:tenes|tienes)\b/;

export const catalogContext =
  /\b(?:empleos?|trabajos?|trabajar|postul\w+|puestos?|ofertas?|vacantes?|requisitos?|jobs?|hiring|opening|role)\b/;
