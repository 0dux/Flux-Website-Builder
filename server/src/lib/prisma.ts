import { PrismaPg } from "@prisma/adapter-pg";
import envs from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: envs.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

export { prisma };

