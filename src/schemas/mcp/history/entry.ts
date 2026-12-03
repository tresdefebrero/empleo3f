import { page } from "@/schemas/mcp/shared/query";
import { idInput } from "@/schemas/mcp/shared/record";

export const auditEntry = idInput.extend({ page });
