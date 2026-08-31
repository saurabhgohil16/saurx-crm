import { PrismaClient } from "@prisma/client";
import bcryptjs from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database for SaurX CRM SaaS Platform...");

  // 1. Seed Super Admin User (Saurabh Gohil)
  const adminEmail = "saurabhgohil7777@gmail.com";
  const adminPasswordHash = bcryptjs.hashSync("$Aurabh77", 10);
  
  // Clean up any legacy admin@crm.com account
  await prisma.user.deleteMany({ where: { email: "admin@crm.com" } }).catch(() => {});

  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "Saurabh Gohil (Super Admin)",
      role: "SUPERADMIN",
      planType: "PREMIUM",
      planExpiry: new Date("2099-12-31T23:59:59Z"),
      isActive: true,
      password: adminPasswordHash,
    },
    create: {
      name: "Saurabh Gohil (Super Admin)",
      email: adminEmail,
      password: adminPasswordHash,
      role: "SUPERADMIN",
      planType: "PREMIUM",
      planExpiry: new Date("2099-12-31T23:59:59Z"),
      isActive: true,
    },
  });

  // 2. Seed Brother's Shop User & 1-Year Premium Shop ("Radhe Krushna Refrigeration")
  const brotherPasswordHash = bcryptjs.hashSync("KrunalGohil910", 10);
  const brotherEmail = "krunalgohil604@gmail.com";
  const oneYearExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

  let brotherUser = await prisma.user.findUnique({
    where: { email: brotherEmail },
  });

  if (!brotherUser) {
    brotherUser = await prisma.user.create({
      data: {
        name: "Krunal Gohil",
        email: brotherEmail,
        password: brotherPasswordHash,
        role: "SHOP_OWNER",
        planType: "PREMIUM",
        planExpiry: oneYearExpiry,
        isActive: true,
      },
    });
  } else {
    brotherUser = await prisma.user.update({
      where: { id: brotherUser.id },
      data: {
        name: "Krunal Gohil",
        password: brotherPasswordHash,
        role: "SHOP_OWNER",
        planType: "PREMIUM",
        planExpiry: oneYearExpiry,
        isActive: true,
      },
    });
  }

  // Upsert Shop for Brother's Account
  let brotherShop = await prisma.shop.findFirst({
    where: { ownerId: brotherUser.id },
  });

  if (!brotherShop) {
    brotherShop = await prisma.shop.create({
      data: {
        name: "Radhe Krushna Refrigeration",
        planType: "PREMIUM",
        planExpiry: oneYearExpiry,
        ownerId: brotherUser.id,
      },
    });
  } else {
    brotherShop = await prisma.shop.update({
      where: { id: brotherShop.id },
      data: {
        name: "Radhe Krushna Refrigeration",
        planType: "PREMIUM",
        planExpiry: oneYearExpiry,
      },
    });
  }

  // Link User to Shop
  await prisma.user.update({
    where: { id: brotherUser.id },
    data: { shopId: brotherShop.id },
  });

  const shopId = brotherShop.id;

  // 3. Seed Shop-Specific Pipeline Stages (EXACT 4 STAGES)
  const stages = [
    { name: "New Enquiry", order: 1, color: "#3b82f6", shopId },
    { name: "Waiting for Parts", order: 2, color: "#a855f7", shopId },
    { name: "Repaired", order: 3, color: "#22c55e", shopId },
    { name: "Cancelled", order: 4, color: "#ef4444", shopId },
  ];

  for (const stage of stages) {
    await prisma.pipelineStage.upsert({
      where: { name_shopId: { name: stage.name, shopId } },
      update: { color: stage.color, order: stage.order },
      create: stage,
    });
  }

  // 4. Seed Shop-Specific Product Categories
  const categories = [
    { name: "Refrigerator", description: "Single Door, Double Door, Side-by-Side & Inverter Models", shopId },
    { name: "Washing Machine", description: "Fully Automatic Top/Front Load & Semi Automatic", shopId },
    { name: "Microwave", description: "Solo, Grill & Convection Microwave Ovens", shopId },
  ];

  for (const cat of categories) {
    await prisma.productCategory.upsert({
      where: { name_shopId: { name: cat.name, shopId } },
      update: { description: cat.description },
      create: cat,
    });
  }

  // 5. Seed Company Profile for Radhe Krushna Refrigeration
  await prisma.companyProfile.upsert({
    where: { shopId },
    update: {
      companyName: "Radhe Krushna Refrigeration",
      tagline: "Specialist in Service & Repair of: Washing Machines, Refrigerators, Microwaves",
      phone: "+91 9106913074",
      email: "krunalgohil604@gmail.com",
      address: "Bamroli, Surat, Gujarat",
    },
    create: {
      companyName: "Radhe Krushna Refrigeration",
      tagline: "Specialist in Service & Repair of: Washing Machines, Refrigerators, Microwaves",
      phone: "+91 9106913074",
      email: "krunalgohil604@gmail.com",
      address: "Bamroli, Surat, Gujarat",
      shopId,
    },
  });

  // 6. Seed Real-World Dummy Customers tied to Brother's Shop
  const dummyCustomers = [
    {
      callNumber: 13506,
      name: "Unknown Customer",
      phone: "9904637737",
      address: "A-402, Rameshwaram Hills, near Althan-Bamroli Bridge, opposite D-Mart (Pandesara), Bamroli, Surat.",
      category: "Washing Machine",
      referredBy: "",
      partsUsed: "drain line Cline done set ok",
      value: 300,
      status: "Repaired",
      notes: "Drain line cleared and tested ok.",
      serviceDate: new Date("2026-08-13T00:00:00Z"),
      shopId,
    },
    {
      callNumber: 13512,
      name: "ANIL RAMKRU",
      phone: "90169029",
      address: "Royal Star, Flower Garden",
      category: "Washing Machine",
      referredBy: "Onsitego",
      partsUsed: "inlet valve pending / inlet valve replesh done set ok",
      value: 0,
      status: "Repaired",
      notes: "Onsitego service ticket. Inlet valve replacement completed.",
      serviceDate: new Date("2026-08-13T00:00:00Z"),
      shopId,
    },
    {
      callNumber: 13518,
      name: "VISHWA CREAT",
      phone: "9586888135",
      address: "D-1204 NATURE VALLEY SOCIETY KUMBHARYA GAAM SAROLI ROAD NEAR SHYAM SANGANI TEXTILE MARKET SURAT",
      category: "Refrigerator",
      referredBy: "Onsitego",
      partsUsed: "over storege issue set technically ok",
      value: 0,
      status: "Repaired",
      notes: "Over storage issue resolved, cooling system verified.",
      serviceDate: new Date("2026-08-13T00:00:00Z"),
      shopId,
    },
    {
      callNumber: 13534,
      name: "HARESHBHAI",
      phone: "9714407546",
      address: "B 201 RAJ MANDIR 2 SANTOSHI KRUPA SOC NR CHAMUNDA SOC SITA NAGAR CHOK",
      category: "Washing Machine",
      referredBy: "",
      partsUsed: "pcb remove 1800 ast...",
      value: 0,
      status: "Waiting for Parts",
      notes: "PCB removed for repair/replacement.",
      serviceDate: new Date("2026-08-14T00:00:00Z"),
      shopId,
    },
    {
      callNumber: 13565,
      name: "MANISHKUMA",
      phone: "9099676293",
      address: "B29 GROUND FLOOR ORIVIL SOC",
      category: "Washing Machine",
      referredBy: "Onsitego",
      partsUsed: "berring noice",
      value: 0,
      status: "New Enquiry",
      notes: "Loud bearing noise reported. Inspection pending.",
      serviceDate: new Date("2026-08-17T00:00:00Z"),
      shopId,
    },
    {
      callNumber: 13566,
      name: "GANESH BHAI",
      phone: "7567765606",
      address: "sarvaday society ghar nbr:-54 Bhataar",
      category: "KISHAN SHUKLA",
      referredBy: "KISHAN SHUKLA",
      partsUsed: "drain line Cline",
      value: 300,
      status: "Repaired",
      notes: "Drain line cleaning completed.",
      serviceDate: new Date("2026-08-17T00:00:00Z"),
      shopId,
    },
    {
      callNumber: 13581,
      name: "JAMILABI MUJ",
      phone: "78629816",
      address: "GALI NO-10 RASULABAD AMBEDKAR NAGAR 71 NR BHATAR TENAMENT SURAT",
      category: "Refrigerator",
      referredBy: "Onsitego",
      partsUsed: "",
      value: 0,
      status: "New Enquiry",
      notes: "New enquiry via Onsitego.",
      serviceDate: new Date("2026-08-18T00:00:00Z"),
      shopId,
    },
  ];

  for (const item of dummyCustomers) {
    const existing = await prisma.client.findFirst({
      where: { callNumber: item.callNumber },
    });

    if (existing) {
      await prisma.client.update({
        where: { id: existing.id },
        data: item,
      });
    } else {
      await prisma.client.create({
        data: item,
      });
    }
  }

  console.log("SaurX CRM database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
