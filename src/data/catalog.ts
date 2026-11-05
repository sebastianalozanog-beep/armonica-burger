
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
        desc: "Una hamburguesa hecha para disfrutar cada bocado. Su blend de carne se combina con queso fundido, tocineta crocante, vegetales frescos, cebolla encurtida y nuestras salsas, creando una mezcla de sabores irresistible.",
        ingredients: ["Pan", "Blend de carne", "Queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "dorada",
        name: "DORADA",
        price: 23000,
        tag: "FULL CRUNCH",
        img: "/HAMBURGUESAS/Dorada.png",
        active: true,
        desc: "El crunch de los aros de cebolla dorados se encuentra con el blend de carne, doble queso y tocineta. Vegetales y salsas completan una hamburguesa llena de textura.",
        ingredients: ["Pan", "Blend de carne", "Aros de cebolla dorados", "Doble queso", "Tocineta", "Vegetales", "Salsas"],
      },
      {
        id: "tropico",
        name: "TROPICO",
        price: 23000,
        tag: "DULCE Y SALVAJE",
        img: "/HAMBURGUESAS/Tropico.png",
        active: true,
        desc: "Una combinación dulce y especiada: blend de carne con piña glaseada en salsa de pimienta, queso y tocineta, junto a vegetales, cebolla encurtida y salsas.",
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
        desc: "El blend de carne y el pecho de res en birria se unen con queso, vegetales frescos, cebolla encurtida y salsas para un bocado lleno de sabor.",
        ingredients: ["Pan", "Blend de carne", "Pecho de res en birria", "Queso", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "oliva",
        name: "OLIVA",
        price: 25000,
        tag: "DOBLE PROTEÍNA",
        img: "/HAMBURGUESAS/Oliva.png",
        active: true,
        desc: "Dos proteínas con mucho carácter: blend de pollo apanado y pecho de res en birria, acompañados de queso, tocineta, vegetales, cebolla encurtida y salsas.",
        ingredients: ["Pan", "Blend de pollo apanado", "Pecho de res en birria", "Queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "tradicional",
        name: "TRADICIONAL",
        price: 28000,
        img: "/HAMBURGUESAS/Tradicional.png",
        active: true,
        desc: "Una mezcla abundante de blend de carne y pecho de res en birria, con huevito frito y platanito maduro. Queso, tocineta, vegetales, cebolla encurtida y salsas redondean cada bocado.",
        ingredients: ["Pan", "Blend de carne", "Pecho de res en birria", "Huevito frito", "Platanito maduro", "Queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "brutal",
        name: "BRUTAL",
        price: 28000,
        tag: "SIN MODERACIÓN",
        img: "/HAMBURGUESAS/Brutal.png",
        active: true,
        desc: "La costilla de cerdo ahumada y el triple queso llevan esta hamburguesa a otro nivel, junto al blend de carne, tocineta, vegetales, cebolla encurtida y salsas.",
        ingredients: ["Pan", "Blend de carne", "Costilla de cerdo ahumada", "Triple queso", "Tocineta", "Vegetales", "Cebolla encurtida", "Salsas"],
      },
      {
        id: "carnivora",
        name: "CARNÍVORA",
        price: 28000,
        img: "/HAMBURGUESAS/Carnivora.png",
        active: true,
        desc: "Una combinación de blend de carne y blend de pollo apanado con tocineta, vegetales, cebolla encurtida y salsas. El antojo perfecto para quienes buscan dos proteínas en un mismo bocado.",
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
        desc: "Papitas salteadas con chorizo o salchicha a elección, cubiertas con queso y salsas. Un clásico para disfrutar sin complicaciones.",
      },
      {
        id: "nativo",
        name: "NATIVO",
        price: 25000,
        img: "/DESGRANADOS/Nativo.png",
        active: true,
        desc: "Papitas salteadas con chorizo o salchicha a elección, pecho de res en birria, maíz tierno y madurito. La tocineta, el queso y las salsas completan una mezcla generosa.",
      },
      {
        id: "salvaje",
        name: "SALVAJE",
        price: 28000,
        img: "/DESGRANADOS/Salvaje.png",
        active: true,
        desc: "Costilla de cerdo ahumada y aros de cebolla se suman a las papitas salteadas con chorizo o salchicha a elección. Tocineta, queso y salsas le dan el toque final.",
      },
      {
        id: "armonico",
        name: "ARMÓNICO",
        price: 38000,
        tag: "PARA DOS",
        img: "/DESGRANADOS/Armonico.png",
        active: true,
        desc: "Para compartir: papitas salteadas con doble chorizo o salchicha, doble pecho de res en birria y costilla de cerdo ahumada. Doble tocineta, maíz tierno, maduro, queso y salsas hacen cada porción contundente.",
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
        desc: "Una patacona con pecho de res en birria y maíz tierno, acompañados de queso, tocineta y rípido para sumar sabor y textura en cada bocado.",
      },
      {
        id: "picante",
        name: "PICANTE",
        price: 26000,
        img: "/PATACONES/Patacónpicante.png",
        active: true,
        desc: "El jalapeño aporta su toque a esta patacona con pecho de res en birria, maíz tierno, queso, rípido y tocineta: una combinación sabrosa con un punto picante.",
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
        desc: "Pan y salchicha con el contraste de la cebolla encurtida, queso y salsas. Un perro caliente clásico para disfrutar a cualquier hora.",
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
        desc: "Acompaña tu antojo con una Coca-Cola de 400 ml, el complemento perfecto para disfrutar cada bocado.",
      },
      {
        id: "coca-cola-15",
        name: "COCA-COLA",
        price: 9000,
        img: "/BEBIDAS/Coca-cola-1.5L.png",
        active: true,
        desc: "Comparte tu comida con una Coca-Cola de 1.5 litros, una presentación pensada para disfrutar en familia o con amigos.",
      },
      {
        id: "ginger-400",
        name: "GINGER SCHWEPPES",
        price: 5000,
        img: "/BEBIDAS/Schweppes-ginger-400ml.png",
        active: true,
        desc: "El carácter de Ginger Schweppes en una botella de 400 ml, una opción refrescante para acompañar tu comida.",
      },
      {
        id: "ginger-15",
        name: "GINGER SCHWEPPES",
        price: 9000,
        img: "/BEBIDAS/Schweppes-ginger-1.5L.png",
        active: true,
        desc: "Ginger Schweppes en presentación de 1.5 litros para acompañar la mesa y compartir durante la comida.",
      },
      {
        id: "quatro-400",
        name: "QUATRO",
        price: 5000,
        img: "/BEBIDAS/Quatro-400ml.png",
        active: true,
        desc: "Disfruta QUATRO en su presentación de 400 ml, una bebida para sumar a tu comida y completar el antojo.",
      },
      {
        id: "quatro-15",
        name: "QUATRO",
        price: 9000,
        img: "/BEBIDAS/Quatro-1.5L.png",
        active: true,
        desc: "QUATRO de 1.5 litros: una presentación para acompañar la comida y compartir con los tuyos.",
      },
      {
        id: "agua-brisa",
        name: "AGUA BRISA",
        price: 4000,
        img: "/BEBIDAS/Agua-Brisa.png",
        active: true,
        desc: "Agua Brisa de 600 ml, una alternativa ligera para acompañar tu comida.",
      },
      {
        id: "agua-gas-brisa",
        name: "AGUA CON GAS BRISA",
        price: 4000,
        img: "/BEBIDAS/Agua-Brisa-Gas.png",
        active: true,
        desc: "Agua con gas Brisa de 600 ml, con burbujas para acompañar tu comida de una manera diferente.",
      },
      {
        id: "soda-schweppes",
        name: "SODA SCHWEPPES",
        price: 5000,
        img: "/BEBIDAS/Soda-Schweppes.png",
        active: true,
        desc: "Soda Schweppes de 400 ml, una bebida con burbujas para completar tu comida.",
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
