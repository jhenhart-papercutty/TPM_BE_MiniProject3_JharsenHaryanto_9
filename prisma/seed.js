import { PrismaClient } from "@prisma/client";
import "dotenv/config";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
    // 1. Make 4 FighterType
    const typeNames = ["Ally", "Enemy", "Boss", "Mercenary"];
    const typeMap = {};

    // Create the mapping for it
    for (const name of typeNames) {
        // Upsert to prevent duplicates by...
        const createdType = await prisma.fighterType.upsert({
            where: { name }, // First to check whether "name" exist
            update: {}, // If yes update
            create: { name }, // If no create
        });
        typeMap[name] = createdType.id;
    }

    // Check admin password actually exist
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
        throw new Error("ADMIN_PASSWORD is missing in .env");
    }

    // Create the admin user
    const adminUser = await prisma.user.upsert({
        where: { email: "admin@miniarena.local" },
        update: { 
            name: "The Admin",
            password: await bcrypt.hash(adminPassword, 10),
        },
        create: {
            email: "admin@miniarena.local",
            name: "The Admin",
            password: await bcrypt.hash(adminPassword, 10),
        },
    });

    // 2. Refresh the admin character seedings
    await prisma.fighter.deleteMany({ where: { userId: adminUser.id } });

    // 3. Fill 20 dummy Fighter data
    const dummyFighters = [
        { name: "Sarah", hp: 100, atk: 19, sp_atk: "Earth", typeId: typeMap.Ally },
        { name: "Joreili", hp: 200, atk: 100, sp_atk: "Fire", typeId: typeMap.Ally },
        { name: "Goblino", hp: 100, atk: 10, sp_atk: "Earth", typeId: typeMap.Enemy },
        { name: "Kobolite", hp: 60, atk: 15, sp_atk: "Fire", typeId: typeMap.Enemy },
        { name: "Kael", hp: 120, atk: 25, sp_atk: "Fire", typeId: typeMap.Ally },
        { name: "Lyra", hp: 105, atk: 30, sp_atk: "Water", typeId: typeMap.Ally },
        { name: "Thorne", hp: 150, atk: 22, sp_atk: "Earth", typeId: typeMap.Ally },
        { name: "Mira", hp: 95, atk: 28, sp_atk: "Water", typeId: typeMap.Ally },
        { name: "Rowan", hp: 130, atk: 24, sp_atk: "Fire", typeId: typeMap.Ally },
        { name: "Slime King", hp: 140, atk: 16, sp_atk: "Water", typeId: typeMap.Enemy },
        { name: "Ash Wolf", hp: 85, atk: 27, sp_atk: "Fire", typeId: typeMap.Enemy },
        { name: "Stone Golem", hp: 180, atk: 18, sp_atk: "Earth", typeId: typeMap.Enemy },
        { name: "Tide Siren", hp: 110, atk: 29, sp_atk: "Water", typeId: typeMap.Enemy },
        { name: "Cinder Imp", hp: 75, atk: 23, sp_atk: "Fire", typeId: typeMap.Enemy },
        { name: "Ignis Rex", hp: 320, atk: 45, sp_atk: "Fire", typeId: typeMap.Boss },
        { name: "Leviathan", hp: 350, atk: 42, sp_atk: "Water", typeId: typeMap.Boss },
        { name: "Terra Titan", hp: 400, atk: 38, sp_atk: "Earth", typeId: typeMap.Boss },
        { name: "Vex", hp: 115, atk: 34, sp_atk: "Fire", typeId: typeMap.Mercenary },
        { name: "Soren", hp: 125, atk: 31, sp_atk: "Water", typeId: typeMap.Mercenary },
        { name: "Bram", hp: 145, atk: 26, sp_atk: "Earth", typeId: typeMap.Mercenary },
        // What a type-ful!
    ];

    await prisma.fighter.createMany({
        data: dummyFighters.map((fighter) => ({ ...fighter, userId: adminUser.id })),
    });

    console.log(`Seeded ${typeNames.length} types and ${dummyFighters.length} fighters. and created admin`);
}

main()
    .catch((error) => {
        console.error("Seeding failed:", error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });