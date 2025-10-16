// Backend-local seed script so @prisma/client resolves correctly
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash("Admin@123", 10);
  const userPass = await bcrypt.hash("User@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@cybershield.local" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@cybershield.local",
      hashedPassword: adminPass,
      role: "admin",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@cybershield.local" },
    update: {},
    create: {
      name: "Demo User",
      email: "user@cybershield.local",
      hashedPassword: userPass,
      role: "user",
    },
  });

  try {
    await prisma.honeyData.createMany({
      data: [
        { kind: "file", title: "Payroll_Q3.xlsx", content: '{"honeytoken":"AKIA-FAKE-KEY-123"}' },
        { kind: "transaction", title: "Wire_Transfer_Invoice.pdf", content: '{"amount":"24500","account":"FAKE-123"}' },
        { kind: "api_key", title: "Prod API Key", content: "HSKP-FAKE-KEY-XYZ" },
      ],
    });
  } catch (e) {
    // ignore duplicate errors
  }

  await prisma.realData.create({
    data: {
      userId: user.id,
      fileName: "welcome.txt",
      mimeType: "text/plain",
      dataEnc: Buffer.from("encrypted-placeholder"),
    },
  });

  console.log({ admin: admin.email, user: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });



