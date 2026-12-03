export const tokenLifetimeDays = 90;

export const revision = "2026-07-28";

export const base = "empleo3f://portal/";

export const uriFields = { mimeType: "application/json" };

export const exampleMeta = {
  "io.modelcontextprotocol/protocolVersion": revision,
  "io.modelcontextprotocol/clientCapabilities": {},
  "io.modelcontextprotocol/clientInfo": {
    name: "cliente-ejemplo",
    version: "1.0",
  },
};

export const usage = {
  setup: [
    "En Administración → Perfil, creá un token con un nombre reconocible y elegí el alcance Lectura o Administración. Guardalo al emitirlo.",
    "Configurá el cliente con la URL absoluta del endpoint, el transporte Streamable HTTP y la cabecera Authorization: Bearer seguida del token. En el portal de demostración, usá únicamente datos ficticios.",
    "Enviá server/discover y luego tools/list o resources/list. El listado de herramientas depende del alcance de tu credencial. Para los patrones de URI, consultá resources/templates/list.",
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
