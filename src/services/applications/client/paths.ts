export function adminApplicationPath(id: string) {
  return "/api/admin/postulaciones/" + encodeURIComponent(id);
}
