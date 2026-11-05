import { useMemo, useState } from "react";
import { CalendarDays, Check, Clock3, CreditCard, MapPin, Package, Search, ShoppingBag, UserRound, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/data/catalog";
import { formatOrderNumber } from "@/lib/order-rules";
import type { Tables } from "@/integrations/supabase/types";

type Order = Pick<
  Tables<"orders">,
  | "id"
  | "order_number"
  | "customer_name"
  | "phone"
  | "delivery"
  | "address"
  | "neighborhood"
  | "payment"
  | "subtotal"
  | "status"
  | "created_at"
>;
type OrderItem = Tables<"order_items">;
type CancellationRequest = Tables<"cancellation_requests">;
type OrderDetails = {
  name?: string;
  qty?: number;
  unitPrice?: number;
  variantLabel?: string;
  removed?: string[];
  toppings?: { id?: string; name: string; price?: number; qty: number }[];
};

type Props = {
  orders: Order[];
  allOrders: Order[];
  items: OrderItem[];
  requests: CancellationRequest[];
  search: string;
  onSearchChange: (value: string) => void;
  busy: boolean;
  onStatusChange: (orderId: string, status: string) => void;
  onReviewCancellation: (requestId: string, accept: boolean) => void;
};

const ORDER_STATUSES = ["pendiente", "en preparación", "entregado", "cancelado"] as const;
const STATUS_STYLES: Record<string, string> = {
  pendiente: "border-[#d7c49b] bg-[#f7edd8] text-[#77591e]",
  "en preparación": "border-[#b8c5a9] bg-[#e7eddf] text-[#35442f]",
  entregado: "border-[#a9c5ad] bg-[#e3efe4] text-[#315d39]",
  cancelado: "border-[#e1b5ad] bg-[#f8e9e6] text-[#8c392b]",
};

function statusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function displayDate(value: string) {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function OrderMeta({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl bg-[#f7f1e7] p-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-[#526447]" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#746e65]">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-[#211f1b]">{value}</p>
      </div>
    </div>
  );
}

export function AdminOrdersPanel({
  orders,
  allOrders,
  items,
  requests,
  search,
  onSearchChange,
  busy,
  onStatusChange,
  onReviewCancellation,
}: Props) {
  const [statusFilter, setStatusFilter] = useState("todos");
  const pendingCount = allOrders.filter((order) => order.status === "pendiente").length;
  const salesTotal = allOrders
    .filter((order) => order.status !== "cancelado")
    .reduce((sum, order) => sum + order.subtotal, 0);
  const statusFilteredOrders = useMemo(
    () => statusFilter === "todos" ? orders : orders.filter((order) => order.status === statusFilter),
    [orders, statusFilter],
  );
  const filters = [
    { value: "todos", label: "Todos", count: orders.length },
    ...ORDER_STATUSES.map((status) => ({
      value: status,
      label: statusLabel(status),
      count: orders.filter((order) => order.status === status).length,
    })),
  ];

  return (
    <section className="min-w-0 space-y-6" aria-label="Gestión de pedidos">
      <header className="overflow-hidden rounded-2xl bg-[#211f1b] p-5 text-[#f7f1e7] shadow-sm sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#c8d3bc]">Operación diaria</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Pedidos</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#e2ded4]">Consulta pedidos, revisa sus detalles y actualiza su estado.</p>
          </div>
          <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-bold text-[#e2ded4]">
            <span className="size-2 rounded-full bg-[#a8bd91]" /> Actualización automática
          </span>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
        <article className="flex min-w-0 items-center gap-4 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e9e5d9] text-[#35442f]"><ShoppingBag className="size-5" /></span>
          <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#746e65]">Pedidos totales</p><p className="mt-1 text-2xl font-black text-[#211f1b]">{allOrders.length}</p></div>
        </article>
        <article className="flex min-w-0 items-center gap-4 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f7edd8] text-[#77591e]"><Clock3 className="size-5" /></span>
          <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#746e65]">Pendientes</p><p className="mt-1 text-2xl font-black text-[#211f1b]">{pendingCount}</p></div>
        </article>
        <article className="flex min-w-0 items-center gap-4 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e3efe4] text-[#315d39]"><Wallet className="size-5" /></span>
          <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#746e65]">Ventas registradas</p><p className="mt-1 break-words text-xl font-black text-[#211f1b] sm:text-2xl">{formatPrice(salesTotal)}</p></div>
        </article>
      </div>

      <div className="min-w-0 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5">
        <label className="relative block min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#746e65]" aria-hidden="true" />
          <span className="sr-only">Buscar por número, nombre o teléfono</span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por número, nombre o teléfono"
            className="h-12 w-full min-w-0 rounded-xl border border-[#ded6c8] bg-[#faf7f0] pl-10 pr-4 text-sm text-[#211f1b] outline-none transition focus:border-[#526447] focus:ring-2 focus:ring-[#526447]/15 placeholder:text-[#8c857b]"
          />
        </label>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar pedidos por estado">
          {filters.map((filter) => {
            const selected = statusFilter === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setStatusFilter(filter.value)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526447] sm:text-sm ${selected ? "border-[#35442f] bg-[#35442f] text-white" : "border-[#ded6c8] bg-[#fffdf8] text-[#514b43] hover:border-[#526447] hover:bg-[#f7f1e7]"}`}
              >
                {filter.label}<span className={`rounded-full px-2 py-0.5 text-[11px] ${selected ? "bg-white/15" : "bg-[#f0ece4] text-[#746e65]"}`}>{filter.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        {statusFilteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d8cfbf] bg-[#fffdf8] px-5 py-12 text-center">
            <ShoppingBag className="mx-auto size-8 text-[#8c857b]" aria-hidden="true" />
            <p className="mt-3 font-bold text-[#211f1b]">{search.trim() || statusFilter !== "todos" ? "No hay pedidos con estos filtros." : "No hay pedidos registrados."}</p>
            <p className="mt-1 text-sm text-[#746e65]">Prueba otra búsqueda o selecciona otro estado.</p>
          </div>
        ) : statusFilteredOrders.map((order) => {
          const orderItems = items.filter((item) => item.order_id === order.id);
          const orderRequests = requests.filter((request) => request.order_id === order.id);
          const badgeStyle = STATUS_STYLES[order.status] ?? "border-[#ded6c8] bg-[#f3f0e9] text-[#514b43]";

          return (
            <article key={order.id} className="min-w-0 overflow-hidden rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] shadow-sm">
              <div className="flex min-w-0 flex-col gap-4 border-b border-[#ebe5da] p-4 sm:p-5 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#746e65]">Número de pedido</span>
                    <span className="rounded-md bg-[#f2eee5] px-2.5 py-1 text-sm font-black text-[#35442f]">{order.order_number != null ? formatOrderNumber(order.order_number) : "Pedido"}</span>
                  </div>
                  <h3 className="mt-3 break-words text-xl font-black leading-tight text-[#211f1b] sm:text-2xl">{order.customer_name}</h3>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-3 md:justify-end">
                  <span className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-extrabold ${badgeStyle}`}>{statusLabel(order.status)}</span>
                  <label className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
                    <span className="sr-only">Estado del pedido {order.order_number != null ? formatOrderNumber(order.order_number) : ""}</span>
                    <select
                      aria-label={`Cambiar estado de ${order.customer_name}`}
                      value={order.status}
                      disabled={busy || order.status === "cancelado"}
                      onChange={(event) => onStatusChange(order.id, event.target.value)}
                      className="h-11 w-full min-w-0 rounded-xl border border-[#ded6c8] bg-white px-3 text-sm font-bold text-[#211f1b] outline-none focus:border-[#526447] focus:ring-2 focus:ring-[#526447]/15 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {ORDER_STATUSES.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
                    </select>
                  </label>
                </div>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-2 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4">
                <OrderMeta icon={CalendarDays} label="Fecha" value={displayDate(order.created_at)} />
                <OrderMeta icon={UserRound} label="Teléfono" value={order.phone} />
                <OrderMeta icon={MapPin} label="Entrega" value={order.delivery === "domicilio" ? "Domicilio" : "Recogida en el local"} />
                <OrderMeta icon={CreditCard} label="Pago" value={order.payment} />
              </div>

              {order.delivery === "domicilio" && (order.address || order.neighborhood) && (
                <div className="mx-4 -mt-1 mb-4 rounded-xl border border-[#ebe5da] bg-white p-3 text-sm sm:mx-5">
                  {order.address && <p className="break-words"><span className="font-bold text-[#746e65]">Dirección:</span> {order.address}</p>}
                  {order.neighborhood && <p className="mt-1 break-words"><span className="font-bold text-[#746e65]">Barrio:</span> {order.neighborhood}</p>}
                </div>
              )}

              <div className="mx-4 mb-4 overflow-hidden rounded-xl border border-[#ebe5da] sm:mx-5">
                <div className="flex items-center gap-2 bg-[#f7f1e7] px-4 py-3">
                  <Package className="size-4 text-[#526447]" aria-hidden="true" />
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#514b43]">Productos del pedido</h4>
                </div>
                {orderItems.length === 0 ? (
                  <p className="p-4 text-sm text-[#746e65]">No hay productos asociados a este pedido.</p>
                ) : (
                  <ul className="divide-y divide-[#ebe5da]">
                    {orderItems.map((item) => {
                      const details = item.details as unknown as OrderDetails;
                      const quantity = details.qty ?? 0;
                      const unitPrice = details.unitPrice ?? 0;
                      return (
                        <li key={item.id} className="min-w-0 p-4">
                          <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="break-words font-bold text-[#211f1b]">{quantity}× {details.name ?? "Producto"}{details.variantLabel && <span className="font-medium text-[#746e65]"> · {details.variantLabel}</span>}</p>
                              {details.removed && details.removed.length > 0 && <p className="mt-1 break-words text-xs text-[#746e65]">Sin: {details.removed.join(", ")}</p>}
                            </div>
                            <strong className="shrink-0 text-sm font-extrabold text-[#211f1b]">{formatPrice(quantity * unitPrice)}</strong>
                          </div>
                          {details.toppings && details.toppings.length > 0 && (
                            <ul className="mt-2 space-y-1 border-l-2 border-[#b8c5a9] pl-3">
                              {details.toppings.map((topping, index) => (
                                <li key={topping.id ?? `${topping.name}-${index}`} className="flex min-w-0 flex-wrap justify-between gap-2 text-xs text-[#514b43]">
                                  <span className="break-words">+ {topping.qty}× {topping.name}</span>
                                  {topping.price != null && <span className="shrink-0">{formatPrice(topping.price * topping.qty)}</span>}
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="mx-4 mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl bg-[#35442f] px-4 py-4 text-white sm:mx-5">
                <span className="inline-flex items-center gap-2 text-sm font-bold"><Check className="size-4" aria-hidden="true" />Total del pedido</span>
                <strong className="break-words text-xl font-black sm:text-2xl">{formatPrice(order.subtotal)}</strong>
              </div>

              {orderRequests.map((request) => (
                <div key={request.id} className="mx-4 mb-4 rounded-xl border border-[#e4c6a9] bg-[#fbf2e7] p-4 sm:mx-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm text-[#514b43]">Solicitud de cancelación</strong>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#77591e]">{statusLabel(request.status)}</span>
                  </div>
                  <p className="mt-2 break-words text-sm text-[#514b43]">{request.reason}</p>
                  {request.status === "pendiente" && (
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <Button disabled={busy || order.status !== "pendiente"} onClick={() => onReviewCancellation(request.id, true)}>Aceptar cancelación</Button>
                      <Button variant="outline" disabled={busy} onClick={() => onReviewCancellation(request.id, false)}>Rechazar</Button>
                    </div>
                  )}
                </div>
              ))}
            </article>
          );
        })}
      </div>
    </section>
  );
}
