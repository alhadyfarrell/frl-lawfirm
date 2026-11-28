import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const companyProfileTable = pgTable("companyprofile", {
  id: serial("id").primaryKey(),
  companyName: text("companyname").notNull(),
  tagline: text("tagline").notNull(),
  heroHeadline: text("heroheadline").notNull(),
  heroIntro: text("herointro").notNull(),
  heroCtaText: text("heroctatext").notNull(),
  aboutHeading: text("aboutheading").notNull(),
  aboutIntro: text("aboutintro").notNull(),
  aboutCapability: text("aboutcapability").notNull(),
  registeredAddress: text("registeredaddress").notNull(),
  registrationNumber: text("registrationnumber").notNull(),
  contactEmail: text("contactemail").notNull(),
  contactPhone: text("contactphone").notNull(),
  officeHours: text("officehours").notNull(),
  updatedAt: timestamp("updatedat").defaultNow().notNull(),
});

export const servicesTable = pgTable("services", {
  id: serial("id").primaryKey(),
  sortOrder: integer("sortorder").notNull().unique(),
  title: text("title").notNull(),
  categoryTag: text("categorytag").notNull(),
  summary: text("summary").notNull(),
  highlights: text("highlights").notNull(),
  iconKey: text("iconkey").notNull(),
  isActive: boolean("isactive").default(true).notNull(),
});

export const advantagesTable = pgTable("advantages", {
  id: serial("id").primaryKey(),
  sortOrder: integer("sortorder").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  metricLabel: text("metriclabel").notNull(),
  iconKey: text("iconkey").notNull(),
});

export const inquiriesTable = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  ticketCode: text("ticketcode").notNull().unique(),
  fullName: text("fullname").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  serviceInterest: text("serviceinterest").notNull(),
  message: text("message").notNull(),
  status: text("status").default("New").notNull(),
  createdAt: timestamp("createdat").defaultNow().notNull(),
});

export type CompanyProfile = typeof companyProfileTable.$inferSelect;
export type ServiceItem = typeof servicesTable.$inferSelect;
export type AdvantageItem = typeof advantagesTable.$inferSelect;
export type InquiryItem = typeof inquiriesTable.$inferSelect;
