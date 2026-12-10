import { telebirr } from "@birrjs/telebirr";
import { createBirr } from "@birrjs/core";
import { business, free, pro } from "./birrjs-plans";
import { auth } from "./auth";

export const birrjs = createBirr({
  database: process.env.DATABASE_URL!,
  provider: telebirr({
      gatewayUrl: process.env.TELEBIRR_GATEWAY_URL!,
      checkoutUrl: process.env.TELEBIRR_CHECKOUT_URL!,
      fabricAppId: process.env.TELEBIRR_FABRIC_APP_ID!,
      appSecret: process.env.TELEBIRR_APP_SECRET!,
      merchantAppId: process.env.TELEBIRR_MERCHANT_APP_ID!,
      merchantCode: process.env.TELEBIRR_MERCHANT_CODE!,
      privateKeyPem: process.env.TELEBIRR_PRIVATE_KEY!,
      notifyUrl: process.env.TELEBIRR_NOTIFY_URL!,
      redirectUrl: process.env.TELEBIRR_REDIRECT_URL!,
      telebirrPublicKeyPem: process.env.TELEBIRR_PUBLIC_KEY || undefined,
    }),
  plans: [free, pro, business],
  identify: async (request) => {
    // Replace with your auth logic, for example:
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) return null;
    return {
      customerId: session.user.id,
      email: session.user.email,
      name: session.user.name,
    };
    // return null;
  },
});
