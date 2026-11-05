
/**
 * Catálogo centralizado de Armónica Burguer.
 * Fotografías locales alojadas en public.
 */

export const WHATSAPP_NUMBER = "573102998398";

export const INSTAGRAM_URL =
  "https://www.instagram.com/armonicaburguer?stkn=MWZ6NGp0MjBsZGU0OA==";

export const TIKTOK_URL =
  "https://www.tiktok.com/@armonica.burguer?_r=1&_t=ZS-99xpOeoXB5Q";

export const FACEBOOK_URL =
  "https://www.facebook.com/share/1JuXZ943HP/?mibextid=wwXIfr";

export const MAPS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=4.4365064%2C-75.2038233";

export const MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=4.4365064,-75.2038233&z=16&output=embed";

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
  /** Ingredientes propios del producto que el cliente puede quitar (sin costo). */
  ingredients?: string[];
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
        img: "/HAMBURGUESAS/Clasica.png",
        featured: true,
        active: true,
        desc: "Pan, blend de carne, queso, tocineta, vegetales, cebolla encurtida, salsas.",
        ingredients: ["Pan", "Blend de carne", "Queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "dorada",
        name: "DORADA",
        price: 23000,
        tag: "FULL CRUNCH",
        img: "/HAMBURGUESAS/Dorada.png",
        active: true,
        desc: "Pan, blend de carne, aros de cebolla dorados, doble queso, tocineta, vegetales, salsas.",
        ingredients: ["Pan", "Blend de carne", "Aros de cebolla dorados", "Doble queso", "Tocineta", "Vegetales", "Salsas"],
      },
      {
        id: "tropico",
        name: "TROPICO",
        price: 23000,
        tag: "DULCE Y SALVAJE",
        img: "/HAMBURGUESAS/Tropico.png",
        active: true,
        desc: "Pan, blend de carne, jugosa piña glaseada en salsa de pimienta, queso, tocineta, vegetales, cebolla encurtida, salsas.",
        ingredients: ["Pan", "Blend de carne", "Piña glaseada en salsa de pimienta", "Queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "soprana",
        name: "SOPRANA",
        price: 25000,
        tag: "FAVORITA DE LA CASA",
        img: "/HAMBURGUESAS/Soprana.png",
        featured: true,
        active: true,
        desc: "Pan, blend de carne, pecho de res en birria, queso, vegetales, cebolla encurtida, salsas.",
        ingredients: ["Pan", "Blend de carne", "Pecho de res en birria", "Queso", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "oliva",
        name: "OLIVA",
        price: 25000,
        tag: "DOBLE PROTEÍNA",
        img: "/HAMBURGUESAS/Oliva.png",
        active: true,
        desc: "Pan, blend de pollo apanado, pecho de res en birria, queso, tocineta, vegetales, cebolla encurtida, salsas.",
        ingredients: ["Pan", "Blend de pollo apanado", "Pecho de res en birria", "Queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "tradicional",
        name: "TRADICIONAL",
        price: 28000,
        img: "/HAMBURGUESAS/Tradicional.png",
        active: true,
        desc: "Pan, blend de carne, pecho de res en birria, huevito frito, platanito maduro, queso, tocineta, vegetales, cebolla encurtida, salsas.",
        ingredients: ["Pan", "Blend de carne", "Pecho de res en birria", "Huevito frito", "Platanito maduro", "Queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "brutal",
        name: "BRUTAL",
        price: 28000,
        tag: "SIN MODERACIÓN",
        img: "/HAMBURGUESAS/Brutal.png",
        active: true,
        desc: "Pan, blend de carne, costilla de cerdo ahumada, triple queso, tocineta, vegetales, cebolla encurtida, salsas.",
        ingredients: ["Pan", "Blend de carne", "Costilla de cerdo ahumada", "Triple queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "carnivora",
        name: "CARNÍVORA",
        price: 28000,
        img: "/HAMBURGUESAS/Carnivora.png",
        active: true,
        desc: "Doble proteína mixta: blend de carne, blend de pollo apanado, tocineta, vegetales, cebolla encurtida, salsas.",
        ingredients: ["Blend de carne", "Blend de pollo apanado", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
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
        img: "/DESGRANADOS/Desgranadoclasico.png",
        active: true,
        desc: "Papitas salteadas, opción chorizo o salchicha, queso y salsas.",
      },
      {
        id: "nativo",
        name: "NATIVO",
        price: 25000,
        img: "/DESGRANADOS/Nativo.png",
        active: true,
        desc: "Papitas salteadas, opción chorizo o salchicha, pecho de res en birria, maíz tierno, madurito, tocineta, queso y salsas.",
      },
      {
        id: "salvaje",
        name: "SALVAJE",
        price: 28000,
        img: "/DESGRANADOS/Salvaje.png",
        active: true,
        desc: "Papitas salteadas, opción chorizo o salchicha, costilla de cerdo ahumada, aros de cebolla, tocineta, queso y salsas.",
      },
      {
        id: "armonico",
        name: "ARMÓNICO",
        price: 38000,
        tag: "PARA DOS",
        img: "/DESGRANADOS/Armonico.png",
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
        img: "/PATACONES/Patacónsupremo.png",
        active: true,
        desc: "Patacona, pecho de res en birria, maíz tierno, queso, tocineta, rípido.",
      },
      {
        id: "picante",
        name: "PICANTE",
        price: 26000,
        img: "/PATACONES/Patacónpicante.png",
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
        img: "/PERRO CALIENTE/Perrito.png",
        active: true,
        desc: "Pan, salchicha, cebolla encurtida, queso y salsas.",
      },
    ],
  },
  {
    id: "bebidas",
    num: "05",
    title: "BEBIDAS",
    sub: "El acompañamiento perfecto.",
    kind: "Bebida",
    products: [
      {
        id: "coca-cola-400",
        name: "COCA-COLA",
        price: 5000,
        img: "/BEBIDAS/Coca-cola-400ml.png",
        active: true,
        desc: "Botella de 400 ml.",
      },
      {
        id: "coca-cola-15",
        name: "COCA-COLA",
        price: 9000,
        img: "/BEBIDAS/Coca-cola-1.5L.png",
        active: true,
        desc: "Botella de 1.5 litros.",
      },
      {
        id: "ginger-400",
        name: "GINGER SCHWEPPES",
        price: 5000,
        img: "/BEBIDAS/Schweppes-ginger-400ml.png",
        active: true,
        desc: "Botella de 400 ml.",
      },
      {
        id: "ginger-15",
        name: "GINGER SCHWEPPES",
        price: 9000,
        img: "/BEBIDAS/Schweppes-ginger-1.5L.png",
        active: true,
        desc: "Botella de 1.5 litros.",
      },
      {
        id: "quatro-400",
        name: "QUATRO",
        price: 5000,
        img: "/BEBIDAS/Quatro-400ml.png",
        active: true,
        desc: "Botella de 400 ml.",
      },
      {
        id: "quatro-15",
        name: "QUATRO",
        price: 9000,
        img: "/BEBIDAS/Quatro-1.5L.png",
        active: true,
        desc: "Botella de 1.5 litros.",
      },
      {
        id: "agua-brisa",
        name: "AGUA BRISA",
        price: 4000,
        img: "/BEBIDAS/Agua-Brisa.png",
        active: true,
        desc: "Botella de 600 ml.",
      },
      {
        id: "agua-gas-brisa",
        name: "AGUA CON GAS BRISA",
        price: 4000,
        img: "/BEBIDAS/Agua-Brisa-Gas.png",
        active: true,
        desc: "Botella de 600 ml.",
      },
      {
        id: "soda-schweppes",
        name: "SODA SCHWEPPES",
        price: 5000,
        img: "/BEBIDAS/Soda-Schweppes.png",
        active: true,
        desc: "Botella de 400 ml.",
      },
    ],
  },
];

export const extras: Product[] = [
  {
    id: "extra-jalapeno",
    name: "Topping de jalapeño",
    price: 2000,
    img: "/TOPPINGS/Toppingjalapeño.png",
    desc: "",
    active: true,
  },
  {
    id: "extra-maiz",
    name: "Topping de maíz",
    price: 2000,
    img: "/TOPPINGS/Toppingmaiz.png",
    desc: "",
    active: true,
  },
  {
    id: "extra-madurito",
    name: "Topping de madurito",
    price: 2000,
    img: "/TOPPINGS/Toppingmadurito.png",
    desc: "",
    active: true,
  },
  {
    id: "extra-tocineta",
    name: "Topping de tocineta",
    price: 3000,
    img: "/TOPPINGS/Toppingtocineta.png",
    desc: "",
    active: true,
  },
  {
    id: "extra-birria",
    name: "Topping de res en birria",
    price: 6000,
    img: "/TOPPINGS/Toppingbirria.png",
    desc: "",
    active: true,
  },
];
