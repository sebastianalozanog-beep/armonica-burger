import { describe, expect, it } from "vitest";
import { catalog, extras, DELIVERY_FEES, PAYMENT_METHODS, WHATSAPP_NUMBER, INSTAGRAM_URL, MAPS_URL } from "@/data/catalog";

const products = catalog.flatMap((c) => c.products);
const byId = (id: string) => products.find((p) => p.id === id);

describe("catálogo Armónica Burguer", () => {
  it("dirige los pedidos al WhatsApp indicado", () => {
    expect(WHATSAPP_NUMBER).toBe("573102998398");
  });

  it("conserva el destino exacto de Instagram", () => {
    expect(INSTAGRAM_URL).toBe("https://www.instagram.com/armonicaburguer?stkn=MWZ6NGp0MjBsZGU0OA==");
  });

  it("usa el destino exacto de navegación de Google Maps", () => {
    expect(MAPS_URL).toBe("https://www.google.com/maps/dir/?api=1&destination=4.4365064%2C-75.2038233");
  });

  it("tiene los precios oficiales de las hamburguesas", () => {
    expect(byId("clasica")?.price).toBe(20000);
    expect(byId("dorada")?.price).toBe(23000);
    expect(byId("tropico")?.price).toBe(23000);
    expect(byId("soprana")?.price).toBe(25000);
    expect(byId("oliva")?.price).toBe(25000);
    expect(byId("tradicional")?.price).toBe(28000);
    expect(byId("brutal")?.price).toBe(28000);
  });

  it("la Carnívora es un solo producto con variante triple a $33.000", () => {
    const carnivora = byId("carnivora");
    expect(carnivora?.price).toBe(28000);
    expect(carnivora?.variants).toHaveLength(2);
    expect(carnivora?.variants?.find((v) => v.id === "triple")?.price).toBe(33000);
    // No existe un producto independiente llamado "triple carne"
    expect(products.filter((p) => p.name.includes("TRIPLE"))).toHaveLength(0);
  });

  it("tiene los precios oficiales de desgranados, patacones y perritos", () => {
    expect(byId("desgranado-clasico")?.price).toBe(15000);
    expect(byId("nativo")?.price).toBe(25000);
    expect(byId("salvaje")?.price).toBe(28000);
    expect(byId("armonico")?.price).toBe(38000);
    expect(byId("supremo")?.price).toBe(26000);
    expect(byId("picante")?.price).toBe(26000);
    expect(byId("perrito-clasico")?.price).toBe(11000);
  });

  it("conserva los precios de los cinco toppings existentes", () => {
    expect(extras.map(e=>[e.id,e.price])).toEqual([
      ['extra-jalapeno',2000],['extra-maiz',2000],['extra-madurito',2000],['extra-tocineta',3000],['extra-birria',6000],
    ]);
  });

  it("no inventa tarifas de domicilio ni datos de pago", () => {
    expect(Object.keys(DELIVERY_FEES)).toHaveLength(0);
    expect(PAYMENT_METHODS).toEqual([
      "Efectivo",
      "Nequi",
      "Llave",
      "Transferencia bancaria",
    ]);
  });

  it("todos los productos tienen id único", () => {
    const ids = products.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
