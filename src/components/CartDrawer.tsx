
import { useMemo, useState } from "react";
import { useCart } from "@/lib/cart";
import {
  DELIVERY_FEES,
  PAYMENT_METHODS,
  WHATSAPP_NUMBER,
  formatPrice,
  type PaymentMethod,
} from "@/data/catalog";

type DeliveryType = "domicilio" | "recogida";

type FormErrors = {
  name?: string;
  phone?: string;
  address?: string;
  neighborhood?: string;
};

type CartTopping = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

type WhatsAppOrderItem = {
  name: string;
  variantLabel?: string;
  qty: number;
  unitPrice: number;
  toppings?: CartTopping[];
};

function buildWhatsAppMessage(opts: {
  name: string;
  phone: string;
  delivery: DeliveryType;
  address: string;
  neighborhood: string;
  payment: PaymentMethod;
  items: WhatsAppOrderItem[];
  subtotal: number;
  deliveryFee: number | null;
}): string {
  const lines: string[] = [
    "NUEVO PEDIDO — ARMÓNICA BURGUER",
    "",
    `Cliente: ${opts.name}`,
    `Teléfono: ${opts.phone}`,
    `Entrega: ${opts.delivery === "domicilio" ? "Domicilio" : "Recogida en el local"}`,
  ];

  if (opts.delivery === "domicilio") {
    lines.push(`Dirección: ${opts.address}`);
    lines.push(`Barrio: ${opts.neighborhood}`);
  }

  lines.push("", "PEDIDO:");

  for (const item of opts.items) {
    const variant = item.variantLabel ? ` (${item.variantLabel})` : "";

    lines.push(
      `• ${item.qty}x ${item.name}${variant} — ${formatPrice(item.unitPrice * item.qty)}`,
    );

    if (item.toppings && item.toppings.length > 0) {
      for (const topping of item.toppings) {
        lines.push(
          `   - ${topping.qty}x ${topping.name} — ${formatPrice(topping.price * topping.qty)}`,
        );
      }
    }
  }

  lines.push("", `Subtotal productos: ${formatPrice(opts.subtotal)}`);

  if (opts.delivery === "domicilio") {
    lines.push(
      opts.deliveryFee !== null
        ? `Domicilio: ${formatPrice(opts.deliveryFee)}`
        : "Domicilio: por confirmar según el barrio",
    );
  }

  lines.push(`Método de pago: ${opts.payment}`);

  const total =
    opts.subtotal +
    (opts.delivery === "domicilio" ? (opts.deliveryFee ?? 0) : 0);

  lines.push(
    opts.delivery === "domicilio" && opts.deliveryFee === null
      ? `Total: ${formatPrice(total)} (+ domicilio por confirmar)`
      : `Total: ${formatPrice(total)}`,
  );

  return lines.join("\n");
}

export function CartDrawer() {
  const { items, subtotal, isOpen, setOpen, setQty, removeItem, clear } =
    useCart();

  const [delivery, setDelivery] = useState<DeliveryType>("domicilio");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("Efectivo");
  const [errors, setErrors] = useState<FormErrors>({});

  const deliveryFee = useMemo(() => {
    if (delivery !== "domicilio") return null;

    const fee = DELIVERY_FEES[neighborhood.trim()];

    return typeof fee === "number" ? fee : null;
  }, [delivery, neighborhood]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const next: FormErrors = {};

    if (!name.trim()) next.name = "Escribe tu nombre";
    if (!phone.trim()) next.phone = "Escribe tu teléfono";

    if (delivery === "domicilio") {
      if (!address.trim()) next.address = "Escribe la dirección";
      if (!neighborhood.trim()) next.neighborhood = "Escribe el barrio";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  const sendOrder = () => {
    if (items.length === 0 || !validate()) return;

    const message = buildWhatsAppMessage({
      name: name.trim(),
      phone: phone.trim(),
      delivery,
      address: address.trim(),
      neighborhood: neighborhood.trim(),
      payment,
      items,
      subtotal,
      deliveryFee,
    });

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div
      className="cart-root"
      role="dialog"
      aria-modal="true"
      aria-label="Tu pedido"
    >
      <button
        className="cart-backdrop"
        aria-label="Cerrar el carrito"
        onClick={() => setOpen(false)}
      />

      <aside className="cart-drawer">
        <header className="cart-header">
          <h3>
            TU PEDIDO <span>({items.reduce((a, i) => a + i.qty, 0)})</span>
          </h3>

          <button
            className="cart-close"
            onClick={() => setOpen(false)}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </header>

        <div className="cart-body">
          {items.length === 0 ? (
            <p className="cart-empty">
              Tu carrito está vacío. Agrega algo rico del menú y vuelve aquí.
            </p>
          ) : (
            <>
              <ul className="cart-items">
                {items.map((item) => (
                  <li key={item.key} className="cart-item">
                    <div className="cart-item-info">
                      <strong>
                        {item.name}
                        {item.variantLabel && (
                          <em> · {item.variantLabel}</em>
                        )}
                      </strong>

                      <span>{formatPrice(item.unitPrice)} c/u</span>

                      {item.toppings && item.toppings.length > 0 && (
                        <div className="cart-item-toppings">
                          <small>Ingredientes adicionales:</small>

                          {item.toppings.map((topping) => (
                            <small key={topping.id}>
                              {topping.qty}x {topping.name} (+
                              {formatPrice(topping.price * topping.qty)})
                            </small>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="cart-item-controls">
                      <div className="qty-stepper">
                        <button
                          onClick={() => setQty(item.key, item.qty - 1)}
                          aria-label={`Quitar una unidad de ${item.name}`}
                        >
                          −
                        </button>

                        <span>{item.qty}</span>

                        <button
                          onClick={() => setQty(item.key, item.qty + 1)}
                          aria-label={`Agregar una unidad de ${item.name}`}
                        >
                          +
                        </button>
                      </div>

                      <span className="cart-item-total">
                        {formatPrice(item.unitPrice * item.qty)}
                      </span>

                      <button
                        className="cart-item-remove"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Eliminar ${item.name} del pedido`}
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <button className="cart-clear" onClick={clear}>
                Vaciar carrito
              </button>

              <div className="cart-form">
                <p className="eyebrow">DATOS DEL PEDIDO</p>

                <div
                  className="delivery-toggle"
                  role="radiogroup"
                  aria-label="Tipo de entrega"
                >
                  <button
                    className={delivery === "domicilio" ? "active" : ""}
                    onClick={() => setDelivery("domicilio")}
                  >
                    DOMICILIO
                  </button>

                  <button
                    className={delivery === "recogida" ? "active" : ""}
                    onClick={() => setDelivery("recogida")}
                  >
                    RECOGIDA EN EL LOCAL
                  </button>
                </div>

                <label className="field">
                  <span>Nombre *</span>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    autoComplete="name"
                  />

                  {errors.name && (
                    <small className="field-error">{errors.name}</small>
                  )}
                </label>

                <label className="field">
                  <span>Teléfono *</span>

                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="300 000 0000"
                    autoComplete="tel"
                  />

                  {errors.phone && (
                    <small className="field-error">{errors.phone}</small>
                  )}
                </label>

                {delivery === "domicilio" && (
                  <>
                    <label className="field">
                      <span>Dirección *</span>

                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Calle 10 # 5-20"
                        autoComplete="street-address"
                      />

                      {errors.address && (
                        <small className="field-error">
                          {errors.address}
                        </small>
                      )}
                    </label>

                    <label className="field">
                      <span>Barrio *</span>

                      <input
                        type="text"
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        placeholder="Tu barrio"
                      />

                      {errors.neighborhood && (
                        <small className="field-error">
                          {errors.neighborhood}
                        </small>
                      )}
                    </label>
                  </>
                )}

                <div className="field">
                  <span>Método de pago</span>

                  <div
                    className="payment-options"
                    role="radiogroup"
                    aria-label="Método de pago"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method}
                        className={payment === method ? "active" : ""}
                        onClick={() => setPayment(method)}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="cart-summary">
                <div className="summary-row">
                  <span>Subtotal productos</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>

                {delivery === "domicilio" && (
                  <div className="summary-row">
                    <span>Domicilio</span>

                    <strong
                      className={
                        deliveryFee === null ? "summary-pending" : ""
                      }
                    >
                      {deliveryFee === null
                        ? "Por confirmar por WhatsApp"
                        : formatPrice(deliveryFee)}
                    </strong>
                  </div>
                )}

                <div className="summary-row summary-total">
                  <span>Total</span>

                  <strong>
                    {formatPrice(subtotal + (deliveryFee ?? 0))}
                    {delivery === "domicilio" &&
                      deliveryFee === null &&
                      " + domicilio"}
                  </strong>
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <footer className="cart-footer">
            <button className="whatsapp-button" onClick={sendOrder}>
              ENVIAR PEDIDO POR WHATSAPP <span>↗</span>
            </button>

            <small>
              Se abrirá WhatsApp con tu pedido listo. Revísalo y envíalo
              manualmente.
            </small>
          </footer>
        )}
      </aside>
    </div>
  );
}
