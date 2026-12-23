import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: true, // D5: customers must verify their email
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    // DEV ONLY: prints the link in the terminal. Replaced by the SMTP email outbox (T4) later.
    sendVerificationEmail: async ({ user, url }) => {
      console.log(`\n[DEV] Verification link for ${user.email}:\n${url}\n`);
    },
  },

  user: {
    additionalFields: {
      // input:false means a user can never set these values through sign-up.
      role: { type: "string", required: false, defaultValue: "CUSTOMER", input: false },
      status: { type: "string", required: false, defaultValue: "ACTIVE", input: false },
      preferredLocale: { type: "string", required: false, defaultValue: "ar" },
    },
  },

  plugins: [nextCookies()], // must stay last
});
