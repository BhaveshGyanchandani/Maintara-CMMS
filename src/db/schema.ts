import { sql } from "drizzle-orm";
import { bigint, boolean, check,date, integer, pgEnum, pgTable, serial, text, timestamp, unique, uniqueIndex } from "drizzle-orm/pg-core";

const at = (name: string) => timestamp(name, { withTimezone: true }).notNull().defaultNow();

// ---- Sign-in tables, in the shape Better Auth expects ----
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: at("created_at"),
  updatedAt: at("updated_at"),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: at("created_at"),
  updatedAt: at("updated_at"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: at("created_at"),
  updatedAt: at("updated_at"),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: at("created_at"),
  updatedAt: at("updated_at"),
});

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

// ---- Maintenance data ----
export const role = pgEnum("role", ["admin", "manager", "technician", "viewer"]);
export const level = pgEnum("level", ["low", "medium", "high"]);
export const assetStatus = pgEnum("asset_status", ["running", "down"]);
export const orderStatus = pgEnum("order_status", ["open", "in_progress", "done"]);
export const inviteKind = pgEnum("invite_kind", ["invite", "reset"]);

export const organisations = pgTable("organisations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  timezone: text("timezone").notNull(),
  lastWorkOrder: integer("last_work_order").notNull().default(1000),
});

const org = () => integer("organisation_id").notNull().references(() => organisations.id);

export const memberships = pgTable("memberships", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  organisationId: org(),
  role: role("role").notNull(),
  active: boolean("active").notNull().default(true),
});

export const invites = pgTable("invites", {
  id: serial("id").primaryKey(),
  organisationId: org(),
  kind: inviteKind("kind").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  email: text("email").notNull(),
  role: role("role").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: at("created_at"),
});

export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  organisationId: org(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  criticality: level("criticality").notNull(),
  status: assetStatus("status").notNull().default("running"),
}, (t) => [unique().on(t.organisationId, t.code)]);

export const schedules = pgTable("schedules", {
  id: serial("id").primaryKey(),
  organisationId: org(),
  assetId: integer("asset_id").notNull().references(() => assets.id),
  task: text("task").notNull(),
  everyDays: integer("every_days").notNull(),
  nextDue: date("next_due").notNull(),
}, (t) => [check("every_days_positive", sql`${t.everyDays} > 0`)]);

export const workOrders = pgTable("work_orders", {
  id: serial("id").primaryKey(),
  organisationId: org(),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  assetId: integer("asset_id").notNull().references(() => assets.id),
  priority: level("priority").notNull(),
  status: orderStatus("status").notNull().default("open"),
  due: date("due").notNull(),
  assigneeId: text("assignee_id").references(() => user.id),
  createdById: text("created_by_id").notNull().references(() => user.id),
  scheduleId: integer("schedule_id").references(() => schedules.id),
  scheduleAdvanced: boolean("schedule_advanced").notNull().default(false),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: at("created_at"),
}, (t) => [
  unique().on(t.organisationId, t.number),
  // At most one outstanding order per schedule.
  uniqueIndex("one_open_order_per_schedule").on(t.scheduleId).where(sql`${t.scheduleAdvanced} = false`),
]);

export const workOrderEvents = pgTable("work_order_events", {
  id: serial("id").primaryKey(),
  workOrderId: integer("work_order_id").notNull().references(() => workOrders.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id),
  kind: text("kind").notNull(),
  detail: text("detail").notNull(),
  createdAt: at("created_at"),
});

export const parts = pgTable("parts", {
  id: serial("id").primaryKey(),
  organisationId: org(),
  name: text("name").notNull(),
  stock: integer("stock").notNull().default(0),
  reorderAt: integer("reorder_at").notNull().default(0),
}, (t) => [check("stock_not_negative", sql`${t.stock} >= 0`)]);

export const stockMovements = pgTable("stock_movements", {
  id: serial("id").primaryKey(),
  partId: integer("part_id").notNull().references(() => parts.id),
  workOrderId: integer("work_order_id").references(() => workOrders.id),
  userId: text("user_id").notNull().references(() => user.id),
  change: integer("change").notNull(),
  createdAt: at("created_at"),
});
