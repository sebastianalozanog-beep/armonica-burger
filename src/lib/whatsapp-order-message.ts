import { formatPrice, type PaymentMethod } from "@/data/catalog";
import { formatOrderNumber } from "@/lib/order-rules";

export type WhatsAppOrderItem = {
  name: string;
  variantLabel?: string | undefined;
  qty: number;
  basePrice: number;
  unitPrice: number;
  removed?: string[] | undefined;
  toppings?: { name: string; price: number; qty: number }[] | undefined;
};

export type WhatsAppOrderDetails = {
  orderNumber?: number | null;
  name: string;
  phone: string;
  delivery: "domicilio" | "recogida";
  address: string;
  neighborhood: string;
  payment: PaymentMethod;
  items: WhatsAppOrderItem[];
  subtotal: number;
  deliveryFee: number | null;
};

export function buildWhatsAppMessage(order: WhatsAppOrderDetails): string {
  const lines = ["🍔 *ARMÓNICA BURGER*"];
  if (order.orderNumber != null) lines.push(`Pedido ${formatOrderNumber(order.orderNumber)}`);

  lines.push("", "━━━━━━━━━━━━━━━━", "*DATOS DEL CLIENTE*", `Nombre: ${order.name}`, `Teléfono: ${order.phone}`);
  lines.push(`Entrega: ${order.delivery === "domicilio" ? "Domicilio" : "Recogida en el local"}`);

  if (order.delivery === "domicilio") {
    lines.push(`Dirección: ${order.address}`, `Barrio: ${order.neighborhood}`);
  }

  lines.push(`Pago: ${order.payment}`, "", "━━━━━━━━━━━━━━━━", "*PRODUCTOS*");

  for (const item of order.items) {
    const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
    lines.push(`• ${item.qty} × ${item.name}${variant} — ${formatPrice(item.basePrice * item.qty)}`);
    if (item.removed?.length) lines.push(`  Sin: ${item.removed.join(", ")}`);

    for (const topping of item.toppings ?? []) {
      const toppingQty = topping.qty * item.qty;
      lines.push(`  + ${toppingQty} × ${topping.name} — ${formatPrice(topping.price * toppingQty)}`);
    }
  }

  lines.push("", "━━━━━━━━━━━━━━━━", `Subtotal productos: ${formatPrice(order.subtotal)}`);
  if (order.delivery === "domicilio") {
    lines.push(order.deliveryFee == null
      ? "Domicilio: por confirmar con el negocio"
      : `Domicilio: ${formatPrice(order.deliveryFee)}`);
  }

  const total = order.subtotal + (order.delivery === "domicilio" ? order.deliveryFee ?? 0 : 0);
  lines.push(order.delivery === "domicilio" && order.deliveryFee == null
    ? `*TOTAL: ${formatPrice(total)} + domicilio por confirmar*`
    : `*TOTAL: ${formatPrice(total)}*`);

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string, whatsappNumber: string): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
