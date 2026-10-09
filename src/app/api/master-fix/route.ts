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
    logs.push("Starting Master Database Recovery Script...");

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
          subscriptionPlan: "YEARLY",
        },
      });
      logs.push(`Created new shop "Radhe krushna" with ID: ${shop.id}`);
    } else {
      if (shop.name !== "Radhe krushna") {
        shop = await prisma.shop.update({
          where: { id: shop.id },
          data: { name: "Radhe krushna", planType: "PREMIUM" },
        });
      }
      logs.push(`Found existing target shop "${shop.name}" with ID: ${shop.id}`);
    }

    // 2. Prepare bcrypt hashed password ("KrunalGohil910")
    const rawPassword = "KrunalGohil910";
    const hashedPassword = await bcryptjs.hash(rawPassword, 10);
    logs.push(`Hashed default password ("${rawPassword}") with bcryptjs.`);

    const targetEmails = ["krunalgohil604@gmail.com", "saurabhgohil7777@gmail.com"];
    const upsertedUsers = [];

    // 3. Upsert BOTH users and forcefully link shopId
    for (const email of targetEmails) {
      const cleanEmail = email.toLowerCase().trim();

      const user = await prisma.user.upsert({
        where: { email: cleanEmail },
        update: {
          password: hashedPassword,
          shopId: shop.id,
          role: "SHOP_OWNER",
          isActive: true,
          planType: "PREMIUM",
        },
        create: {
          email: cleanEmail,
          name: cleanEmail.split("@")[0],
          password: hashedPassword,
          shopId: shop.id,
          role: "SHOP_OWNER",
          isActive: true,
          planType: "PREMIUM",
        },
      });

      // Link shop owner if empty
      if (!shop.ownerId) {
        await prisma.shop.update({
          where: { id: shop.id },
          data: { ownerId: user.id },
        });
        shop.ownerId = user.id;
        logs.push(`Set ${cleanEmail} as owner of shop ${shop.id}`);
      }

      upsertedUsers.push({
        id: user.id,
        email: user.email,
        shopId: user.shopId,
        role: user.role,
        isActive: user.isActive,
      });

      logs.push(`Upserted user ${cleanEmail} -> linked to shopId: ${shop.id}`);
    }

    // 4. Update all orphaned / mismatched Client, Invoice, Task, Stage, Category records
    const clientsUpdate = await prisma.client.updateMany({
      data: { shopId: shop.id },
    });
    logs.push(`Updated ${clientsUpdate.count} Client records to shopId: ${shop.id}`);

    const invoicesUpdate = await prisma.invoice.updateMany({
      data: { shopId: shop.id },
    });
    logs.push(`Updated ${invoicesUpdate.count} Invoice records to shopId: ${shop.id}`);

    const tasksUpdate = await prisma.task.updateMany({
      data: { shopId: shop.id },
    });
    logs.push(`Updated ${tasksUpdate.count} Task records to shopId: ${shop.id}`);

    const stagesUpdate = await prisma.pipelineStage.updateMany({
      data: { shopId: shop.id },
    });
    logs.push(`Updated ${stagesUpdate.count} PipelineStage records to shopId: ${shop.id}`);

    const categoriesUpdate = await prisma.productCategory.updateMany({
      data: { shopId: shop.id },
    });
    logs.push(`Updated ${categoriesUpdate.count} ProductCategory records to shopId: ${shop.id}`);

    const companyProfile = await prisma.companyProfile.findFirst();
    if (companyProfile && (!companyProfile.shopId || companyProfile.shopId !== shop.id)) {
      await prisma.companyProfile.update({
        where: { id: companyProfile.id },
        data: { shopId: shop.id },
      });
      logs.push(`Linked CompanyProfile (${companyProfile.companyName}) to shopId: ${shop.id}`);
    }

    return NextResponse.json({
      success: true,
      message: "Master Database Recovery executed successfully!",
      shop: {
        id: shop.id,
        name: shop.name,
        planType: shop.planType,
      },
      credentialsPasswordSet: rawPassword,
      users: upsertedUsers,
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
