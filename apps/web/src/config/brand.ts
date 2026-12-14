import { env } from "@/config/env";

export const brandConfig = {
  configuredName: env.appName,
  shortCode: "SJP",
  contactEmail: "contact@example.invalid",
  isIndependentPrivatePortal: true,
  colors: {
    primaryHex: "#1E3A8A",
    accentHex: "#EA580C",
  },
} as const;
