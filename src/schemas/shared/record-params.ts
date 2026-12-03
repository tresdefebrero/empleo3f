import { z } from "zod";
import { recordId } from "./record-id";

export const idParams = z.object({ id: recordId });
