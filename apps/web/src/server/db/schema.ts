import { index, integer, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";

// phone_enc and address_enc are AES-GCM blobs (src/server/crypto); never store them in the clear.
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    number: text("number").notNull().unique(),
    userEmail: text("user_email").notNull(),
    userName: text("user_name").notNull(),
    phoneEnc: text("phone_enc").notNull(),
    addressEnc: text("address_enc").notNull(),
    note: text("note").notNull().default(""),
    bikeConfigId: text("bike_config_id"),
    bikePaint: text("bike_paint"),
    status: text("status").notNull().default("new"),
    quotePaise: integer("quote_paise"),
    clientNote: text("client_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("orders_user_email_idx").on(t.userEmail), index("orders_status_created_idx").on(t.status, t.createdAt)],
);

export const orderLines = pgTable(
  "order_lines",
  {
    id: serial("id").primaryKey(), // lines come back in the order they were saved
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    partNo: text("part_no").notNull(),
    partName: text("part_name").notNull(),
    qty: integer("qty").notNull(),
    fit: text("fit").notNull(),
  },
  (t) => [index("order_lines_order_idx").on(t.orderId)],
);
