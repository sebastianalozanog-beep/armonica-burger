import { ImageOff, Pencil, Power, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/data/catalog";
import type { Tables } from "@/integrations/supabase/types";

type Props = {
  product: Tables<"products">;
  category?: string | undefined;
  busy: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
};

export function AdminProductCard({ product, category, busy, onEdit, onToggle, onDelete }: Props) {
  return (
    <article className="flex min-w-0 overflow-hidden rounded-xl border border-[#e4ddcf] bg-[#fffdf8] shadow-sm transition hover:border-[#c9d1c1] hover:shadow-md">
      <div className="m-3 grid size-[76px] shrink-0 place-items-center overflow-hidden rounded-lg border border-[#e4ddcf] bg-[#f2eee5] sm:size-[92px]">
        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-contain p-1.5" />
        ) : (
          <ImageOff className="size-7 text-[#8c857b]" aria-label="Sin fotografía" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 py-3 pr-3 sm:gap-2.5 sm:py-4 sm:pr-4">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="min-w-0 break-words text-[11px] font-extrabold uppercase tracking-wider text-[#526447]">{category}</span>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${product.active ? "bg-[#e3efe4] text-[#315d39]" : "bg-[#f0ece4] text-[#746e65]"}`}>
            {product.active ? "Activo" : "Inactivo"}
          </span>
        </div>

        <div className="min-w-0">
          <h3 className="break-words text-base font-black leading-snug text-[#211f1b] sm:text-lg">{product.name}</h3>
          <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-[#746e65] sm:text-sm">{product.description || "Sin descripción"}</p>
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-[#eee8de] pt-2">
          <strong className="text-base font-black text-[#211f1b] sm:text-lg">{formatPrice(product.price)}</strong>
          <div className="flex shrink-0 items-center gap-1" aria-label={`Acciones de ${product.name}`}>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-lg text-[#35442f] hover:bg-[#e9e5d9]"
              onClick={onEdit}
              title="Editar producto"
              aria-label={`Editar ${product.name}`}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-lg text-[#526447] hover:bg-[#e9e5d9]"
              disabled={busy}
              onClick={onToggle}
              title={product.active ? "Desactivar producto" : "Activar producto"}
              aria-label={`${product.active ? "Desactivar" : "Activar"} ${product.name}`}
            >
              <Power />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-lg text-[#8c392b] hover:bg-[#f8e9e6]"
              disabled={busy}
              onClick={onDelete}
              title="Eliminar producto"
              aria-label={`Eliminar ${product.name}`}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
