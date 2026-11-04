import { Pencil, Power, Trash2, ImageOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/data/catalog';
import type { Tables } from '@/integrations/supabase/types';

type Props = {
  product: Tables<'products'>;
  category?: string | undefined;
  busy: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
};

export function AdminProductCard({ product, category, busy, onEdit, onToggle, onDelete }: Props) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-md border border-border bg-card text-card-foreground">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-muted p-5">
        {product.image ? <img src={product.image} alt={product.name} loading="lazy" className="absolute inset-0 h-full w-full object-contain p-5" /> : <ImageOff className="size-10 text-muted-foreground" aria-label="Sin fotografía" />}
        <span className={`absolute right-3 top-3 rounded-sm px-2 py-1 text-xs font-bold ${product.active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>{product.active ? 'Activo' : 'Inactivo'}</span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="text-xs font-semibold text-muted-foreground">{category}</p>
        <h2 className="break-words text-lg font-bold leading-snug">{product.name}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
        <p className="mt-auto pt-2 text-xl font-bold text-primary">{formatPrice(product.price)}</p>
        <div className="flex items-center gap-2 border-t border-border pt-3">
          <Button variant="outline" className="min-h-11 flex-1" onClick={onEdit}><Pencil />Editar</Button>
          <Button variant="outline" className="size-11 shrink-0" disabled={busy} title={product.active ? 'Desactivar producto' : 'Activar producto'} aria-label={`${product.active ? 'Desactivar' : 'Activar'} ${product.name}`} onClick={onToggle}><Power /></Button>
          <Button variant="destructive" className="size-11 shrink-0" disabled={busy} title="Eliminar producto" aria-label={`Eliminar ${product.name}`} onClick={onDelete}><Trash2 /></Button>
        </div>
      </div>
    </article>
  );
}