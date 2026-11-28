import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { companyProfileTable } from "@/db/schema";
import { getSiteData } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/admin-auth";

function cleanField(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export async function GET() {
  try {
    const siteData = await getSiteData();
    return NextResponse.json(siteData);
  } catch (error) {
    console.error("Failed to load company data:", error);
    return NextResponse.json(
      { error: "Unable to load company profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const siteData = await getSiteData();
    const current = siteData.profile;

    const companyName = cleanField(body.companyName, 140) || current.companyName;
    const tagline = cleanField(body.tagline, 180) || current.tagline;
    const heroHeadline = cleanField(body.heroHeadline, 200) || current.heroHeadline;
    const heroIntro = cleanField(body.heroIntro, 600) || current.heroIntro;
    const heroCtaText = cleanField(body.heroCtaText, 80) || current.heroCtaText;
    const aboutHeading = cleanField(body.aboutHeading, 200) || current.aboutHeading;
    const aboutIntro = cleanField(body.aboutIntro, 1000) || current.aboutIntro;
    const aboutCapability = cleanField(body.aboutCapability, 1000) || current.aboutCapability;
    const registeredAddress = cleanField(body.registeredAddress, 300) || current.registeredAddress;
    const registrationNumber = cleanField(body.registrationNumber, 120) || current.registrationNumber;
    const contactEmail = cleanField(body.contactEmail, 160) || current.contactEmail;
    const contactPhone = cleanField(body.contactPhone, 60) || current.contactPhone;
    const officeHours = cleanField(body.officeHours, 120) || current.officeHours;

    const updated = await db
      .update(companyProfileTable)
      .set({
        companyName,
        tagline,
        heroHeadline,
        heroIntro,
        heroCtaText,
        aboutHeading,
        aboutIntro,
        aboutCapability,
        registeredAddress,
        registrationNumber,
        contactEmail,
        contactPhone,
        officeHours,
        updatedAt: new Date(),
      })
      .where(eq(companyProfileTable.id, current.id))
      .returning();

    revalidatePath("/");

    return NextResponse.json({ profile: updated[0] });
  } catch (error) {
    console.error("Failed to update company profile:", error);
    return NextResponse.json(
      { error: "Unable to save company profile." },
      { status: 500 }
    );
  }
}
