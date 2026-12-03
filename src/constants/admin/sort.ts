export const jobSortColumns = {
  puesto: "",
  ubicacion: "",
  estado: "",
  publicacion: "",
  postulaciones: "",
};

export const proposalSortColumns = {
  propuesta: "title COLLATE NOCASE",
  tipo: "kind",
  fecha: "created_at",
};

export const applicationSortColumns = {
  postulante: "name COLLATE NOCASE",
  oferta: "job_title COLLATE NOCASE",
  contacto: "email COLLATE NOCASE",
  fecha: "created_at",
  revision:
    "CASE WHEN dismissed_at IS NOT NULL THEN 0 WHEN reviewed_at IS NULL THEN 1 ELSE 2 END",
};

export const applicantSortColumns = {
  postulante: "name COLLATE NOCASE",
  contacto: "email COLLATE NOCASE",
  fecha: "created_at",
  estado: "(dismissed_at IS NOT NULL)",
};

export const subscriberSortColumns = {
  correo: "s.email COLLATE NOCASE",
  estado:
    "CASE WHEN s.verified=0 THEN 0 WHEN s.confirmation IS NOT NULL THEN 2 ELSE 1 END",
  activos:
    "CASE WHEN s.verified=0 THEN 'Sin activar' WHEN COALESCE(p.active,'[]')='[]' THEN 'Todos los sectores' ELSE substr(p.active,3) END COLLATE NOCASE",
  pendientes:
    "CASE WHEN s.confirmation IS NULL THEN 'Sin cambios pendientes' WHEN COALESCE(p.pending,'[]')='[]' THEN 'Todos los sectores' ELSE substr(p.pending,3) END COLLATE NOCASE",
};
