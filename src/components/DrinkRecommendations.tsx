import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice, type Product } from '@/data/catalog';
import { ProductDetailDialog } from '@/components/ProductDetailDialog';

export function DrinkRecommendations({ drinks, onAdd, onClose }: { drinks: Product[]; onAdd: (drink: Product) => void; onClose: () => void }) {
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  return (
    <section aria-label="Bebidas para acompañar" className="armonica-surface col-span-full min-w-0 border-y border-border bg-background py-5 text-foreground">
      <header className="mb-4 flex items-center justify-between gap-3">
        <h4 className="text-lg font-bold">Para acompañar</h4>
        <Button variant="ghost" className="size-11 shrink-0" onClick={onClose} title="Cerrar recomendaciones" aria-label="Cerrar recomendaciones"><X /></Button>
      </header>
      <div className="grid grid-cols-2 gap-3 sm:max-w-2xl sm:gap-4">
        {drinks.map(drink => (
          <article key={drink.id} className="flex min-w-0 flex-col overflow-hidden rounded-md border border-border bg-card text-card-foreground">
            <button
              type="button"
              className="relative flex aspect-[4/3] w-full cursor-zoom-in items-center justify-center border-0 bg-muted p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-5"
              onClick={() => setDetailProduct(drink)}
              aria-label={`Ver detalle de ${drink.name}`}
            >
              {drink.img && <img src={drink.img} alt={drink.name} loading="lazy" className="absolute inset-0 h-full w-full object-contain p-3 sm:p-5" />}
            </button>
            <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
              <h5 className="break-words text-sm font-bold leading-snug sm:text-base">{drink.name}</h5>
              <p className="text-sm text-muted-foreground">{drink.desc}</p>
              <strong className="mt-auto pt-1 text-base text-primary">{formatPrice(drink.price)}</strong>
              <Button className="mt-2 min-h-11 w-full" onClick={() => onAdd(drink)} aria-label={`Agregar ${drink.name}`}><Plus />Agregar</Button>
            </div>
          </article>
        ))}
      </div>
      <Button asChild variant="outline" className="mt-4 min-h-11 w-full font-bold sm:w-auto">
        <a href="#bebidas">MÁS BEBIDAS</a>
      </Button>
      {detailProduct && (
        <ProductDetailDialog
          product={detailProduct}
          price={detailProduct.price}
          open
          onOpenChange={(open) => {
            if (!open) setDetailProduct(null);
          }}
          onAdd={() => onAdd(detailProduct)}
        />
      )}
    </section>
  );
}