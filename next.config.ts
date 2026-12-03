import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Link unfurlers read the initial HTML head, including clients with unfamiliar user agents.
  htmlLimitedBots: /.*/,
  serverExternalPackages: ["pdfkit", "pdf-lib"],
  outputFileTracingIncludes: {
    "/*": ["./src/content/jobs.json"],
    "/api/admin/**": [
      "./node_modules/dejavu-fonts-ttf/ttf/DejaVuSans.ttf",
      "./node_modules/dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf",
    ],
  },
  devIndicators: false,
};
export default createNextIntlPlugin("./src/i18n/request.ts")(config);
