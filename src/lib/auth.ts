import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcryptjs from "bcryptjs";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "dummy-google-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "dummy-google-client-secret",
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: "Credentials Login",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "user@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required.");
        }

        const email = credentials.email.toLowerCase().trim();
        const user = await prisma.user.findUnique({
          where: { email },
          include: { shop: true },
        });

        if (!user) {
          throw new Error("Invalid email or password.");
        }

        if (!user.password) {
          throw new Error("This account was created with Google. Please sign in with Google.");
        }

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
          throw new Error("Invalid email or password.");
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
    error: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        try {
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
          (user as any).role = dbUser.role;
          (user as any).planType = dbUser.planType;
          (user as any).planExpiry = dbUser.planExpiry ? dbUser.planExpiry.toISOString() : null;
          (user as any).isActive = dbUser.isActive;
          (user as any).shopId = dbUser.shopId || dbUser.shop?.id || null;
          (user as any).shopName = dbUser.shop?.name || null;

          return true;
        } catch (error) {
          console.error("[NextAuth Google SignIn Error]:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || token.role || "SHOP_OWNER";
        token.planType = (user as any).planType || token.planType || "NONE";
        token.planExpiry = (user as any).planExpiry
          ? new Date((user as any).planExpiry).toISOString()
          : token.planExpiry || null;
        token.isActive = (user as any).isActive ?? token.isActive ?? true;
        token.shopId = (user as any).shopId ?? token.shopId ?? null;
        token.shopName = (user as any).shopName ?? token.shopName ?? null;
      }

      if (trigger === "update" && session) {
        if (session.shopId !== undefined) token.shopId = session.shopId;
        if (session.shopName !== undefined) token.shopName = session.shopName;
        if (session.role !== undefined) token.role = session.role;
        if (session.planType !== undefined) token.planType = session.planType;
        if (session.planExpiry !== undefined) token.planExpiry = session.planExpiry;
      }

      if (token.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { email: token.email.toLowerCase().trim() },
            include: { shop: true },
          });

          if (dbUser) {
            token.id = dbUser.id;
            token.role = dbUser.role || "SHOP_OWNER";
            token.planType = dbUser.planType || "NONE";
            token.planExpiry = dbUser.planExpiry ? dbUser.planExpiry.toISOString() : null;
            token.isActive = dbUser.isActive;
            token.shopId = dbUser.shopId || dbUser.shop?.id || null;
            token.shopName = dbUser.shop?.name || null;
          }
        } catch (err) {
          console.error("[NextAuth JWT DB Refresh Error]:", err);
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
