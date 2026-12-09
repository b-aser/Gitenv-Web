import { twoFactorClient, adminClient, organizationClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [twoFactorClient(), adminClient(),organizationClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
