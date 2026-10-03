import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcryptjs from "bcryptjs";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : [
          GoogleProvider({
            clientId: "dummy-google-client-id",
            clientSecret: "dummy-google-client-secret",
          }),
        ]),
    CredentialsProvider({
      name: "SaaS Credentials Login",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@crm.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email.toLowerCase().trim();
        const user = await prisma.user.findUnique({
          where: { email },
          include: { shop: true },
        });

        if (!user || !user.password) {
          return null;
        }

        // Verify password using bcryptjs compare or direct match fallback
        let isPasswordValid = false;
        try {
          isPasswordValid = await bcryptjs.compare(credentials.password, user.password);
        } catch {
          isPasswordValid = false;
        }

        if (!isPasswordValid && user.password === credentials.password) {
          isPasswordValid = true;
        }

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name || "CRM User",
          email: user.email,
          role: user.role || "SHOP_OWNER",
          planType: user.planType || "NONE",
          planExpiry: user.planExpiry ? user.planExpiry.toISOString() : null,
          isActive: user.isActive ?? true,
          shopId: user.shopId || user.shop?.id || null,
          shopName: user.shop?.name || null,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const email = user.email.toLowerCase().trim();
        let dbUser = await prisma.user.findUnique({
          where: { email },
          include: { shop: true },
        });

        if (!dbUser) {
          dbUser = await prisma.user.create({
            data: {
              name: user.name || "Google User",
              email,
              image: user.image || null,
              role: "SHOP_OWNER",
              planType: "NONE",
              isActive: true,
              shopId: null,
            },
            include: { shop: true },
          });
        }

        user.id = dbUser.id;
        user.role = dbUser.role;
        user.planType = dbUser.planType;
        user.planExpiry = dbUser.planExpiry ? dbUser.planExpiry.toISOString() : null;
        user.isActive = dbUser.isActive;
        user.shopId = dbUser.shopId || dbUser.shop?.id || null;
        user.shopName = dbUser.shop?.name || null;
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.planType = user.planType;
        token.planExpiry = user.planExpiry ? new Date(user.planExpiry as string).toISOString() : null;
        token.isActive = user.isActive;
        token.shopId = user.shopId || null;
        token.shopName = user.shopName || null;
      }

      if (trigger === "update" && session) {
        if (session.shopId !== undefined) token.shopId = session.shopId;
        if (session.shopName !== undefined) token.shopName = session.shopName;
        if (session.role !== undefined) token.role = session.role;
        if (session.planType !== undefined) token.planType = session.planType;
        if (session.planExpiry !== undefined) token.planExpiry = session.planExpiry;
      }

      if (!user && (token.id || token.email)) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: token.id ? { id: token.id as string } : { email: token.email as string },
            include: { shop: true },
          });

          if (dbUser) {
            token.id = dbUser.id;
            token.role = dbUser.role;
            token.planType = dbUser.planType;
            token.planExpiry = dbUser.planExpiry ? dbUser.planExpiry.toISOString() : null;
            token.isActive = dbUser.isActive;
            token.shopId = dbUser.shopId || dbUser.shop?.id || null;
            token.shopName = dbUser.shop?.name || null;
          }
        } catch (error) {
          console.error("[NextAuth JWT Error] Failed to refresh user from DB:", error);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string) || "SHOP_OWNER";
        session.user.planType = (token.planType as string) || "NONE";
        session.user.planExpiry = (token.planExpiry as string | null) || null;
        session.user.isActive = (token.isActive as boolean) ?? true;
        session.user.shopId = (token.shopId as string | null) || null;
        session.user.shopName = (token.shopName as string | null) || null;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "crm-secret-key-super-secure-change-in-production-123456",
};
