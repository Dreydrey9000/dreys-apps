import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const surprisePlans = mysqlTable("surprise_plans", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  shareId: varchar("shareId", { length: 32 }).notNull().unique(),
  friendName: varchar("friendName", { length: 128 }).notNull(),
  // v1: single personality type (kept for backward compat)
  personalityType: varchar("personalityType", { length: 64 }).notNull(),
  // v2: multi-select personality types stored as JSON array string
  personalityTypes: text("personalityTypes"),
  fakeDestination: varchar("fakeDestination", { length: 256 }).notNull(),
  realDestination: varchar("realDestination", { length: 256 }).notNull(),
  // v1: preset event type id
  eventType: varchar("eventType", { length: 64 }).notNull(),
  // v2: free-form event description or URL
  eventUrl: text("eventUrl"),
  eventDescription: text("eventDescription"),
  // v2: VARK learning style
  varkStyle: varchar("varkStyle", { length: 16 }),
  // v2: difficulty rating
  difficultyRating: varchar("difficultyRating", { length: 16 }),
  // v2: situation context (what's already been said, constraints)
  situationContext: text("situationContext"),
  coverStory: text("coverStory").notNull(),
  executionPlan: text("executionPlan").notNull(),
  revealScript: text("revealScript").notNull(),
  // v2: structured JSON for visual diagram
  executionSteps: text("executionSteps"),
  isPublic: boolean("isPublic").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SurprisePlan = typeof surprisePlans.$inferSelect;
export type InsertSurprisePlan = typeof surprisePlans.$inferInsert;

export const galleryOutcomes = mysqlTable("gallery_outcomes", {
  id: int("id").autoincrement().primaryKey(),
  planId: int("planId").notNull(),
  submitterName: varchar("submitterName", { length: 128 }).notNull(),
  successRating: int("successRating").notNull(), // 1-5
  outcomeStory: text("outcomeStory").notNull(),
  reactionEmoji: varchar("reactionEmoji", { length: 8 }).default("🎉").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type GalleryOutcome = typeof galleryOutcomes.$inferSelect;
export type InsertGalleryOutcome = typeof galleryOutcomes.$inferInsert;
