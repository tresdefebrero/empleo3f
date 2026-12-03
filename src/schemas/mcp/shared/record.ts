import { z } from "zod";
import { recordId } from "@/schemas/shared/record-id";

export const idInput = z.object({ id: recordId }).strict();
