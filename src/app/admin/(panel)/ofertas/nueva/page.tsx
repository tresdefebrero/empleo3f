import { title } from "@/app/admin/styles";
import { requireAdmin } from "@/lib/admin-session";
import { Editor } from "../editor";
export default async function NewJob() {
  await requireAdmin();
  return (
    <>
      <h1 className={title}>Crear oferta</h1>
      <Editor />
    </>
  );
}
