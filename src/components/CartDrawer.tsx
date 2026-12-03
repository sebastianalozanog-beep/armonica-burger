
import { useMemo, useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { saveOrder } from "@/lib/commerce.functions";
import { OrderSubmissionError, runOrderSubmission } from "@/lib/order-submission";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp-order-message";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { CartRecommendations } from "@/components/CartRecommendations";
import {
  DELIVERY_FEES,
  PAYMENT_METHODS,
  WHATSAPP_NUMBER,
  formatPrice,
  type Category,
  type PaymentMethod,
} from "@/data/catalog";

type DeliveryType = "domicilio" | "recogida";

type FormErrors = {
  name?: string | undefined;
  phone?: string | undefined;
  address?: string | undefined;
  neighborhood?: string | undefined;
};

export function CartDrawer({ categories = [] }: { categories?: Category[] }) {
  const { items, subtotal, isOpen, setOpen, setQty, removeItem, clear, addItem } =
    useCart();

  const [delivery, setDelivery] = useState<DeliveryType>("domicilio");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("Efectivo");
  const [errors, setErrors] = useState<FormErrors>({});
  const save = useServerFn(saveOrder);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [pending, setPending] = useState<{
    requestId: string;
    token: string;
    fingerprint: string;
  } | null>(null);

  const deliveryFee = useMemo(() => {
    if (delivery !== "domicilio") return null;

    const fee = DELIVERY_FEES[neighborhood.trim()];

    return typeof fee === "number" ? fee : null;
  }, [delivery, neighborhood]);

  const continueShopping = (categoryId = "menu") => {
    setOpen(false);
    window.setTimeout(() => {
      document
        .getElementById(categoryId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  if (!isOpen) return null;

  const validate = (): boolean => {
    const next: FormErrors = {};

    if (!name.trim()) next.name = "Escribe tu nombre";

    const phoneDigits = phone.replace(/\D/g, "");

    if (!phone.trim()) next.phone = "Escribe tu teléfono";
    else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      next.phone = "Ingresa un teléfono válido (de 7 a 15 dígitos)";
    }

    if (delivery === "domicilio") {
      if (!address.trim()) next.address = "Escribe la dirección";
      if (!neighborhood.trim()) next.neighborhood = "Escribe el barrio";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  const sendOrder = async () => {
    if (items.length === 0 || !validate()) return;

    setSaving(true);
    setSaveError("");

    const fingerprint = JSON.stringify({
      items,
      name,
      phone,
      delivery,
      address,
      neighborhood,
      payment,
    });

    const credentials =
      pending?.fingerprint === fingerprint
        ? pending
        : {
            requestId: crypto.randomUUID(),
            token: crypto.randomUUID() + crypto.randomUUID(),
            fingerprint,
          };

    setPending(credentials);

    const orderAddress =
      delivery === "domicilio" ? address.trim() : "";

    const orderNeighborhood =
      delivery === "domicilio" ? neighborhood.trim() : "";

    try {
      const { followUp: url } = await runOrderSubmission(
        () =>
          save({
            data: {
              ...credentials,
              name: name.trim(),
              phone: phone.trim(),
              delivery,
              address: orderAddress,
              neighborhood: orderNeighborhood,
              payment,
              items,
            },
          }),
        (result) => {
          localStorage.setItem(
            "armonica-last-order",
            JSON.stringify({
              id: result.id,
              token: credentials.token,
              orderNumber: result.orderNumber,
            }),
          );

          window.dispatchEvent(new Event("armonica-order"));

          const message = buildWhatsAppMessage({
            orderNumber: result.orderNumber,
            name: name.trim(),
            phone: phone.trim(),
            delivery,
            address: orderAddress,
            neighborhood: orderNeighborhood,
            payment,
            items: result.items,
            subtotal: result.subtotal,
            deliveryFee,
          });

          return buildWhatsAppUrl(message, WHATSAPP_NUMBER);
        },
      );

      // Abre WhatsApp en la misma pestaña después de registrar el pedido.
      window.location.assign(url);
    } catch (error) {
      const submissionError =
        error instanceof OrderSubmissionError ? error : null;

      const phase = submissionError?.phase ?? "registration";
      const cause = submissionError?.cause ?? error;

      console.error("[order-flow] submission failed", {
        phase,
        orderWasRegistered:
          submissionError?.orderWasRegistered ?? false,
        errorName:
          cause instanceof Error ? cause.name : "UnknownError",
      });

      setSaveError(
        phase === "post-registration"
          ? "El pedido sí quedó registrado, pero no pudimos abrir WhatsApp. Intenta nuevamente."
          : "No se pudo registrar el pedido. Revisa los datos e intenta nuevamente.",
      );
    } finally {
      setSaving(false);
    }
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
            TU PEDIDO{" "}
            <span>({items.reduce((a, i) => a + i.qty, 0)})</span>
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
            <div className="cart-empty-state">
              <span className="cart-empty-icon">
                <ImageIcon aria-hidden="true" />
              </span>

              <h4>Tu pedido empieza aquí</h4>
              <p>Explora el menú y agrega algo rico para continuar.</p>

              <Button
                variant="outline"
                className="mt-3 min-h-11 rounded-xl"
                onClick={() => continueShopping()}
              >
                SEGUIR COMPRANDO
              </Button>
            </div>
          ) : (
            <>
              <ul className="cart-items">
                {items.map((item) => (
                  <li key={item.key} className="cart-item">
                    <div className="cart-item-product">
                      <div className="cart-item-image">
                        {item.img ? (
                          <img
                            src={item.img}
                            alt={item.name}
                            loading="lazy"
                          />
                        ) : (
                          <span aria-hidden="true">
                            <ImageIcon />
                          </span>
                        )}
                      </div>

                      <div className="cart-item-info">
                        <div className="cart-item-heading">
                          <div className="cart-item-title">
                            <strong>
                              {item.name}
                              {item.variantLabel && (
                                <em> · {item.variantLabel}</em>
                              )}
                            </strong>

                            <span
                              className={`cart-item-type${
                                item.toppings !== undefined ||
                                item.removed?.length
                                  ? " is-customized"
                                  : ""
                              }`}
                            >
                              {item.toppings !== undefined ||
                              item.removed?.length
                                ? "PERSONALIZADO"
                                : "DIRECTO"}
                            </span>
                          </div>

                          <span className="cart-item-unit">
                            {formatPrice(item.unitPrice)} c/u
                          </span>
                        </div>

                        {item.removed?.length ? (
                          <small>
                            Sin: {item.removed.join(", ")}
                          </small>
                        ) : null}

                        {item.toppings &&
                          item.toppings.length > 0 && (
                            <div className="cart-item-toppings">
                              <small>
                                Ingredientes adicionales:
                              </small>

                              {item.toppings.map((topping) => (
                                <small key={topping.id}>
                                  {topping.qty}x {topping.name} (+
                                  {formatPrice(
                                    topping.price * topping.qty,
                                  )}
                                  )
                                </small>
                              ))}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="cart-item-controls">
                      <div className="qty-stepper">
                        <button
                          onClick={() =>
                            setQty(item.key, item.qty - 1)
                          }
                          aria-label={`Quitar una unidad de ${item.name}`}
                        >
                          −
                        </button>

                        <span>{item.qty}</span>

                        <button
                          onClick={() =>
                            setQty(item.key, item.qty + 1)
                          }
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

              <CartRecommendations
                categories={categories}
                items={items}
                onAdd={addItem}
                onMoreOptions={continueShopping}
              />

              <button
                type="button"
                className="cart-continue-shopping"
                onClick={() => continueShopping()}
              >
                SEGUIR COMPRANDO
              </button>

              <div className="cart-form">
                <p className="eyebrow">DATOS DEL PEDIDO</p>

                <div
                  className="delivery-toggle"
                  role="radiogroup"
                  aria-label="Tipo de entrega"
                >
                  <button
                    className={
                      delivery === "domicilio" ? "active" : ""
                    }
                    type="button"
                    role="radio"
                    aria-checked={delivery === "domicilio"}
                    onClick={() => {
                      setDelivery("domicilio");
                      setErrors((current) => ({
                        ...current,
                        address: undefined,
                        neighborhood: undefined,
                      }));
                    }}
                  >
                    DOMICILIO
                  </button>

                  <button
                    className={
                      delivery === "recogida" ? "active" : ""
                    }
                    type="button"
                    role="radio"
                    aria-checked={delivery === "recogida"}
                    onClick={() => {
                      setDelivery("recogida");
                      setErrors((current) => ({
                        ...current,
                        address: undefined,
                        neighborhood: undefined,
                      }));
                    }}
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
                    <small className="field-error">
                      {errors.name}
                    </small>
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
                    <small className="field-error">
                      {errors.phone}
                    </small>
                  )}
                </label>

                {delivery === "domicilio" && (
                  <>
                    <label className="field">
                      <span>Dirección *</span>

                      <input
                        type="text"
                        value={address}
                        onChange={(e) =>
                          setAddress(e.target.value)
                        }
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
                        onChange={(e) =>
                          setNeighborhood(e.target.value)
                        }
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
                        className={
                          payment === method ? "active" : ""
                        }
                        type="button"
                        role="radio"
                        aria-checked={payment === method}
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
                        deliveryFee === null
                          ? "summary-pending"
                          : ""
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
            <Button
              className="whatsapp-button"
              disabled={saving}
              onClick={() => void sendOrder()}
            >
              {saving
                ? "REGISTRANDO PEDIDO…"
                : "CONFIRMAR Y ENVIAR POR WHATSAPP"}
              <span>↗</span>
            </Button>

            {saveError && (
              <p role="alert">{saveError}</p>
            )}

            <small>
              Al confirmar, el pedido se guardará y se abrirá
              WhatsApp con el mensaje listo para enviar.
            </small>
          </footer>
        )}
      </aside>
    </div>
  );
}
