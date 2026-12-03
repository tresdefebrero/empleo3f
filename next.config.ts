import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  outputFileTracingIncludes: { "/*": ["./src/content/jobs.json"] },
  devIndicators: false,
};
export default createNextIntlPlugin("./src/i18n/request.ts")(config);
