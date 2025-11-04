import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const dbOk = await prisma.$queryRaw`SELECT 1 as ok`
    return NextResponse.json({ ok: true, db: dbOk })
}