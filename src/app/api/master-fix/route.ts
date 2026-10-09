import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcryptjs from "bcryptjs";

export async function GET() {
  return handleMasterFix();
}

export async function POST() {
  return handleMasterFix();
}

async function handleMasterFix() {
  const logs: string[] = [];

  try {
    logs.push("Starting Master Database Recovery & Role Config Script...");

    const futureDate2030 = new Date("2030-01-01T00:00:00.000Z");
    const futureDate2099 = new Date("2099-01-01T00:00:00.000Z");

    // 1. Find or create the Shop / Workspace named "Radhe krushna"
    let shop = await prisma.shop.findFirst({
      where: {
        name: {
          contains: "Radhe",
        },
      },
    });

    if (!shop) {
      shop = await prisma.shop.findFirst();
    }

    if (!shop) {
      shop = await prisma.shop.create({
        data: {
          name: "Radhe krushna",
          planType: "PREMIUM",
          planExpiry: futureDate2030,
          subscriptionPlan: "YEARLY",
          subscriptionExpires: futureDate2030,
          paymentStatus: "VERIFIED",
        },
      });
      logs.push(`Created new shop "Radhe krushna" with ID: ${shop.id}`);
    } else {
      shop = await prisma.shop.update({
        where: { id: shop.id },
        data: {
          name: "Radhe krushna",
          planType: "PREMIUM",
          planExpiry: futureDate2030,
          subscriptionPlan: "YEARLY",
          subscriptionExpires: futureDate2030,
          paymentStatus: "VERIFIED",
        },
      });
      logs.push(`Updated target shop "${shop.name}" (ID: ${shop.id}) to ACTIVE (expires 2030-01-01).`);
    }

    // 2. Prepare passwords
    const krunalRawPassword = "KrunalGohil910";
    const krunalHashedPassword = await bcryptjs.hash(krunalRawPassword, 10);

    const superAdminRawPassword = process.env.SUPERADMIN_PASSWORD || "Saurabh@CRM2026";
    const superAdminHashedPassword = await bcryptjs.hash(superAdminRawPassword, 10);

    // 3. Upsert Krunal Gohil (SHOP_OWNER)
    const krunalEmail = "krunalgohil604@gmail.com";
    const krunalUser = await prisma.user.upsert({
      where: { email: krunalEmail },
      update: {
        password: krunalHashedPassword,
        shopId: shop.id,
        role: "SHOP_OWNER",
        isActive: true,
        planType: "PREMIUM",
        planExpiry: futureDate2030,
      },
      create: {
        email: krunalEmail,
        name: "Krunal Gohil",
        password: krunalHashedPassword,
        shopId: shop.id,
        role: "SHOP_OWNER",
        isActive: true,
        planType: "PREMIUM",
        planExpiry: futureDate2030,
      },
    });

    // Link shop owner if empty
    if (!shop.ownerId) {
      await prisma.shop.update({
        where: { id: shop.id },
        data: { ownerId: krunalUser.id },
      });
      shop.ownerId = krunalUser.id;
      logs.push(`Set ${krunalEmail} as owner of shop ${shop.id}`);
    }

    logs.push(`Upserted ${krunalEmail} -> Role: SHOP_OWNER, Password: KrunalGohil910, Expiry: 2030-01-01`);

    // 4. Upsert Saurabh Gohil (SUPERADMIN)
    const superAdminEmail = "saurabhgohil7777@gmail.com";
    const superAdminUser = await prisma.user.upsert({
      where: { email: superAdminEmail },
      update: {
        password: superAdminHashedPassword,
        shopId: shop.id,
        role: "SUPERADMIN",
        isActive: true,
        planType: "LIFETIME",
        planExpiry: futureDate2099,
      },
      create: {
        email: superAdminEmail,
        name: "Saurabh Gohil (Super Admin)",
        password: superAdminHashedPassword,
        shopId: shop.id,
        role: "SUPERADMIN",
        isActive: true,
        planType: "LIFETIME",
        planExpiry: futureDate2099,
      },
    });

    logs.push(`Upserted ${superAdminEmail} -> Role: SUPERADMIN, Password: ${superAdminRawPassword}, Expiry: 2099-01-01`);

    // 5. Update all orphaned / mismatched Client, Invoice, Task, Stage, Category records
    const clientsUpdate = await prisma.client.updateMany({
      data: { shopId: shop.id },
    });
    const invoicesUpdate = await prisma.invoice.updateMany({
      data: { shopId: shop.id },
    });
    const tasksUpdate = await prisma.task.updateMany({
      data: { shopId: shop.id },
    });
    const stagesUpdate = await prisma.pipelineStage.updateMany({
      data: { shopId: shop.id },
    });
    const categoriesUpdate = await prisma.productCategory.updateMany({
      data: { shopId: shop.id },
    });

    const companyProfile = await prisma.companyProfile.findFirst();
    if (companyProfile && (!companyProfile.shopId || companyProfile.shopId !== shop.id)) {
      await prisma.companyProfile.update({
        where: { id: companyProfile.id },
        data: { shopId: shop.id },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Master Database Recovery & Role Configuration executed successfully!",
      shop: {
        id: shop.id,
        name: shop.name,
        planType: shop.planType,
        subscriptionExpires: shop.subscriptionExpires,
        paymentStatus: shop.paymentStatus,
      },
      users: [
        {
          id: krunalUser.id,
          email: krunalUser.email,
          role: krunalUser.role,
          planType: krunalUser.planType,
          planExpiry: krunalUser.planExpiry,
          passwordSet: krunalRawPassword,
        },
        {
          id: superAdminUser.id,
          email: superAdminUser.email,
          role: superAdminUser.role,
          planType: superAdminUser.planType,
          planExpiry: superAdminUser.planExpiry,
          passwordSet: superAdminRawPassword,
        },
      ],
      recordsLinked: {
        clients: clientsUpdate.count,
        invoices: invoicesUpdate.count,
        tasks: tasksUpdate.count,
        pipelineStages: stagesUpdate.count,
        productCategories: categoriesUpdate.count,
      },
      executionLogs: logs,
    });
  } catch (error: any) {
    console.error("[Master Recovery Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Master Database Recovery failed.",
        executionLogs: logs,
      },
      { status: 500 }
    );
  }
}
