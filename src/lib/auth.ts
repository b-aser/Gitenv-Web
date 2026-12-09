import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin, organization, twoFactor } from "better-auth/plugins";

import { db } from "@/db/index";
import * as schema from "@/db/schemas/auth-schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  appName: "Gitenv",
  baseURL: "http://localhost:3000/",
  emailAndPassword: { enabled: true },
  user:{additionalFields:{
    timezone:{
      type:"string",
      required:false,
      defaultValue:"UTC",
      input: true
    }
  }},
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
  },
  plugins: [admin(), twoFactor(),organization()],
});
