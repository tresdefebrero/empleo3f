import type { credentialForm } from "@/schemas/mcp/credential-form";
import type { mcpAdminIdentity } from "@/schemas/mcp/identity";
import type { z } from "zod";

export type McpScope = z.infer<typeof credentialForm.shape.scope>;

export type McpAdminIdentity = z.infer<typeof mcpAdminIdentity>;
