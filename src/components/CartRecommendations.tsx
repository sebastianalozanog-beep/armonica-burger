import { useEffect, useMemo, useRef } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, type Category, type Product } from "@/data/catalog";
import type { CartItem } from "@/lib/cart";
import { getCartRecommendations } from "@/lib/cart-recommendations";

function RecommendationCard({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  return (
    <article className="cart-recommendation-card">
      <div className="cart-recommendation-image">
        {product.img ? <img src={product.img} alt={product.name} loading="lazy" /> : <span aria-hidden="true">AB</span>}
      </div>
      <div className="cart-recommendation-info">
        <strong>{product.name}</strong>
        <span>{formatPrice(product.price)}</span>
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="cart-recommendation-add"
        onClick={() => onAdd(product)}
        aria-label={`Agregar ${product.name} al pedido`}
      >
        <Plus />
      </Button>
    </article>
  );
}

export function CartRecommendations({
  categories,
  items,
  onAdd,
  onMoreOptions,
}: {
  categories: Category[];
  items: CartItem[];
  onAdd: (product: Product) => void;
  onMoreOptions: (categoryId: string) => void;
}) {
  const recentlySuggestedIds = useRef<string[]>([]);
  const recommendations = useMemo(
    () => getCartRecommendations(categories, items, Math.random, recentlySuggestedIds.current),
    [categories, items],
  );
  useEffect(() => {
    recentlySuggestedIds.current = recommendations
      ? [...recommendations.drinks.map((product) => product.id), ...(recommendations.complement ? [recommendations.complement.id] : [])]
      : [];
  }, [recommendations]);
  if (!recommendations) return null;

  const hasComplement = Boolean(recommendations.complement);

  return (
    <section className="cart-recommendations" aria-label="Recomendaciones para tu pedido">
      <header className="cart-recommendations-header">
        <div>
          <p className="eyebrow">SELECCIÓN ARMÓNICA</p>
          <h4>Completa tu pedido</h4>
        </div>
        <span>{recommendations.drinks.length + Number(hasComplement)} sugerencias</span>
      </header>

      {recommendations.drinks.length > 0 && (
        <div className="cart-recommendation-group">
          <p className="cart-recommendation-label">Bebidas para acompañar</p>
          <div className="cart-recommendation-list">
            {recommendations.drinks.map((drink) => <RecommendationCard key={drink.id} product={drink} onAdd={onAdd} />)}
          </div>
        </div>
      )}

      {recommendations.complement && (
        <div className="cart-recommendation-group">
          <p className="cart-recommendation-label">También puede gustarte</p>
          <div className="cart-recommendation-list">
            <RecommendationCard product={recommendations.complement} onAdd={onAdd} />
          </div>
        </div>
      )}

      <Button
        type="button"
        variant="ghost"
        className="cart-recommendation-more"
        onClick={() => onMoreOptions(recommendations.moreOptionsCategoryId)}
      >
        VER MÁS OPCIONES <ArrowRight aria-hidden="true" />
      </Button>
    </section>
  );
}
