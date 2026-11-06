import { ImageOff, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { formatPrice, type Product } from "@/data/catalog";

type ProductDetailDialogProps = {
  product: Product;
  price: number;
  variantLabel?: string | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd?: (() => void) | undefined;
  onCustomize?: (() => void) | undefined;
};

export function ProductDetailDialog({
  product,
  price,
  variantLabel,
  open,
  onOpenChange,
  onAdd,
  onCustomize,
}: ProductDetailDialogProps) {
  const description = product.desc?.trim();
  const ingredients = product.ingredients?.filter((ingredient) => ingredient.trim());

  const runAction = (action?: () => void) => {
    onOpenChange(false);
    action?.();
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[12000] bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[12001] w-[calc(100%-1rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-2xl focus:outline-none sm:w-[calc(100%-2rem)]"
        >
          <Dialog.Title className="sr-only">{product.name}</Dialog.Title>
          <button
            type="button"
            className="absolute right-3 top-3 z-20 grid size-11 place-items-center rounded-full border border-border bg-background/95 text-foreground shadow-md transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => onOpenChange(false)}
            aria-label="Cerrar detalle del producto"
          >
            <X className="size-5" />
          </button>

          <div className="grid max-h-[92dvh] grid-cols-1 overflow-y-auto md:grid-cols-[1.05fr_0.95fr] md:overflow-hidden">
            <div className="flex min-h-56 items-center justify-center bg-[#eee5d8] p-5 sm:min-h-72 sm:p-8 md:min-h-[min(76vh,640px)]">
              {product.img ? (
                <img
                  src={product.img}
                  alt={product.name}
                  className="max-h-[42dvh] w-full object-contain sm:max-h-[48dvh] md:max-h-[76vh]"
                />
              ) : (
                <div className="flex min-h-48 w-full flex-col items-center justify-center gap-3 text-muted-foreground">
                  <ImageOff className="size-12" aria-hidden="true" />
                  <span className="text-sm">Sin fotografía disponible</span>
                </div>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-5 p-5 sm:p-8 md:overflow-y-auto md:p-9">
              {product.tag && (
                <span className="w-fit rounded-sm bg-primary px-3 py-1.5 text-xs font-extrabold tracking-wider text-primary-foreground">
                  {product.tag}
                </span>
              )}

              <div className="space-y-2">
                <h2 className="text-2xl font-black leading-tight tracking-tight sm:text-3xl">
                  {product.name}
                </h2>
                {variantLabel && (
                  <p className="text-sm font-semibold text-muted-foreground">{variantLabel}</p>
                )}
                <p className="text-2xl font-extrabold text-primary">{formatPrice(price)}</p>
              </div>

              <Dialog.Description className={description ? "text-sm leading-relaxed text-muted-foreground sm:text-base" : "sr-only"}>
                {description || "Información disponible del producto."}
              </Dialog.Description>

              {product.note?.trim() && (
                <p className="text-sm font-medium leading-relaxed text-muted-foreground">
                  {product.note}
                </p>
              )}

              {ingredients && ingredients.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider">Ingredientes</h3>
                  <ul className="flex flex-wrap gap-2">
                    {ingredients.map((ingredient) => (
                      <li
                        key={ingredient}
                        className="rounded-full border border-border bg-muted/60 px-3 py-1.5 text-xs font-medium sm:text-sm"
                      >
                        {ingredient}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(onAdd || onCustomize) && (
                <div className="mt-auto grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-2">
                  {onCustomize && (
                    <Button className="min-h-12 w-full font-extrabold tracking-wide" onClick={() => runAction(onCustomize)}>
                      PERSONALIZAR
                    </Button>
                  )}
                  {onAdd && (
                    <Button
                      variant={onCustomize ? "outline" : "default"}
                      className="min-h-12 w-full font-extrabold tracking-wide"
                      onClick={() => runAction(onAdd)}
                    >
                      AÑADIR
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
