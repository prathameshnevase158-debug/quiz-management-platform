import dotenv from "dotenv";
dotenv.config();
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 12) {
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters) in server/.env before seeding.");
}
const hashed = await bcrypt.hash(password, 12);
await prisma.user.upsert({
  where: { email },
  update: { name: process.env.ADMIN_NAME || "Platform Admin", password: hashed, role: "ADMIN", isActive: true },
  create: { name: process.env.ADMIN_NAME || "Platform Admin", email, password: hashed, role: "ADMIN" }
});
console.log(`Admin account ready: ${email}`);
await prisma.$disconnect();
