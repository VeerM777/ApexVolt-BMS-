import "dotenv/config";
import { prisma } from "../lib/prisma";
import { auth } from "../lib/auth";

async function ensureUser(params: {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "STAFF";
  department: string;
}) {
  const existing = await prisma.user.findUnique({
    where: { email: params.email },
  });

  if (!existing) {
    await auth.api.signUpEmail({
      body: {
        name: params.name,
        email: params.email,
        password: params.password,
      },
    });
  }

  return prisma.user.update({
    where: { email: params.email },
    data: {
      role: params.role,
      department: params.department,
      emailVerified: true,
    },
  });
}

async function main() {
  console.log("Seeding ApexVolt BMS database...");

  // 1. Seed Users via Better Auth so password hashes match Better Auth's format
  const admin = await ensureUser({
    name: "Super Admin",
    email: "admin@apexvolt.in",
    password: "password123",
    role: "ADMIN",
    department: "System Governance",
  });

  const staff = await ensureUser({
    name: "Rohan Sharma",
    email: "staff@apexvolt.in",
    password: "password123",
    role: "STAFF",
    department: "Sales & Operations",
  });

  // 2. Clean business tables for idempotent re-seeding
  await prisma.stockMovement.deleteMany();
  await prisma.salesOrderItem.deleteMany();
  await prisma.salesOrder.deleteMany();
  await prisma.quotationItem.deleteMany();
  await prisma.quotation.deleteMany();
  await prisma.purchaseOrderItem.deleteMany();
  await prisma.purchaseOrder.deleteMany();
  await prisma.productionOrder.deleteMany();
  await prisma.bomItem.deleteMany();
  await prisma.serviceTicket.deleteMany();
  await prisma.enquiry.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.supplier.deleteMany();

  // 3. Seed Customers
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        code: "CUST-101",
        name: "Kiran Precision Engineering Pvt Ltd",
        email: "procurement@kiranprecision.in",
        phone: "+91 98201 44510",
        gstin: "27AABCK1234F1Z5",
        address: "Plot 42, MIDC Bhosari",
        city: "Pune",
      },
    }),
    prisma.customer.create({
      data: {
        code: "CUST-102",
        name: "Narmada Agro Cold Storage",
        email: "ops@narmadacold.com",
        phone: "+91 97124 88210",
        gstin: "24AAACN5678G1Z2",
        address: "GIDC Estate Phase II",
        city: "Vadodara",
      },
    }),
    prisma.customer.create({
      data: {
        code: "CUST-103",
        name: "MetroBuild Infra Solutions",
        email: "projects@metrobuild.in",
        phone: "+91 99300 71234",
        gstin: "27AAACM9876H1Z9",
        address: "Andheri Industrial Estate",
        city: "Mumbai",
      },
    }),
  ]);

  // 4. Seed Suppliers
  const suppliers = await Promise.all([
    prisma.supplier.create({
      data: {
        code: "SUP-201",
        name: "Shakti Copper & Conductors",
        email: "sales@shakticopper.in",
        phone: "+91 98111 22334",
        gstin: "27AABCS4321D1Z1",
        address: "Kalamboli Steel Market",
        city: "Navi Mumbai",
      },
    }),
    prisma.supplier.create({
      data: {
        code: "SUP-202",
        name: "Bharat Switchgear Components",
        email: "orders@bharatswitchgear.com",
        phone: "+91 98250 66778",
        gstin: "24AAACB7788K1Z8",
        address: "Naroda Industrial Area",
        city: "Ahmedabad",
      },
    }),
  ]);

  // 5. Seed Raw Materials (2 intentionally low-stock for Dashboard alerts)
  const rmSteelBox = await prisma.product.create({
    data: {
      sku: "RM-ENC-01",
      name: "Powder-Coated Steel Enclosure (600x400)",
      description: "IP65 heavy-duty sheet metal electrical cabinet.",
      category: "Enclosures",
      type: "RAW_MATERIAL",
      unit: "PCS",
      costPrice: 1850,
      sellingPrice: 2200,
      currentStock: 18,
      reorderLevel: 10,
      showOnWebsite: false,
    },
  });

  const rmMcb = await prisma.product.create({
    data: {
      sku: "RM-MCB-32A",
      name: "32A 4-Pole MCB Circuit Breaker",
      description: "DIN-rail industrial circuit breaker 10kA breaking capacity.",
      category: "Switchgear",
      type: "RAW_MATERIAL",
      unit: "PCS",
      costPrice: 640,
      sellingPrice: 820,
      currentStock: 6, // Intentionally LOW STOCK (<= 15)
      reorderLevel: 15,
      showOnWebsite: false,
    },
  });

  const rmCopperWire = await prisma.product.create({
    data: {
      sku: "RM-WIR-4MM",
      name: "4 sq.mm Flame-Retardant Copper Wire",
      description: "FRLS copper wiring cable for internal panel bus.",
      category: "Cables",
      type: "RAW_MATERIAL",
      unit: "MTR",
      costPrice: 48,
      sellingPrice: 65,
      currentStock: 35, // Intentionally LOW STOCK (<= 50)
      reorderLevel: 50,
      showOnWebsite: false,
    },
  });

  const rmDigitalMeter = await prisma.product.create({
    data: {
      sku: "RM-MTR-DIG",
      name: "Digital Multifunction Volt/Amp Meter",
      description: "96x96mm LED panel meter with RS485 port.",
      category: "Instrumentation",
      type: "RAW_MATERIAL",
      unit: "PCS",
      costPrice: 1150,
      sellingPrice: 1450,
      currentStock: 22,
      reorderLevel: 8,
      showOnWebsite: false,
    },
  });

  const rmContactor = await prisma.product.create({
    data: {
      sku: "RM-CNT-25A",
      name: "25A Industrial Power Contactor",
      description: "230V AC coil heavy-duty motor contactor.",
      category: "Switchgear",
      type: "RAW_MATERIAL",
      unit: "PCS",
      costPrice: 780,
      sellingPrice: 990,
      currentStock: 28,
      reorderLevel: 10,
      showOnWebsite: false,
    },
  });

  const rmBusbar = await prisma.product.create({
    data: {
      sku: "RM-BUS-100A",
      name: "Electrolytic Copper Busbar Set (100A)",
      description: "Tinned 3-phase + neutral insulated copper busbar assembly.",
      category: "Conductors",
      type: "RAW_MATERIAL",
      unit: "PCS",
      costPrice: 1250,
      sellingPrice: 1600,
      currentStock: 24,
      reorderLevel: 8,
      showOnWebsite: false,
    },
  });

  const rmSurgeProtector = await prisma.product.create({
    data: {
      sku: "RM-SPD-40K",
      name: "Type-2 Surge Protection Device (40kA)",
      description: "DIN-rail 4-pole lightning and transient overvoltage arrester.",
      category: "Protection",
      type: "RAW_MATERIAL",
      unit: "PCS",
      costPrice: 1420,
      sellingPrice: 1850,
      currentStock: 16,
      reorderLevel: 6,
      showOnWebsite: false,
    },
  });

  // 6. Seed Finished Goods (Visible on Public Website)
  const fgControlPanel = await prisma.product.create({
    data: {
      sku: "FG-PNL-100",
      name: "ApexVolt Smart PCC Control Panel",
      description:
        "Modular Power Control Center engineered for manufacturing lines with digital metering and surge protection.",
      category: "Control Panels",
      type: "FINISHED_GOOD",
      unit: "PCS",
      costPrice: 5800,
      sellingPrice: 9500,
      currentStock: 8,
      reorderLevel: 3,
      showOnWebsite: true,
    },
  });

  const fgMotorStarter = await prisma.product.create({
    data: {
      sku: "FG-STR-200",
      name: "Auto-Relay Motor Starter Unit",
      description:
        "Compact IP65 DOL/Star-Delta motor starter enclosure with overload protection.",
      category: "Motor Control",
      type: "FINISHED_GOOD",
      unit: "PCS",
      costPrice: 3600,
      sellingPrice: 6200,
      currentStock: 12,
      reorderLevel: 4,
      showOnWebsite: true,
    },
  });

  const fgDistributionBox = await prisma.product.create({
    data: {
      sku: "FG-DBX-300",
      name: "Industrial 3-Phase Distribution Board",
      description:
        "Heavy-duty 3-phase power distribution board for commercial warehouses and cold storage units.",
      category: "Distribution",
      type: "FINISHED_GOOD",
      unit: "PCS",
      costPrice: 4200,
      sellingPrice: 7400,
      currentStock: 5,
      reorderLevel: 3,
      showOnWebsite: true,
    },
  });

  const fgApfcPanel = await prisma.product.create({
    data: {
      sku: "FG-APF-400",
      name: "Automatic Power Factor (APFC) Panel",
      description:
        "8-stage microprocessor APFC capacitor panel to eliminate utility power factor penalties.",
      category: "Power Quality",
      type: "FINISHED_GOOD",
      unit: "PCS",
      costPrice: 9800,
      sellingPrice: 14800,
      currentStock: 6,
      reorderLevel: 2,
      showOnWebsite: true,
    },
  });

  const fgVfdCabinet = await prisma.product.create({
    data: {
      sku: "FG-VFD-500",
      name: "Variable Frequency Drive (VFD) Cabinet",
      description:
        "Ventilated IP54 motor speed control panel with bypass contactor and harmonic choke.",
      category: "Automation",
      type: "FINISHED_GOOD",
      unit: "PCS",
      costPrice: 12900,
      sellingPrice: 18500,
      currentStock: 4,
      reorderLevel: 2,
      showOnWebsite: true,
    },
  });

  const fgAtsPanel = await prisma.product.create({
    data: {
      sku: "FG-ATS-600",
      name: "Auto Mains Failure (AMF / ATS) Panel",
      description:
        "Dual-source automatic transfer switch panel for seamless grid-to-DG backup changeover.",
      category: "Backup & Transfer",
      type: "FINISHED_GOOD",
      unit: "PCS",
      costPrice: 8200,
      sellingPrice: 12400,
      currentStock: 7,
      reorderLevel: 3,
      showOnWebsite: true,
    },
  });

  const fgSolarBox = await prisma.product.create({
    data: {
      sku: "FG-SOL-700",
      name: "Solar ACDB / DCDB Combiner Box",
      description:
        "Weatherproof rooftop solar string combiner box with 40kA SPD and isolator MCB.",
      category: "Solar & Energy",
      type: "FINISHED_GOOD",
      unit: "PCS",
      costPrice: 3400,
      sellingPrice: 5600,
      currentStock: 14,
      reorderLevel: 5,
      showOnWebsite: true,
    },
  });

  const fgPlcPanel = await prisma.product.create({
    data: {
      sku: "FG-PLC-800",
      name: "Compact PLC Marshalling Control Panel",
      description:
        "Pre-wired industrial automation PLC cabinet with DIN terminal blocks and SMPS rail.",
      category: "Automation",
      type: "FINISHED_GOOD",
      unit: "PCS",
      costPrice: 15800,
      sellingPrice: 22900,
      currentStock: 5,
      reorderLevel: 2,
      showOnWebsite: true,
    },
  });

  // 7. Seed Opening Stock Movements
  const allProducts = [
    rmSteelBox,
    rmMcb,
    rmCopperWire,
    rmDigitalMeter,
    rmContactor,
    rmBusbar,
    rmSurgeProtector,
    fgControlPanel,
    fgMotorStarter,
    fgDistributionBox,
    fgApfcPanel,
    fgVfdCabinet,
    fgAtsPanel,
    fgSolarBox,
    fgPlcPanel,
  ];
  for (const p of allProducts) {
    await prisma.stockMovement.create({
      data: {
        productId: p.id,
        changeQty: p.currentStock,
        balanceAfter: p.currentStock,
        reason: "OPENING_STOCK",
        reference: "INIT-SEED",
        notes: "Initial opening inventory balance",
        createdById: admin.id,
      },
    });
  }

  // 8. Seed BOM Recipes
  await prisma.bomItem.createMany({
    data: [
      { finishedGoodId: fgControlPanel.id, rawMaterialId: rmSteelBox.id, quantityPerUnit: 1 },
      { finishedGoodId: fgControlPanel.id, rawMaterialId: rmMcb.id, quantityPerUnit: 2 },
      { finishedGoodId: fgControlPanel.id, rawMaterialId: rmCopperWire.id, quantityPerUnit: 5 },
      { finishedGoodId: fgControlPanel.id, rawMaterialId: rmDigitalMeter.id, quantityPerUnit: 1 },

      { finishedGoodId: fgMotorStarter.id, rawMaterialId: rmSteelBox.id, quantityPerUnit: 1 },
      { finishedGoodId: fgMotorStarter.id, rawMaterialId: rmContactor.id, quantityPerUnit: 2 },
      { finishedGoodId: fgMotorStarter.id, rawMaterialId: rmCopperWire.id, quantityPerUnit: 3 },

      { finishedGoodId: fgDistributionBox.id, rawMaterialId: rmSteelBox.id, quantityPerUnit: 1 },
      { finishedGoodId: fgDistributionBox.id, rawMaterialId: rmBusbar.id, quantityPerUnit: 1 },
      { finishedGoodId: fgDistributionBox.id, rawMaterialId: rmMcb.id, quantityPerUnit: 3 },

      { finishedGoodId: fgSolarBox.id, rawMaterialId: rmSteelBox.id, quantityPerUnit: 1 },
      { finishedGoodId: fgSolarBox.id, rawMaterialId: rmSurgeProtector.id, quantityPerUnit: 1 },
      { finishedGoodId: fgSolarBox.id, rawMaterialId: rmMcb.id, quantityPerUnit: 1 },
    ],
  });

  // 9. Seed Production Orders (1 Completed, 1 Planned ready for live demo)
  await prisma.productionOrder.create({
    data: {
      orderNumber: "PROD-2026-001",
      finishedGoodId: fgControlPanel.id,
      targetQty: 4,
      status: "COMPLETED",
      notes: "Completed batch for MetroBuild Q4 project",
      completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.productionOrder.create({
    data: {
      orderNumber: "PROD-2026-002",
      finishedGoodId: fgMotorStarter.id,
      targetQty: 5,
      status: "PLANNED",
      notes: "Scheduled assembly run for stock replenishment",
    },
  });

  // 10. Seed Purchase Orders (1 Received, 1 Ordered ready to receive live!)
  await prisma.purchaseOrder.create({
    data: {
      poNumber: "PO-2026-001",
      supplierId: suppliers[0].id,
      createdById: admin.id,
      status: "RECEIVED",
      totalAmount: 18500,
      notes: "Monthly enclosure replenishment",
      receivedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: rmSteelBox.id,
            quantity: 10,
            unitCost: 1850,
            lineTotal: 18500,
          },
        ],
      },
    },
  });

  await prisma.purchaseOrder.create({
    data: {
      poNumber: "PO-2026-002",
      supplierId: suppliers[1].id,
      createdById: admin.id,
      status: "ORDERED",
      totalAmount: 17600,
      notes: "Urgent restock for low-stock MCBs & Copper Wire",
      items: {
        create: [
          {
            productId: rmMcb.id,
            quantity: 20,
            unitCost: 640,
            lineTotal: 12800,
          },
          {
            productId: rmCopperWire.id,
            quantity: 100,
            unitCost: 48,
            lineTotal: 4800,
          },
        ],
      },
    },
  });

  // 11. Seed Quotations & Sales Orders
  const convertedQuote = await prisma.quotation.create({
    data: {
      quoteNumber: "QT-2026-001",
      customerId: customers[0].id,
      createdById: staff.id,
      status: "CONVERTED",
      totalAmount: 28500,
      validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      notes: "Standard 14-day validity quotation",
      items: {
        create: [
          {
            productId: fgControlPanel.id,
            quantity: 3,
            unitPrice: 9500,
            lineTotal: 28500,
          },
        ],
      },
    },
  });

  await prisma.quotation.create({
    data: {
      quoteNumber: "QT-2026-002",
      customerId: customers[1].id,
      createdById: staff.id,
      status: "SENT",
      totalAmount: 29600,
      validUntil: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      notes: "Cold storage panel expansion quote",
      items: {
        create: [
          {
            productId: fgDistributionBox.id,
            quantity: 4,
            unitPrice: 7400,
            lineTotal: 29600,
          },
        ],
      },
    },
  });

  await prisma.salesOrder.create({
    data: {
      orderNumber: "SO-2026-001",
      invoiceNumber: "INV-2026-001",
      quotationId: convertedQuote.id,
      customerId: customers[0].id,
      createdById: staff.id,
      status: "DISPATCHED",
      subtotal: 28500,
      taxAmount: 5130,
      totalAmount: 33630,
      dispatchedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: fgControlPanel.id,
            quantity: 3,
            unitPrice: 9500,
            lineTotal: 28500,
          },
        ],
      },
    },
  });

  // 12. Seed Service Tickets & Public Website Enquiries
  await prisma.serviceTicket.createMany({
    data: [
      {
        ticketNumber: "SRV-2026-001",
        customerId: customers[0].id,
        productId: fgControlPanel.id,
        assignedToId: staff.id,
        subject: "Digital meter calibration check",
        description: "Annual preventive maintenance and voltage calibration on Bay 2 panel.",
        priority: "MEDIUM",
        status: "IN_PROGRESS",
        serviceCharge: 1500,
      },
      {
        ticketNumber: "SRV-2026-002",
        customerId: customers[2].id,
        productId: fgMotorStarter.id,
        subject: "Overload relay tripping on startup",
        description: "Site engineer requested inspection of 25A starter unit.",
        priority: "HIGH",
        status: "OPEN",
        serviceCharge: 2200,
      },
    ],
  });

  await prisma.enquiry.createMany({
    data: [
      {
        name: "Ananya Deshmukh",
        email: "ananya@sahyadritech.in",
        phone: "+91 98220 55411",
        company: "Sahyadri Foods Ltd",
        message: "Looking for 6 units of Smart PCC Control Panels for our new bottling unit.",
        status: "NEW",
      },
      {
        name: "Vikram Patel",
        email: "vikram@patelcoldchain.com",
        phone: "+91 98980 11223",
        company: "Patel Cold Chain",
        message: "Need quotation for Industrial 3-Phase Distribution Boards.",
        status: "CONTACTED",
      },
    ],
  });

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
