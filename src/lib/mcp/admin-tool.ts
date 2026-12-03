import type { McpAdminIdentity } from "@/types/mcp/contracts";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { isActiveMcpAdmin } from "@/services/mcp/credentials";
import {
  McpOperationError,
  toolFailure,
  toolJson,
  toolPdf,
} from "./admin-results";

export function adminTool<S extends z.ZodObject, Result>(
  name: string,
  description: string,
  schema: S,
  run: (
    input: z.output<S>,
    admin: McpAdminIdentity,
  ) => Result | Promise<Result>,
  options: {
    write?: boolean;
    destructive?: boolean;
    idempotent?: boolean;
    openWorld?: boolean;
    encode?: (result: Result) => ReturnType<typeof toolPdf>;
  } = {},
) {
  const annotations = {
    readOnlyHint: !options.write,
    destructiveHint: !!options.destructive,
    idempotentHint: !options.write || !!options.idempotent,
    openWorldHint: !!options.openWorld,
  };
  const meta = {
    name,
    description,
    requiredScope: "admin" as const,
    inputSchema: z.toJSONSchema(schema, { io: "input" }),
    annotations,
  };

  return {
    meta,
    register(server: McpServer, admin: McpAdminIdentity) {
      const inputSchema: z.ZodObject = schema;
      server.registerTool(
        name,
        { description, inputSchema, annotations },
        async (args: unknown) => {
          try {
            if (!isActiveMcpAdmin(admin))
              throw new McpOperationError(
                "La credencial administrativa ya no está activa.",
              );
            const result = await run(schema.parse(args), admin);
            return options.encode ? options.encode(result) : toolJson(result);
          } catch (error) {
            return toolFailure(error);
          }
        },
      );
    },
  };
}
