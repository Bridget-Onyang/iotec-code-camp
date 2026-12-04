import type { AuthConfig } from "convex/server";
import { env } from "./_generated/server";

const issuer = env.CLERK_JWT_ISSUER_DOMAIN;

export default {
  providers: issuer
    ? [{ domain: issuer, applicationID: "convex" }]
    : [],
} satisfies AuthConfig;
