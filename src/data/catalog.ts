/**
 * Catálogo centralizado de Armónica Burguer.
 *
 * Única fuente de verdad para productos, precios, variantes y adicionales.
 * Preparado para migrarse a Supabase: cada entidad tiene `id` estable y los
 * precios son numéricos (centavos no aplican, COP sin decimales).
 *
 * Futuro panel admin: CRUD de productos, activar/desactivar (`active`),
 * tarifas de domicilio por barrio (`deliveryFees`) y gestión de pedidos.
 */
import clasica from "@/assets/Clasica.png.asset.json";
import tropico from "@/assets/Tropico.png.asset.json";
import soprana from "@/assets/Soprana.png.asset.json";

export const WHATSAPP_NUMBER = "573102998398";
export const INSTAGRAM_URL =
  "https://www.instagram.com/armonicaburguer?stkn=MWZ6NGp0MjBsZGU0OA==";
export const TIKTOK_URL = "https://www.tiktok.com/@armonica.burguer?_r=1&_t=ZS-99xpOeoXB5Q";
export const MAPS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=4.4365064%2C-75.2038233";
export const MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=4.4365064,-75.2038233&z=16&output=embed";

/**
 * Tarifa de domicilio por barrio. Aún no configurada por el restaurante:
 * se muestra como "por confirmar" y NUNCA se suma al total.
 * Cuando exista la tabla: { "Barrio": 5000, ... }
 */
export const DELIVERY_FEES: Record<string, number> = {};

export const PAYMENT_METHODS = [
  "Efectivo",
  "Nequi",
  "Llave",
  "Transferencia bancaria",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export type ProductVariant = {
  id: string;
  label: string;
  price: number;
};

export type Product = {
  id: string;
  name: string;
  desc: string;
  price: number;
  tag?: string;
  img?: string;
  featured?: boolean;
  note?: string;
  variants?: ProductVariant[];
  active: boolean;
};

export type Category = {
  id: string;
  num: string;
  title: string;
  sub: string;
  dark?: boolean;
  kind: string;
  products: Product[];
};

export function formatPrice(value: number): string {
  return `$${value.toLocaleString("es-CO")}`;
}

export const catalog: Category[] = [
  {
    id: "hamburguesas",
    num: "01",
    title: "HAMBURGUESAS",
    sub: "Todas vienen con papitas salteadas.",
    kind: "Hamburguesa",
    products: [
      {
        id: "clasica",
        name: "CLÁSICA",
        price: 20000,
        tag: "LA DE SIEMPRE",
        img: clasica.url,
        featured: true,
        active: true,
        desc: "Pan, blend de carne, queso, tocineta, vegetales, cebolla encurtida, salsas.",
      },
      {
        id: "dorada",
        name: "DORADA",
        price: 23000,
        tag: "FULL CRUNCH",
        active: true,
        desc: "Pan, blend de carne, aros de cebolla dorados, doble queso, tocineta, vegetales, salsas.",
      },
      {
        id: "tropico",
        name: "TROPICO",
        price: 23000,
        tag: "DULCE Y SALVAJE",
        img: tropico.url,
        active: true,
        desc: "Pan, blend de carne, jugosa piña glaseada en salsa de pimienta, queso, tocineta, vegetales, cebolla encurtida, salsas.",
      },
      {
        id: "soprana",
        name: "SOPRANA",
        price: 25000,
        tag: "FAVORITA DE LA CASA",
        img: soprana.url,
        featured: true,
        active: true,
        desc: "Pan, blend de carne, pecho de res en birria, queso, vegetales, cebolla encurtida, salsas.",
      },
      {
        id: "oliva",
        name: "OLIVA",
        price: 25000,
        tag: "DOBLE PROTEÍNA",
        active: true,
        desc: "Pan, blend de pollo apanado, pecho de res en birria, queso, tocineta, vegetales, cebolla encurtida, salsas.",
      },
      {
        id: "tradicional",
        name: "TRADICIONAL",
        price: 28000,
        active: true,
        desc: "Pan, blend de carne, pecho de res en birria, huevito frito, platanito maduro, queso, tocineta, vegetales, cebolla encurtida, salsas.",
      },
      {
        id: "brutal",
        name: "BRUTAL",
        price: 28000,
        tag: "SIN MODERACIÓN",
        active: true,
        desc: "Pan, blend de carne, costilla de cerdo ahumada, triple queso, tocineta, vegetales, cebolla encurtida, salsas.",
      },
      {
        id: "carnivora",
        name: "CARNÍVORA",
        price: 28000,
        active: true,
        desc: "Doble proteína mixta: blend de carne, blend de pollo apanado, tocineta...",
        variants: [
          { id: "doble", label: "Doble carne", price: 28000 },
          { id: "triple", label: "Triple carne", price: 33000 },
        ],
      },
    ],
  },
  {
    id: "desgranados",
    num: "02",
    title: "DESGRANADOS",
    sub: "Para comer solo. O para compartir. Tú verás.",
    dark: true,
    kind: "Desgranado",
    products: [
      {
        id: "desgranado-clasico",
        name: "CLÁSICO",
        price: 15000,
        active: true,
        desc: "Papitas salteadas, opción chorizo o salchicha, queso y salsas.",
      },
      {
        id: "nativo",
        name: "NATIVO",
        price: 25000,
        active: true,
        desc: "Papitas salteadas, opción chorizo o salchicha, pecho de res en birria, maíz tierno, madurito, tocineta, queso y salsas.",
      },
      {
        id: "salvaje",
        name: "SALVAJE",
        price: 28000,
        active: true,
        desc: "Papitas salteadas, opción chorizo o salchicha, costilla de cerdo ahumada, aros de cebolla, tocineta, queso y salsas.",
      },
      {
        id: "armonico",
        name: "ARMÓNICO",
        price: 38000,
        tag: "PARA DOS",
        active: true,
        desc: "Papitas salteadas, doble chorizo o salchicha, doble pecho de res en birria, costilla de cerdo ahumada, doble tocineta, maíz tierno, maduro, queso y salsas.",
      },
    ],
  },
  {
    id: "patacones",
    num: "03",
    title: "PATACONES",
    sub: "El plátano también juega en primera.",
    kind: "Patacón",
    products: [
      {
        id: "supremo",
        name: "SUPREMO",
        price: 26000,
        active: true,
        desc: "Patacona, pecho de res en birria, maíz tierno, queso, tocineta, rípido.",
      },
      {
        id: "picante",
        name: "PICANTE",
        price: 26000,
        active: true,
        desc: "Patacona, pecho de res en birria, maíz tierno, queso, jalapeño, rípido, tocineta.",
      },
    ],
  },
  {
    id: "perritos",
    num: "04",
    title: "PERRITOS",
    sub: "Un clásico nunca falla.",
    dark: true,
    kind: "Perrito",
    products: [
      {
        id: "perrito-clasico",
        name: "CLÁSICO",
        price: 11000,
        active: true,
        desc: "Pan, salchicha, cebolla encurtida, queso y salsas.",
      },
    ],
  },
];

export const extras: Product[] = [
  { id: "extra-jalapeno", name: "Topping de jalapeño", price: 2000, desc: "", active: true },
  { id: "extra-maiz", name: "Topping de maíz", price: 2000, desc: "", active: true },
  { id: "extra-madurito", name: "Topping de madurito", price: 2000, desc: "", active: true },
];
