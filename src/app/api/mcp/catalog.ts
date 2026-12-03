import { revision, base, uriFields, usage } from "@/constants/mcp";

export { revision } from "@/constants/mcp";
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { z } from "zod";
import { getJob, listJobs } from "@/lib/data/db";
import { adminGuides } from "@/lib/admin/admin-guides";
import { adminTools } from "@/lib/mcp/admin/catalog";
import type { McpAdminIdentity } from "@/lib/mcp/mcp-tokens";
import { absolute } from "@/lib/seo/seo";
import messages from "@/messages/es.json";
import pkg from "../../../../package.json";

const absence = () => {
  throw new Error("No se encontró el recurso solicitado.");
};
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
const offerSummary = (job: NonNullable<ReturnType<typeof getJob>>) => ({
  id: job.id,
  title: job.title,
  location: job.location,
  status: job.status,
  url: absolute("/ofertas/" + encodeURIComponent(job.id)),
});
function entry<S extends z.ZodObject>(
  name: string,
  description: string,
  schema: S,
  path: string,
  read: (input: z.output<S>) => unknown,
  keys?: () => string[],
) {
  const uri = base + path;
  const meta = {
    name,
    description,
    uri,
    requiredScope: "read" as const,
    inputSchema: z.toJSONSchema(schema, { io: "input" }),
  };
  const invoke = (args: unknown) => JSON.stringify(read(schema.parse(args)));
  return {
    meta,
    register(server: McpServer) {
      const inputSchema: z.ZodObject = schema;
      server.registerTool(
        name,
        {
          description,
          inputSchema,
          annotations: {
            readOnlyHint: true,
            destructiveHint: false,
            idempotentHint: true,
            openWorldHint: false,
          },
        },
        async (args: unknown) => ({
          content: [{ type: "text" as const, text: invoke(args) }],
        }),
      );
      if (keys) {
        const template = new ResourceTemplate(uri, {
          list: async () => ({
            resources: keys().map((id) => ({
              name: id,
              uri: uri.replace("{id}", encodeURIComponent(id)),
              ...uriFields,
            })),
          }),
        });
        server.registerResource(
          name,
          template,
          { description, ...uriFields },
          async (url, variables) => ({
            contents: [
              {
                uri: url.href,
                text: invoke({ id: variables.id }),
                ...uriFields,
              },
            ],
          }),
        );
      } else {
        server.registerResource(
          name,
          uri,
          { description, ...uriFields },
          async (url) => ({
            contents: [{ uri: url.href, text: invoke({}), ...uriFields }],
          }),
        );
      }
    },
  };
}
const idInput = z.object({ id: z.string().min(1).max(200) }).strict();

const catalog = [
  entry(
    "mcp_guide",
    "Consultar la guía de conexión, ejemplos de llamadas y resolución de errores del servidor MCP.",
    z.object({}).strict(),
    "mcp/guia",
    () => usage,
  ),
  entry(
    "portal_guide",
    "Consultar la guía pública del portal, las preguntas frecuentes y el glosario.",
    z.object({}).strict(),
    "ayuda",
    () => ({
      url: absolute("/ayuda"),
      cv: absolute("/ayuda/cv"),
      guides: messages.help.modules,
      faq: [
        ...Object.values(messages.community.faq).flatMap((item) =>
          typeof item === "object" ? [item] : [],
        ),
        ...messages.help.additional.map(([question, answer]) => ({
          question,
          answer,
        })),
      ],
      glossary: messages.help.glossary,
    }),
  ),
  entry(
    "list_offers",
    "Listar ofertas publicadas por referencia, puesto o localidad. La respuesta indica el total y el siguiente desplazamiento.",
    z
      .object({
        query: z.string().trim().max(180).optional(),
        status: z.enum(["open", "closed", "unverified"]).optional(),
        offset: z.number().int().min(0).default(0),
        limit: z.number().int().min(1).max(100).default(25),
      })
      .strict(),
    "ofertas",
    (args) => {
      const term = normalize(args.query ?? "");
      const rows = listJobs(args.status).filter(
        (job) =>
          !term ||
          normalize([job.id, job.title, job.location].join(" ")).includes(term),
      );
      return {
        total: rows.length,
        nextOffset:
          args.offset + args.limit < rows.length
            ? args.offset + args.limit
            : null,
        offers: rows
          .slice(args.offset, args.offset + args.limit)
          .map(offerSummary),
      };
    },
  ),
  entry(
    "get_offer",
    "Leer la descripción y el estado vigentes de una oferta publicada.",
    idInput,
    "ofertas/{id}",
    ({ id }) => {
      const job = getJob(id);
      return job
        ? { ...offerSummary(job), description: job.description }
        : absence();
    },
    () => listJobs().map((job) => job.id),
  ),
  entry(
    "list_admin_guides",
    "Ver el índice de guías para el equipo de la Oficina de Empleo.",
    z.object({}).strict(),
    "administracion/guias",
    () =>
      adminGuides.map(({ slug, title, summary }) => ({
        id: slug,
        title,
        summary,
      })),
  ),
  entry(
    "get_admin_guide",
    "Leer los pasos de una guía administrativa por su identificador.",
    idInput,
    "administracion/guias/{id}",
    ({ id }) => adminGuides.find((guide) => guide.slug === id) ?? absence(),
    () => adminGuides.map((guide) => guide.slug),
  ),
];
export const mcpDocs = {
  name: "empleo-3f",
  version: pkg.version,
  protocolVersion: revision,
  transport: "Streamable HTTP",
  endpoint: "/api/mcp",
  authentication: "Bearer token desde Administración → Perfil",
  scope: "Lectura o administración según la credencial",
  scopes: {
    read: "Consultar guías y ofertas públicas.",
    admin:
      "Administrar el portal con una cuenta habilitada y una credencial con alcance Administración.",
  },
  changes:
    "Las herramientas y guías corresponden a la versión desplegada. Las ofertas se leen de la base en cada consulta.",
  usage,
  resources: catalog.map(({ meta }) => ({
    uri: meta.uri,
    description: meta.description,
    mimeType: "application/json",
  })),
  tools: [...catalog, ...adminTools].map((entry) => entry.meta),
};
export function createPortalMcp(admin?: McpAdminIdentity) {
  const server = new McpServer({ name: mcpDocs.name, version: pkg.version });
  for (const item of catalog) item.register(server);
  if (admin) for (const tool of adminTools) tool.register(server, admin);
  return server;
}
