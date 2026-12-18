import { db } from "@/db";
import { collaborators } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { eq, and, desc, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const dept = req.nextUrl.searchParams.get("dept");
  const risk = req.nextUrl.searchParams.get("risk");
  const q = req.nextUrl.searchParams.get("q");
  const page = parseInt(req.nextUrl.searchParams.get("page") || "1");
  const perPage = 15;

  const conds = [];
  if (dept && dept !== "all") conds.push(eq(collaborators.department, dept));
  if (risk === "high") conds.push(sql`${collaborators.flightRisk} > 70`);
  if (risk === "medium") conds.push(sql`${collaborators.flightRisk} > 45 AND ${collaborators.flightRisk} <= 70`);
  if (risk === "low") conds.push(sql`${collaborators.flightRisk} <= 45`);
  if (q) conds.push(sql`${collaborators.name} ILIKE ${"%" + q + "%"} OR ${collaborators.role} ILIKE ${"%" + q + "%"} OR ${collaborators.matricula} = ${q}`);

  const where = conds.length ? and(...conds) : undefined;
  const totalRows = await db.select({ count: sql<number>`count(*)::int` }).from(collaborators).where(where);
  const total = totalRows[0].count;
  const rows = await db.select().from(collaborators).where(where).orderBy(desc(collaborators.flightRisk)).limit(perPage).offset((page - 1) * perPage);
  return NextResponse.json({ rows, total, page, pages: Math.ceil(total / perPage) });
}
