import { and, desc, eq, ilike, like, or, sql, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { inquiriesTable } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_STATUSES = new Set(["New", "Reviewed", "Replied", "Archived"]);

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function escapeCsvCell(value: string): string {
  const cleaned = value.replace(/\r?\n/g, " ");
  if (/[",]/.test(cleaned)) {
    return `"${cleaned.replace(/"/g, '""')}"`;
  }
  return cleaned;
}

async function generateNextTicketCode(attemptOffset: number): Promise<string> {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const prefix = `INQ-${year}${month}-`;

  const latest = await db
    .select({ ticketCode: inquiriesTable.ticketCode })
    .from(inquiriesTable)
    .where(like(inquiriesTable.ticketCode, `${prefix}%`))
    .orderBy(desc(inquiriesTable.ticketCode))
    .limit(1);

  let nextNumber = 1;
  if (latest.length > 0) {
    const suffix = latest[0].ticketCode.slice(prefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      nextNumber = parsed + 1;
    }
  }

  return `${prefix}${String(nextNumber + attemptOffset).padStart(3, "0")}`;
}

export async function GET(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const queryText = (searchParams.get("q") || "").trim();
    const statusFilter = (searchParams.get("status") || "All").trim();
    const format = (searchParams.get("format") || "json").trim();

    const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const parsedLimit = Number.parseInt(searchParams.get("limit") || "10", 10);
    const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
    const limit =
      Number.isNaN(parsedLimit) || parsedLimit < 1
        ? 10
        : Math.min(parsedLimit, 50);
    const offset = (page - 1) * limit;

    const conditions: SQL[] = [];

    if (statusFilter !== "All" && ALLOWED_STATUSES.has(statusFilter)) {
      conditions.push(eq(inquiriesTable.status, statusFilter));
    }

    if (queryText.length > 0) {
      const pattern = `%${queryText}%`;
      const searchCond = or(
        ilike(inquiriesTable.ticketCode, pattern),
        ilike(inquiriesTable.fullName, pattern),
        ilike(inquiriesTable.email, pattern),
        ilike(inquiriesTable.phone, pattern),
        ilike(inquiriesTable.serviceInterest, pattern),
        ilike(inquiriesTable.message, pattern)
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    if (format === "csv") {
      const exportRows = await db
        .select()
        .from(inquiriesTable)
        .where(whereClause)
        .orderBy(desc(inquiriesTable.createdAt));

      const header = [
        "Ticket Code",
        "Full Name",
        "Email",
        "Phone",
        "Service Interest",
        "Status",
        "Message",
        "Submitted At (UTC)",
      ].join(",");

      const lines = exportRows.map((row) =>
        [
          escapeCsvCell(row.ticketCode),
          escapeCsvCell(row.fullName),
          escapeCsvCell(row.email),
          escapeCsvCell(row.phone),
          escapeCsvCell(row.serviceInterest),
          escapeCsvCell(row.status),
          escapeCsvCell(row.message),
          escapeCsvCell(new Date(row.createdAt).toISOString()),
        ].join(",")
      );

      const csvBody = [header, ...lines].join("\r\n");
      return new NextResponse(csvBody, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="frl-inquiries.csv"',
        },
      });
    }

    const [items, totalResult, statusCounts] = await Promise.all([
      db
        .select()
        .from(inquiriesTable)
        .where(whereClause)
        .orderBy(desc(inquiriesTable.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(inquiriesTable)
        .where(whereClause),
      db
        .select({
          status: inquiriesTable.status,
          count: sql<number>`count(*)::int`,
        })
        .from(inquiriesTable)
        .groupBy(inquiriesTable.status),
    ]);

    const total = totalResult[0]?.count ?? 0;
    const countsByStatus: Record<string, number> = {
      All: 0,
      New: 0,
      Reviewed: 0,
      Replied: 0,
      Archived: 0,
    };

    for (const entry of statusCounts) {
      countsByStatus[entry.status] = entry.count;
      countsByStatus.All += entry.count;
    }

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      summary: countsByStatus,
    });
  } catch (error) {
    console.error("Failed to fetch inquiries:", error);
    return NextResponse.json(
      { error: "Unable to load inquiries from database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const fullName = sanitizeText(body.fullName, 120);
    const email = sanitizeText(body.email, 160).toLowerCase();
    const phone = sanitizeText(body.phone, 40);
    const serviceInterest = sanitizeText(body.serviceInterest, 120);
    const message = sanitizeText(body.message, 2500);

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Please provide your full name." },
        { status: 400 }
      );
    }
    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (phone.length < 6) {
      return NextResponse.json(
        { error: "Please enter a valid contact phone number." },
        { status: 400 }
      );
    }
    if (serviceInterest.length < 2) {
      return NextResponse.json(
        { error: "Please select the service you require." },
        { status: 400 }
      );
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please provide a brief overview of your project (at least 10 characters)." },
        { status: 400 }
      );
    }

    let created = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const ticketCode = await generateNextTicketCode(attempt);
      try {
        const inserted = await db
          .insert(inquiriesTable)
          .values({
            ticketCode,
            fullName,
            email,
            phone,
            serviceInterest,
            message,
            status: "New",
          })
          .returning();
        created = inserted[0];
        break;
      } catch (err: unknown) {
        const pgCode =
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code?: unknown }).code)
            : "";
        if (pgCode === "23505" && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    if (!created) {
      return NextResponse.json(
        { error: "Could not allocate an inquiry ticket. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        inquiry: {
          id: created.id,
          ticketCode: created.ticketCode,
          status: created.status,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create inquiry:", error);
    return NextResponse.json(
      { error: "Unable to submit your inquiry right now. Please try again." },
      { status: 500 }
    );
  }
}
