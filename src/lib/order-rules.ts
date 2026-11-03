import { z } from "zod";
import { PAYMENT_METHODS } from "@/data/catalog";

export const orderInput = z.object({
  requestId: z.string().uuid(), token: z.string().min(40).max(100),
  name: z.string().trim().min(1).max(120), phone: z.string().trim().min(7).max(30),
  delivery: z.enum(["domicilio", "recogida"]), address: z.string().max(250), neighborhood: z.string().max(120),
  payment: z.enum(PAYMENT_METHODS),
  items: z.array(z.object({ productId: z.string().max(100), variantLabel: z.string().optional(), qty: z.number().int().min(1).max(99), removed: z.array(z.string()).max(30).optional(), toppings: z.array(z.object({id: z.string(), qty: z.number().int().min(1).max(99)})).max(20).optional() })).min(1).max(100),
}).refine(v => v.delivery !== "domicilio" || (v.address.trim().length > 0 && v.neighborhood.trim().length > 0), "Completa dirección y barrio");
export const orderCredentials = z.object({ id: z.string().uuid(), token: z.string().min(40).max(100) });
export const canCancel = (status: string) => status === "pendiente";

/** Número visible del pedido: #A0001, #A0002, ... */
export const formatOrderNumber = (n: number) => `#A${String(n).padStart(4, "0")}`;