import { pgTable, foreignKey, unique, pgPolicy, check, uuid, text, timestamp, boolean, integer, jsonb, serial, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const appRole = pgEnum("app_role", ['admin'])


export const cancellationRequests = pgTable("cancellation_requests", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	reason: text().notNull(),
	status: text().default('pendiente').notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
		columns: [table.orderId],
		foreignColumns: [orders.id],
		name: "cancellation_requests_order_id_fkey"
	}),
	unique("cancellation_requests_order_id_key").on(table.orderId),
	pgPolicy("admin_requests", { as: "permissive", for: "select", to: ["authenticated"], using: sql`has_role(auth.uid(), 'admin'::app_role)` }),
	check("cancellation_requests_status_check", sql`status = ANY (ARRAY['pendiente'::text, 'aceptada'::text, 'rechazada'::text])`),
]);

export const categories = pgTable("categories", {
	id: text().primaryKey().notNull(),
	num: text().notNull(),
	title: text().notNull(),
	sub: text().default(').notNull(),
		kind: text().notNull(),
		dark: boolean().default(false).notNull(),
		position: integer().default(0).notNull(),
	}, (table) => [
	pgPolicy("admin_categories", { as: "permissive", for: "all", to: ["authenticated"], using: sql`has_role(auth.uid(), 'admin'::app_role)`, withCheck: sql`has_role(auth.uid(), 'admin'::app_role)` }),
	pgPolicy("public_categories", { as: "permissive", for: "select", to: ["public"] }),
]);

export const orderItems = pgTable("order_items", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	orderId: uuid("order_id").notNull(),
	productId: text("product_id").notNull(),
	details: jsonb().notNull(),
}, (table) => [
	foreignKey({
		columns: [table.orderId],
		foreignColumns: [orders.id],
		name: "order_items_order_id_fkey"
	}),
	pgPolicy("admin_items", { as: "permissive", for: "select", to: ["authenticated"], using: sql`has_role(auth.uid(), 'admin'::app_role)` }),
]);

export const orders = pgTable("orders", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	requestId: uuid("request_id").notNull(),
	customerName: text("customer_name").notNull(),
	phone: text().notNull(),
	delivery: text().notNull(),
	address: text().default(').notNull(),
		neighborhood: text().default(').notNull(),
		payment: text().notNull(),
		subtotal: integer().notNull(),
		status: text().default('pendiente').notNull(),
		tokenHash: text("token_hash").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
		orderNumber: serial("order_number").notNull(),
	}, (table) => [
	unique("orders_request_id_key").on(table.requestId),
	unique("orders_order_number_key").on(table.orderNumber),
	pgPolicy("admin_orders", { as: "permissive", for: "all", to: ["authenticated"], using: sql`has_role(auth.uid(), 'admin'::app_role)`, withCheck: sql`has_role(auth.uid(), 'admin'::app_role)` }),
	check("orders_delivery_check", sql`delivery = ANY (ARRAY['domicilio'::text, 'recogida'::text])`),
	check("orders_status_check", sql`status = ANY (ARRAY['pendiente'::text, 'en preparaciÃ³n'::text, 'entregado'::text, 'cancelado'::text])`),
	check("orders_subtotal_check", sql`subtotal >= 0`),
]);

export const products = pgTable("products", {
	id: text().primaryKey().notNull(),
	categoryId: text("category_id").notNull(),
	name: text().notNull(),
	description: text().default(').notNull(),
		price: integer().notNull(),
		image: text(),
		active: boolean().default(true).notNull(),
		deleted: boolean().default(false).notNull(),
		position: integer().default(0).notNull(),
		details: jsonb().default({}).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	}, (table) => [
	foreignKey({
		columns: [table.categoryId],
		foreignColumns: [categories.id],
		name: "products_category_id_fkey"
	}),
	pgPolicy("admin_products", { as: "permissive", for: "all", to: ["authenticated"], using: sql`has_role(auth.uid(), 'admin'::app_role)`, withCheck: sql`has_role(auth.uid(), 'admin'::app_role)` }),
	pgPolicy("visible_products", { as: "permissive", for: "select", to: ["public"] }),
	check("products_price_check", sql`price >= 0`),
]);

export const profiles = pgTable("profiles", {
	id: uuid().primaryKey().notNull(),
	displayName: text("display_name").default(').notNull(),
		avatarUrl: text("avatar_url").default(').notNull(),
	}, (table) => [
	foreignKey({
		columns: [table.id],
		foreignColumns: [users.id],
		name: "profiles_id_fkey"
	}).onDelete("cascade"),
	pgPolicy("own_profile", { as: "permissive", for: "all", to: ["authenticated"], using: sql`(id = auth.uid())`, withCheck: sql`(id = auth.uid())` }),
]);

export const userRoles = pgTable("user_roles", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	role: appRole().notNull(),
}, (table) => [
	foreignKey({
		columns: [table.userId],
		foreignColumns: [users.id],
		name: "user_roles_user_id_fkey"
	}).onDelete("cascade"),
	unique("user_roles_user_id_role_key").on(table.userId, table.role),
	pgPolicy("own_role", { as: "permissive", for: "select", to: ["authenticated"], using: sql`(user_id = auth.uid())` }),
]);
