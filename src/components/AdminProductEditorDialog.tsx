import { Camera, ImageOff, Images, Save, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Tables } from "@/integrations/supabase/types";

type ProductDraft = Partial<Tables<"products">>;

type Props = {
  product: ProductDraft | null;
  categories: Tables<"categories">[];
  busy: boolean;
  uploading: boolean;
  notice: string;
  onChange: (product: ProductDraft) => void;
  onPhotoSelect: (file?: File) => void;
  onSave: () => void;
  onClose: () => void;
};

const inputClass = "mt-2 min-h-12 w-full min-w-0 rounded-xl border border-[#d9d0c0] bg-white px-4 py-3 text-sm text-[#211f1b] outline-none transition placeholder:text-[#8c857b] focus:border-[#526447] focus:ring-2 focus:ring-[#526447]/15";
const labelClass = "block min-w-0 text-sm font-bold text-[#302d28]";

export function AdminProductEditorDialog({
  product,
  categories,
  busy,
  uploading,
  notice,
  onChange,
  onPhotoSelect,
  onSave,
  onClose,
}: Props) {
  if (!product) return null;

  const isEditing = Boolean(product.id);
  const update = (values: Partial<Tables<"products">>) => onChange({ ...product, ...values });

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[10000] bg-[#171612]/65 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[10001] flex h-[100dvh] w-screen -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden bg-[#f7f1e7] text-[#211f1b] shadow-2xl focus:outline-none sm:h-auto sm:max-h-[92dvh] sm:w-[calc(100%-2rem)] sm:max-w-3xl sm:rounded-2xl">
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#e1d8c8] px-4 py-4 sm:px-7 sm:py-5">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#526447]">Armónica Burger · Administración</p>
              <Dialog.Title className="mt-1 truncate text-xl font-black tracking-tight sm:text-2xl">
                {isEditing ? "Editar producto" : "Crear producto"}
              </Dialog.Title>
              <Dialog.Description className="sr-only">
                Formulario para {isEditing ? "editar" : "crear"} un producto del catálogo.
              </Dialog.Description>
            </div>
            <Button type="button" variant="outline" size="icon" className="size-11 shrink-0 rounded-xl border-[#d9d0c0] bg-white" onClick={onClose} aria-label="Cerrar editor de producto">
              <X />
            </Button>
          </header>

          <form
            id="admin-product-editor-form"
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(event) => { event.preventDefault(); onSave(); }}
          >
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:space-y-6 sm:p-7">
              <section className="space-y-4 rounded-2xl border border-[#e3dacb] bg-[#fffdf8] p-4 sm:p-5">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider">Información del producto</h3>
                  <p className="mt-1 text-xs text-[#746e65]">Nombre y descripción que verán tus clientes.</p>
                </div>
                <label className={labelClass}>
                  Nombre
                  <input
                    required
                    autoFocus
                    className={inputClass}
                    value={product.name ?? ""}
                    onChange={(event) => update({ name: event.target.value })}
                    placeholder="Nombre del producto"
                  />
                </label>
                <label className={labelClass}>
                  Descripción
                  <textarea
                    className={`${inputClass} min-h-28 resize-y leading-relaxed`}
                    value={product.description ?? ""}
                    onChange={(event) => update({ description: event.target.value })}
                    placeholder="Describe el producto"
                    rows={4}
                  />
                </label>
              </section>

              <section className="space-y-4 rounded-2xl border border-[#e3dacb] bg-[#fffdf8] p-4 sm:p-5">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider">Información comercial</h3>
                  <p className="mt-1 text-xs text-[#746e65]">Define el precio y la categoría del producto.</p>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className={labelClass}>
                    Precio
                    <input
                      required
                      type="number"
                      min="0"
                      step="1"
                      className={inputClass}
                      value={product.price ?? 0}
                      onChange={(event) => update({ price: Number(event.target.value) })}
                    />
                  </label>
                  <label className={labelClass}>
                    Categoría
                    <select
                      required
                      className={inputClass}
                      value={product.category_id ?? ""}
                      onChange={(event) => update({ category_id: event.target.value })}
                    >
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>{category.title}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>

              <section className="space-y-4 rounded-2xl border border-[#e3dacb] bg-[#fffdf8] p-4 sm:p-5">
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider">Fotografía</h3>
                  <p className="mt-1 text-xs text-[#746e65]">Usa una foto existente o reemplázala por otra.</p>
                </div>
                <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="grid size-36 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#e3dacb] bg-[#f2eee5] sm:size-40">
                    {product.image ? (
                      <img src={product.image} alt={`Vista previa de ${product.name || "producto"}`} className="h-full w-full object-contain p-2" />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-[#746e65]">
                        <ImageOff className="size-8" aria-hidden="true" />
                        <span className="text-xs">Sin fotografía</span>
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap">
                    <label className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#c9d1c1] bg-[#eef1e9] px-4 text-sm font-bold text-[#35442f] transition hover:bg-[#e2e8da] ${uploading ? "pointer-events-none opacity-60" : ""}`}>
                      <Camera className="size-4" aria-hidden="true" />Tomar una fotografía
                      <input className="sr-only" type="file" accept="image/*" capture="environment" disabled={uploading} onChange={(event) => onPhotoSelect(event.target.files?.[0])} />
                    </label>
                    <label className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#d9d0c0] bg-white px-4 text-sm font-bold text-[#302d28] transition hover:bg-[#f7f1e7] ${uploading ? "pointer-events-none opacity-60" : ""}`}>
                      <Images className="size-4" aria-hidden="true" />Elegir de galería o computador
                      <input className="sr-only" type="file" accept="image/*" disabled={uploading} onChange={(event) => onPhotoSelect(event.target.files?.[0])} />
                    </label>
                    {uploading && <p className="self-center text-sm font-semibold text-[#526447]" role="status">Subiendo fotografía…</p>}
                  </div>
                </div>
              </section>

              <section className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-[#e3dacb] bg-[#fffdf8] p-4 sm:p-5">
                <div className="min-w-0">
                  <h3 className="text-sm font-black uppercase tracking-wider">Disponibilidad</h3>
                  <p className="mt-1 text-xs text-[#746e65]">Controla si el producto aparece en la tienda.</p>
                </div>
                <Switch
                  checked={product.active ?? true}
                  onCheckedChange={(active) => update({ active })}
                  aria-label="Producto activo"
                  className="shrink-0 data-[state=checked]:bg-[#526447]"
                />
              </section>

              {notice && <p role="alert" className="rounded-xl border border-[#dfb6a8] bg-[#faece8] px-4 py-3 text-sm font-semibold text-[#853c2e]">{notice}</p>}
            </div>

            <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#e1d8c8] bg-[#f7f1e7]/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:gap-3 sm:px-7 sm:py-4">
              <Button type="button" variant="outline" className="min-h-12 w-full rounded-xl border-[#d9d0c0] bg-white font-bold sm:w-auto" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" form="admin-product-editor-form" disabled={busy || uploading} className="min-h-12 w-full rounded-xl bg-[#35442f] px-6 font-extrabold text-white hover:bg-[#526447] sm:w-auto">
                <Save aria-hidden="true" />{busy ? "Guardando…" : isEditing ? "Guardar cambios" : "Crear producto"}
              </Button>
            </footer>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
