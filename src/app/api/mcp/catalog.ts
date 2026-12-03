import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { z } from "zod";
import { getJob, listJobs } from "@/lib/db";
import { adminGuides } from "@/lib/admin-guides";
import { absolute } from "@/lib/seo";
import messages from "@/messages/es.json";
import pkg from "../../../../package.json";

export const revision = "2026-07-28";
const base = "empleo3f://portal/";
const uriFields = { mimeType: "application/json" };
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
const exampleMeta = {
  "io.modelcontextprotocol/protocolVersion": revision,
  "io.modelcontextprotocol/clientCapabilities": {},
  "io.modelcontextprotocol/clientInfo": {
    name: "cliente-ejemplo",
    version: "1.0",
  },
};
const usage = {
  setup: [
    "En Administración → Perfil, creá un token con un nombre reconocible. Guardalo al emitirlo.",
    "Configurá el cliente con la URL absoluta del endpoint, el transporte Streamable HTTP y la cabecera Authorization: Bearer seguida del token. En el portal de demostración, usá únicamente datos ficticios.",
    "Enviá server/discover y luego tools/list o resources/list. Para los patrones de URI, consultá resources/templates/list.",
  ],
  requestHeaders: {
    Authorization: "Bearer <TOKEN>",
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": revision,
    "MCP-Method": "server/discover",
  },
  discover: {
    jsonrpc: "2.0",
    id: 1,
    method: "server/discover",
    params: {
      _meta: exampleMeta,
    },
  },
  call: {
    headers: { "MCP-Method": "tools/call", "MCP-Name": "list_offers" },
    body: {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        _meta: exampleMeta,
        name: "list_offers",
        arguments: { status: "open", limit: 10 },
      },
    },
  },
  legacy: {
    revision: "2025-11-25",
    firstRequest: {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-11-25",
        capabilities: {},
        clientInfo: { name: "cliente-ejemplo", version: "1.0" },
      },
    },
    next: "Enviá notifications/initialized y luego tools/list. Usá la versión negociada en MCP-Protocol-Version para las solicitudes posteriores.",
  },
  resources:
    "resources/list enumera recursos disponibles y resources/templates/list describe los patrones. Leé un recurso con resources/read y params.uri. Los nombres, URI y esquemas se publican en tools.",
  errors: {
    "401": "Token ausente, revocado, vencido o inválido.",
    "403": "El Origin del navegador no coincide con el origen del portal.",
    "400":
      "Mensaje, versión o cabeceras MCP incompatibles. Revisá el error JSON-RPC.",
    "406": "Enviá los tipos de respuesta aceptados por el transporte.",
    toolError:
      "Una herramienta puede devolver isError, por ejemplo si la oferta dejó de estar publicada. Revisá también el campo error de JSON-RPC.",
  },
  refresh:
    "Consultá GET /api/mcp/docs con If-None-Match y el ETag recibido. Un 304 permite reutilizar el contrato; tras actualizar el portal, repetí server/discover, tools/list y resources/templates/list. Volvé a leer las ofertas cuando necesites datos actuales.",
  specification: "https://modelcontextprotocol.io/specification/versioning",
};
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
  scope: "Sólo lectura",
  changes:
    "Las herramientas y guías corresponden a la versión desplegada. Las ofertas se leen de la base en cada consulta.",
  usage,
  resources: catalog.map(({ meta }) => ({
    uri: meta.uri,
    description: meta.description,
    mimeType: "application/json",
  })),
  tools: catalog.map((entry) => entry.meta),
};
export function createPortalMcp() {
  const server = new McpServer({ name: mcpDocs.name, version: pkg.version });
  for (const item of catalog) item.register(server);
  return server;
}
