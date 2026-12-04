const examples = [
  ["01", "1273", "Alma", "Mantenimiento preventivo de equipos de taller"],
  ["02", "1274", "Bruno", "Armado de originales para impresión"],
  ["03", "1279", "Clara", "Atención comercial y seguimiento de pedidos"],
  ["04", "1323", "Dante", "Lectura de planos y montaje de tableros"],
  ["05", "1273", "Elena", "Revisión de máquinas y registro de reparaciones"],
  ["06", "1274", "Felipe", "Diseño de identidad visual y piezas digitales"],
  ["07", "1279", "Julia", "Visitas a comercios y toma de pedidos"],
  ["08", "1323", "León", "Prácticas de electromecánica industrial"],
  ["09", "1273", "Mara", "Control de herramientas y recambio de piezas"],
  ["10", "1274", "Nicolás", "Preparación de archivos para imprenta"],
  ["11", "1279", "Olivia", "Ventas de mostrador y organización de recorridos"],
  ["12", "1323", "Simón", "Diagnóstico y reparación de motores"],
] as const;

export const demoApplicationProfiles = examples.map(([number, offerId, name, experience]) => ({
  id: "demo-ministerio-" + number,
  name: name + " · DEMO " + number,
  offerId,
  experience,
}));
