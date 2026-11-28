import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { inquiriesTable } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const ALLOWED_STATUSES = new Set(["New", "Reviewed", "Replied", "Archived"]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const inquiryId = Number.parseInt(id, 10);
    if (Number.isNaN(inquiryId) || inquiryId <= 0) {
      return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
    }

    const body = (await request.json()) as { status?: unknown };
    const status = typeof body.status === "string" ? body.status.trim() : "";

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }

    const updated = await db
      .update(inquiriesTable)
      .set({ status })
      .where(eq(inquiriesTable.id, inquiryId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ item: updated[0] });
  } catch (error) {
    console.error("Failed to update inquiry:", error);
    return NextResponse.json({ error: "Failed to update inquiry." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const inquiryId = Number.parseInt(id, 10);
    if (Number.isNaN(inquiryId) || inquiryId <= 0) {
      return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
    }

    const deleted = await db
      .delete(inquiriesTable)
      .where(eq(inquiriesTable.id, inquiryId))
      .returning({ id: inquiriesTable.id });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted[0].id });
  } catch (error) {
    console.error("Failed to delete inquiry:", error);
    return NextResponse.json({ error: "Failed to delete inquiry." }, { status: 500 });
  }
}
