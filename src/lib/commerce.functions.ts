import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { orderInput, orderCredentials } from "./order-rules";
import type { Category, Product } from "@/data/catalog";
import type { Json } from "@/integrations/supabase/types";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];

  if (!key || !url) throw new Error("Catálogo no disponible");

  const client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);

        if (h.get("Authorization") === `Bearer ${key}` && key.startsWith("sb_")) {
          h.delete("Authorization");
        }

        h.set("apikey", key);

        return fetch(input, { ...init, headers: h });
      },
    },
  });

  const [cats, products] = await Promise.all([
    client.from("categories").select("*").order("position"),
    client.from("products").select("*").order("position"),
  ]);

  if (cats.error || products.error) {
    throw new Error("No se pudo cargar el catálogo");
  }

  const mapped = (products.data ?? []).map((row) => ({
    ...row.details,
    id: row.id,
    name: row.name,
    desc: row.description,
    price: row.price,
    active: row.active,
    ...(row.image ? { img: row.image } : {}),
    categoryId: row.category_id,
  })) as (Product & { categoryId: string })[];

  return {
    categories: (cats.data ?? [])
      .filter((c) => c.id !== "adicionales")
      .map((c) => ({
        ...c,
        products: mapped.filter((p) => p.categoryId === c.id),
      })) as Category[],
    extras: mapped.filter((p) => p.categoryId === "adicionales"),
  };
});

async function hashToken(token: string) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );

  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}

type OrderFailureStage =
  | "products-query"
  | "item-validation"
  | "order-rpc"
  | "order-number-query";

function safeErrorDetails(error: unknown, privateValues: string[]) {
  const errorRecord =
    typeof error === "object" && error !== null
      ? (error as Record<string, unknown>)
      : {};

  const raw =
    error instanceof Error
      ? error.message
      : typeof errorRecord["message"] === "string"
        ? errorRecord["message"]
        : String(error);

  const message = privateValues
    .filter((value) => value.length > 0)
    .reduce((safe, value) => safe.split(value).join("[redacted]"), raw);

  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : undefined;

  return {
    name: error instanceof Error ? error.name : "UnknownError",
    ...(code ? { code } : {}),
    message,
  };
}

function orderFailureMessage(stage: OrderFailureStage) {
  switch (stage) {
    case "products-query":
      return "ORDER_PRODUCTS_QUERY: No se pudo verificar la disponibilidad del pedido.";

    case "item-validation":
      return "ORDER_ITEM_VALIDATION: Uno de los productos o adicionales ya no está disponible.";

    case "order-rpc":
      return "ORDER_RPC: No se pudo guardar el pedido. Intenta nuevamente.";

    case "order-number-query":
      return "ORDER_CONFIRMATION_QUERY: El pedido se guardó, pero no se pudo confirmar su número.";
  }
}

export const saveOrder = createServerFn({ method: "POST" })
  .inputValidator((input) => {
    const parsed = orderInput.safeParse(input);

    if (!parsed.success) {
      console.warn("[order-save] validation failed", {
        stage: "input-validation",
        issues: parsed.error.issues.map(({ code, path }) => ({
          code,
          field: path.join("."),
        })),
      });

      throw new Error(
        "ORDER_VALIDATION: Revisa los datos obligatorios del pedido."
      );
    }

    return parsed.data;
  })
  .handler(async ({ data }) => {
    const privateValues = [
      data.name,
      data.phone,
      data.address,
      data.neighborhood,
      data.token,
    ];

    let stage: OrderFailureStage = "products-query";

    try {
      const { supabaseAdmin } = await import(
        "@/integrations/supabase/client.server"
      );

      const { data: rows, error } = await supabaseAdmin
        .from("products")
        .select("*")
        .eq("active", true)
        .eq("deleted", false);

      if (error) throw error;
      if (!rows) throw new Error("La consulta no devolvió datos");

      stage = "item-validation";

      const items = data.items.map((item) => {
        const p = rows.find((r) => r.id === item.productId);

        if (!p) throw new Error("Un producto ya no está disponible");

        const details = p.details as {
          variants?: { label: string; price: number }[];
          ingredients?: string[];
        };

        const variant = item.variantLabel
          ? details.variants?.find((v) => v.label === item.variantLabel)
          : undefined;

        if (item.variantLabel && !variant) {
          throw new Error("Variante no disponible");
        }

        if (
          (item.removed ?? []).some(
            (r) => !details.ingredients?.includes(r)
          )
        ) {
          throw new Error("Ingrediente inválido");
        }

        const toppings = (item.toppings ?? []).map((t) => {
          const extra = rows.find(
            (r) => r.id === t.id && r.category_id === "adicionales"
          );

          if (!extra) throw new Error("Adicional no disponible");

          return {
            id: extra.id,
            name: extra.name,
            price: extra.price,
            qty: t.qty,
          };
        });

        const basePrice = variant?.price ?? p.price;

        return {
          ...item,
          name: p.name,
          basePrice,
          unitPrice:
            basePrice +
            toppings.reduce((s, t) => s + t.price * t.qty, 0),
          toppings,
        };
      });

      const subtotal = items.reduce(
        (s, i) => s + i.unitPrice * i.qty,
        0
      );

      stage = "order-rpc";

      const {
        data: id,
        error: saveError,
      } = await supabaseAdmin.rpc("save_guest_order", {
        payload: {
          request_id: data.requestId,
          token_hash: await hashToken(data.token),
          customer_name: data.name,
          phone: data.phone,
          delivery: data.delivery,
          address: data.address,
          neighborhood: data.neighborhood,
          payment: data.payment,
          subtotal,
        },
        items: items as Json,
      });

      if (saveError) throw saveError;
      if (!id) {
        throw new Error("El RPC no devolvió el identificador del pedido");
      }

      stage = "order-number-query";

      try {
        const {
          data: saved,
          error: orderNumberError,
        } = await supabaseAdmin
          .from("orders")
          .select("order_number")
          .eq("id", id)
          .single();

        if (orderNumberError) throw orderNumberError;

        return {
          id,
          orderNumber: saved?.order_number ?? null,
          items,
          subtotal,
        };
      } catch (error) {
        console.warn(
          "[order-save] order registered but order-number lookup failed",
          {
            stage,
            ...safeErrorDetails(error, privateValues),
          }
        );

        return {
          id,
          orderNumber: null,
          items,
          subtotal,
        };
      }
    } catch (error) {
      console.error("[order-save] failed", {
        stage,
        ...safeErrorDetails(error, privateValues),
      });

      throw new Error(orderFailureMessage(stage));
    }
  });

export const getOrder = createServerFn({ method: "POST" })
  .inputValidator(orderCredentials)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const {
      data: order,
      error,
    } = await supabaseAdmin
      .from("orders")
      .select("id,order_number,status,subtotal,created_at")
      .eq("id", data.id)
      .eq("token_hash", await hashToken(data.token))
      .maybeSingle();

    if (error || !order) {
      throw new Error("Pedido no encontrado");
    }

    const { data: request } = await supabaseAdmin
      .from("cancellation_requests")
      .select("status,reason")
      .eq("order_id", order.id)
      .maybeSingle();

    return { ...order, request };
  });

export const cancelOrder = createServerFn({ method: "POST" })
  .inputValidator(
    orderCredentials.extend({
      reason: z.string().trim().min(3).max(500),
    })
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const { error } = await supabaseAdmin.rpc("request_cancellation", {
      oid: data.id,
      secret_hash: await hashToken(data.token),
      why: data.reason,
    });

    if (error) {
      throw new Error(
        "Solo se puede solicitar la cancelación de un pedido pendiente."
      );
    }

    return { ok: true };
  });

export const getAdminData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // 1. Verificar el rol usando la sesión autenticada del usuario.
    const {
      data: allowed,
      error: roleError,
    } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });

    if (roleError) {
      console.error("[admin-data] Error verificando rol:", {
        code: roleError.code,
        message: roleError.message,
        details: roleError.details,
        hint: roleError.hint,
      });

      throw new Error(
        "No se pudo verificar el permiso de administrador."
      );
    }

    if (!allowed) {
      throw new Error(
        "Tu cuenta aún no tiene autorización de administrador."
      );
    }

    // 2. Consultar los datos administrativos después de validar el rol.
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    const [products, categories, orders, items, requests] =
      await Promise.all([
        supabaseAdmin
          .from("products")
          .select("*")
          .eq("deleted", false)
          .order("position"),

        supabaseAdmin
          .from("categories")
          .select("*")
          .order("position"),

        supabaseAdmin
          .from("orders")
          .select(
            "id,order_number,customer_name,phone,delivery,address,neighborhood,payment,subtotal,status,created_at"
          )
          .order("created_at", { ascending: false }),

        supabaseAdmin.from("order_items").select("*"),

        supabaseAdmin.from("cancellation_requests").select("*"),
      ]);

    const failures = [
      { table: "products", error: products.error },
      { table: "categories", error: categories.error },
      { table: "orders", error: orders.error },
      { table: "order_items", error: items.error },
      { table: "cancellation_requests", error: requests.error },
    ].filter((result) => result.error !== null);

    if (failures.length > 0) {
      console.error(
        "[admin-data] Fallaron consultas:",
        failures.map(({ table, error }) => ({
          table,
          code: error?.code,
          message: error?.message,
          details: error?.details,
          hint: error?.hint,
        }))
      );

      throw new Error("No se pudo cargar la administración");
    }

    return {
      products: products.data ?? [],
      categories: categories.data ?? [],
      orders: orders.data ?? [],
      items: items.data ?? [],
      requests: requests.data ?? [],
    };
  });