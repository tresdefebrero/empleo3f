export type NoticeTone = "success" | "info" | "error";

export const eventName = "admin:notice";

export const actionNotices = {
  createdDraft: ["success", "Se creó una oferta como borrador."],
  createdPublished: ["success", "Se creó y publicó una oferta."],
  updated: ["success", "Se guardaron los cambios de la oferta."],
  published: ["success", "Se publicó la oferta."],
  unpublished: [
    "success",
    "Se retiró la publicación. La oferta quedó como borrador.",
  ],
  archived: ["success", "La oferta se movió al archivo."],
  restored: ["success", "La oferta se restauró como borrador."],
  deleted: ["success", "Se eliminó la oferta."],
  unchangedOffer: ["info", "La oferta ya tenía los valores indicados."],
  approved: ["success", "Se aprobó la propuesta."],
  rejected: ["success", "Se rechazó la propuesta."],
  unchangedProposal: ["info", "La propuesta ya tenía esa decisión y nota."],
  conflictProposal: [
    "error",
    "La propuesta ya no admite esta decisión. Revisá su estado actual.",
  ],
  failedProposal: [
    "error",
    "No se pudo confirmar la decisión. Revisá la propuesta antes de volver a intentarlo.",
  ],
  failedReview: [
    "error",
    "No se pudo confirmar el cambio de la postulación. Actualizá el listado.",
  ],
  invalidProposal: ["error", "Revisá la decisión y el largo de la nota."],
  reviewed: ["success", "Se marcó una postulación como revisada."],
  unchangedReview: [
    "info",
    "No se modificó ninguna postulación. Actualizá el listado para ver su estado.",
  ],
} as const satisfies Record<string, readonly [NoticeTone, string]>;

export const batchLabels: Record<string, string> = {
  publish: "publicada",
  unpublish: "retirada de publicación",
  archive: "archivada",
  restore: "restaurada como borrador",
  open: "abierta a postulaciones",
  close: "cerrada a postulaciones",
  unverified: "marcada como sin verificar",
  approve: "aprobada",
  reject: "rechazada",
};
