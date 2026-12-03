import { applicationTools } from "./applications";
import { offerTools } from "./offers";
import { operationTools } from "./operations";
import { proposalTools } from "./proposals";

export const adminTools = [
  ...offerTools,
  ...applicationTools,
  ...proposalTools,
  ...operationTools,
];
