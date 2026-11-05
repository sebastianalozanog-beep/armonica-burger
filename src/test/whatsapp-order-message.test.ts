import { describe, expect, it } from "vitest";
import { PAYMENT_METHODS, formatPrice } from "@/data/catalog";
import { buildWhatsAppMessage, buildWhatsAppUrl, type WhatsAppOrderDetails } from "@/lib/whatsapp-order-message";

const order = (overrides: Partial<WhatsAppOrderDetails> = {}): WhatsAppOrderDetails => ({
  orderNumber: 12,
  name: "Sebas",
  phone: "300 123 4567",
  delivery: "domicilio",
  address: "Calle 10 # 5-20",
  neighborhood: "La Pola",
  payment: "Efectivo",
  items: [{ name: "CLÁSICA", qty: 1, basePrice: 29000, unitPrice: 29000 }],
  subtotal: 29000,
  deliveryFee: 5000,
  ...overrides,
});

describe("mensaje de confirmación de WhatsApp", () => {
  it("organiza un pedido a domicilio, muestra el identificador disponible y suma domicilio", () => {
    const message = buildWhatsAppMessage(order());

    expect(message).toContain("🍔 *ARMÓNICA BURGER*");
    expect(message).toContain("Pedido #A0012");
    expect(message).toContain("Nombre: Sebas");
    expect(message).toContain("Teléfono: 300 123 4567");
    expect(message).toContain("Entrega: Domicilio");
    expect(message).toContain("Dirección: Calle 10 # 5-20");
    expect(message).toContain("Barrio: La Pola");
    expect(message).toContain(`Subtotal productos: ${formatPrice(29000)}`);
    expect(message).toContain(`Domicilio: ${formatPrice(5000)}`);
    expect(message).toContain(`*TOTAL: ${formatPrice(34000)}*`);
  });

  it("no incluye dirección ni cobra domicilio al recoger en el local", () => {
    const message = buildWhatsAppMessage(order({ delivery: "recogida", address: "", neighborhood: "" }));

    expect(message).toContain("Entrega: Recogida en el local");
    expect(message).not.toContain("Dirección:");
    expect(message).not.toContain("Barrio:");
    expect(message).not.toContain("Domicilio:");
    expect(message).toContain(`*TOTAL: ${formatPrice(29000)}*`);
  });

  it("detalla varios productos, ingredientes retirados y complementos sin duplicar sus importes", () => {
    const message = buildWhatsAppMessage(order({
      items: [
        { name: "CLÁSICA", qty: 2, basePrice: 20000, unitPrice: 23000, removed: ["Pepinillos"], toppings: [{ name: "Tocineta extra", price: 3000, qty: 1 }] },
        { name: "LIMONADA", qty: 3, basePrice: 5000, unitPrice: 5000 },
      ],
      subtotal: 61000,
      deliveryFee: null,
    }));

    expect(message).toContain("• 2 × CLÁSICA — $40.000");
    expect(message).toContain("Sin: Pepinillos");
    expect(message).toContain("+ 2 × Tocineta extra — $6.000");
    expect(message).toContain("• 3 × LIMONADA — $15.000");
    expect(message).toContain(`Subtotal productos: ${formatPrice(61000)}`);
    expect(message).toContain(`*TOTAL: ${formatPrice(61000)} + domicilio por confirmar*`);
  });

  it("conserva los cuatro métodos de pago y omite el identificador cuando aún no existe", () => {
    for (const payment of PAYMENT_METHODS) {
      expect(buildWhatsAppMessage(order({ payment, orderNumber: null }))).toContain(`Pago: ${payment}`);
      expect(buildWhatsAppMessage(order({ payment, orderNumber: null }))).not.toContain("Pedido #A");
    }
  });

  it("codifica y recupera correctamente tildes y caracteres especiales en el enlace", () => {
    const message = buildWhatsAppMessage(order({ name: "José Niño", address: "Carrera 7 # 12-30" }));
    const url = buildWhatsAppUrl(message, "573000000000");
    const encodedText = new URL(url).searchParams.get("text");

    expect(url).toMatch(/^https:\/\/wa\.me\/573000000000\?/);
    expect(encodedText).toBe(message);
    expect(message).toContain("José Niño");
  });
});
