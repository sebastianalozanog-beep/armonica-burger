
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { Product, ProductVariant } from "@/data/catalog";

export type CartTopping = {
  id: string;
  name: string;
  price: number;
  img?: string;
  qty: number;
};

export type CartItem = {
  key: string;
  productId: string;
  name: string;
  variantLabel?: string;
  unitPrice: number;
  basePrice: number;
  qty: number;
  img?: string;
  toppings?: CartTopping[];
  /** Ingredientes propios que el cliente pidió quitar (sin costo). */
  removed?: string[];
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (product: Product, variant?: ProductVariant) => void;
  addCustomizedItem: (
    product: Product,
    toppings: CartTopping[],
    removed?: string[],
    variant?: ProductVariant,
  ) => void;
  addCustomizedHotDog: (product: Product, toppings: CartTopping[]) => void;
  setQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "armonica-cart-v1";

function confirmAdd(name: string) {
  toast.success(`${name} agregado a tu pedido`, {
    description: "Puedes seguir explorando el menú.",
  });
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // El carrito continúa funcionando en memoria.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar errores de almacenamiento.
    }
  }, [items]);

  const addItem = useCallback((product: Product, variant?: ProductVariant) => {
    const unitPrice = variant?.price ?? product.price;
    const key = variant ? `${product.id}:${variant.id}` : product.id;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);

      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, qty: i.qty + 1 } : i,
        );
      }

      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          ...(variant ? { variantLabel: variant.label } : {}),
          unitPrice,
          basePrice: unitPrice,
          qty: 1,
          ...(product.img !== undefined ? { img: product.img } : {}),
        },
      ];
    });

    confirmAdd(product.name);
  }, []);

  const addCustomizedItem = useCallback(
    (
      product: Product,
      toppings: CartTopping[],
      removed?: string[],
      variant?: ProductVariant,
    ) => {
      const selectedToppings = toppings
        .filter((topping) => topping.qty > 0)
        .map((topping) => ({
          id: topping.id,
          name: topping.name,
          price: topping.price,
          qty: topping.qty,
          ...(topping.img !== undefined ? { img: topping.img } : {}),
        }));

      const basePrice = variant?.price ?? product.price;
      const toppingsPrice = selectedToppings.reduce(
        (total, topping) => total + topping.price * topping.qty,
        0,
      );

      const removedList = (removed ?? []).filter((r) => r.trim() !== "");

      const key = `${product.id}:${Date.now()}:${Math.random()
        .toString(36)
        .slice(2, 8)}`;

      setItems((prev) => [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          ...(variant ? { variantLabel: variant.label } : {}),
          basePrice,
          unitPrice: basePrice + toppingsPrice,
          qty: 1,
          ...(product.img !== undefined ? { img: product.img } : {}),
          toppings: selectedToppings,
          ...(removedList.length > 0 ? { removed: removedList } : {}),
        },
      ]);

      confirmAdd(product.name);
    },
    [],
  );

  const addCustomizedHotDog = useCallback(
    (product: Product, toppings: CartTopping[]) => {
      addCustomizedItem(product, toppings);
    },
    [addCustomizedItem],
  );

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.key !== key)
        : prev.map((i) => (i.key === key ? { ...i, qty } : i)),
    );
  }, []);

  const removeItem = useCallback(
    (key: string) => setItems((prev) => prev.filter((i) => i.key !== key)),
    [],
  );

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = items.reduce(
      (acc, item) => acc + item.qty * item.unitPrice,
      0,
    );

    return {
      items,
      count,
      subtotal,
      isOpen,
      setOpen,
      addItem,
      addCustomizedItem,
      addCustomizedHotDog,
      setQty,
      removeItem,
      clear,
    };
  }, [
    items,
    isOpen,
    addItem,
    addCustomizedItem,
    addCustomizedHotDog,
    setQty,
    removeItem,
    clear,
  ]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);

  if (!ctx) {
    throw new Error("useCart debe usarse dentro de <CartProvider>");
  }

  return ctx;
}
