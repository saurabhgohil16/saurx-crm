"use server";

import prisma from "@/lib/prisma";
import bcryptjs from "bcryptjs";

export async function registerUser(formData: {
  name: string;
  email: string;
  password: string;
}) {
  try {
    const { name, email, password } = formData;

    if (!name?.trim() || !email?.trim() || !password) {
      return { success: false, error: "All fields are required" };
    }

    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return { success: false, error: "An account with this email already exists" };
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role: "SHOP_OWNER",
        planType: "NONE",
        isActive: true,
        shopId: null,
      },
    });

    return { success: true, data: user };
  } catch (error: any) {
    return { success: false, error: error.message || "Registration failed" };
  }
}
