
import { Fragment, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getCatalog } from "@/lib/commerce.functions";
import { OrderStatus } from "@/components/OrderStatus";
import { DrinkRecommendations } from "@/components/DrinkRecommendations";
import { BurgerCustomizer } from "@/components/BurgerCustomizer";
import { ProductDetailDialog } from "@/components/ProductDetailDialog";
import { Button } from "@/components/ui/button";
import { CartProvider, useCart } from "@/lib/cart";
import { selectRecommendedDrinks } from "@/lib/drink-recommendations";
import { CartDrawer } from "@/components/CartDrawer";
import {
  catalog,
  extras,
  formatPrice,
  INSTAGRAM_URL,
  TIKTOK_URL, FACEBOOK_URL,
  MAPS_URL,
  MAPS_EMBED_URL,
  type Category as CategoryData,
  type Product,
  type ProductVariant,
} from "@/data/catalog";

const portada = "/PORTADA.mp4";
const fondo = "/fondo.jpeg";

const TITLE = "Armónica Burguer — Burgers Done Different";
const DESC =
  "Armónica Burguer. Hamburguesas, desgranados, patacones y mucho sabor. Burgers done different.";
const catalogQuery=queryOptions({queryKey:['catalog'],queryFn:()=>getCatalog()});

export const Route = createFileRoute("/")({
  loader:({context})=>context.queryClient.ensureQueryData(catalogQuery),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "theme-color", content: "#f7f1e7" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

export function ProductCard({
  p,
  kind,
  isHotDog = false,
  onAdded = () => {},
}: {
  p: Product;
  kind: string;
  isHotDog?: boolean;
  onAdded?: (productId: string) => void;
}) {
  const { addItem, addCustomizedHotDog } = useCart();
  const {data:live}=useSuspenseQuery(catalogQuery);
  const extras=live.extras;
  const [burgerOpen,setBurgerOpen]=useState(false);
  const [detailOpen,setDetailOpen]=useState(false);

  const [variantId, setVariantId] = useState(p.variants?.[0]?.id);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [selectedToppings, setSelectedToppings] = useState<Record<string, number>>({});

  const variant = p.variants?.find((v) => v.id === variantId);
  const price = variant?.price ?? p.price;

  const toppingsTotal = extras.reduce(
    (total, extra) =>
      total + extra.price * (selectedToppings[extra.id] || 0),
    0,
  );

  const finalPrice = price + toppingsTotal;

  const addProduct = (product: Product, selectedVariant?: ProductVariant) => {
    addItem(product, selectedVariant);
    onAdded(product.id);
  };

  const changeTopping = (id: string, amount: number) => {
    setSelectedToppings((previous) => {
      const current = previous[id] || 0;
      const next = Math.max(0, current + amount);

      return {
        ...previous,
        [id]: next,
      };
    });
  };

  const confirmHotDog = () => {
    const toppings = extras
      .filter((extra) => (selectedToppings[extra.id] || 0) > 0)
      .map((extra) => ({
        id: extra.id,
        name: extra.name,
        price: extra.price,
        qty: selectedToppings[extra.id] ?? 0,
        ...(extra.img !== undefined ? { img: extra.img } : {}),
      }));

    addCustomizedHotDog(p, toppings);

    setSelectedToppings({});
    setCustomizerOpen(false);
    onAdded(p.id);
  };

  const handleAdd = () => {
    if(kind==='Hamburguesa'){setBurgerOpen(true);return;}
    if (isHotDog) {
      setCustomizerOpen(true);
    } else {
      addProduct(p, variant);
    }
  };

  return (
    <>
      <article className={`product-card${p.featured ? " product-featured" : ""}`}>
        <Button variant="menu"
          type="button"
          className={`product-image${p.img ? "" : " product-no-image"}`}
          onClick={() => setDetailOpen(true)}
          aria-label={`Ver detalle de ${p.name}`}
        >
          {p.img ? (
            <img
              src={p.img}
              alt={`${kind} ${p.name.charAt(0) + p.name.slice(1).toLowerCase()}`}
              loading="lazy"
            />
          ) : (
            <span className="placeholder-word">
              {p.name}
              <span>®</span>
            </span>
          )}

          {p.tag && <span className="product-tag">{p.tag}</span>}
        </Button>

        <div className="product-info">
          <div className="product-title-row">
            <h4>{p.name}</h4>
            <span className="product-price">{formatPrice(price)}</span>
          </div>

          <p>{p.desc}</p>

          {p.note && <p className="product-note">{p.note}</p>}

          {p.variants && (
            <div
              className="variant-picker"
              role="radiogroup"
              aria-label={`Variante de ${p.name}`}
            >
              {p.variants.map((v) => (
                <Button variant="menu"
                  key={v.id}
                  className={variantId === v.id ? "active" : ""}
                  onClick={() => setVariantId(v.id)}
                >
                  {v.label} · {formatPrice(v.price)}
                </Button>
              ))}
            </div>
          )}

          {kind === "Hamburguesa" ? (
            <div className="burger-actions">
              <Button variant="menu" className="add-btn menu-action" onClick={handleAdd}>
                PERSONALIZAR <span>+</span>
              </Button>
              <Button variant="menu"
                className="add-btn menu-action burger-add-btn"
                onClick={() => addProduct(p, variant)}
              >
                AÑADIR <span>+</span>
              </Button>
            </div>
          ) : (
            <Button variant="menu" className="add-btn menu-action" onClick={handleAdd}>
              {isHotDog ? "PERSONALIZAR" : "AGREGAR"} <span>+</span>
            </Button>
          )}
        </div>
      </article>
      <ProductDetailDialog
        product={p}
        price={price}
        variantLabel={variant?.label}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onCustomize={kind === "Hamburguesa" || isHotDog ? handleAdd : undefined}
        onAdd={!isHotDog ? () => addProduct(p, variant) : undefined}
      />
      {burgerOpen&&<BurgerCustomizer product={p} variant={variant} toppings={extras} onClose={()=>setBurgerOpen(false)} onAdded={()=>onAdded(p.id)}/>}

      {customizerOpen && isHotDog && (
        <div
          className="hotdog-modal-overlay"
          onClick={() => setCustomizerOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            background: "rgba(0,0,0,0.78)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            className="hotdog-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Personaliza tu perro caliente"
            onClick={(event) => event.stopPropagation()}
            style={{
              background: "#f7f1e7",
              color: "#211f1b",
              width: "100%",
              maxWidth: "520px",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "26px",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div>
                <p className="eyebrow">PERSONALIZA TU ANTOJO</p>
                <h3 style={{ fontSize: "25px", margin: "8px 0" }}>
                  {p.name}
                </h3>
              </div>

              <button
                onClick={() => setCustomizerOpen(false)}
                aria-label="Cerrar personalizador"
                style={{
                  border: "1px solid #ccc",
                  background: "transparent",
                  padding: "8px 12px",
                  cursor: "pointer",
                  fontSize: "20px",
                }}
              >
                ×
              </button>
            </div>

            <p style={{ margin: "8px 0 20px", color: "#68645c" }}>
              Selecciona los ingredientes adicionales que quieras. Puedes
              elegir varios y ajustar sus cantidades.
            </p>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {extras.map((extra) => {
                const quantity = selectedToppings[extra.id] || 0;

                return (
                  <div
                    key={extra.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      padding: "12px",
                      border: "1px solid #ddd5c8",
                      borderRadius: "6px",
                      background: quantity > 0 ? "#e9e5d9" : "#fffdf9",
                    }}
                  >
                    {extra.img && (
                      <img
                        src={extra.img}
                        alt={extra.name}
                        style={{
                          width: "54px",
                          height: "54px",
                          objectFit: "cover",
                          borderRadius: "5px",
                        }}
                      />
                    )}

                    <div style={{ flex: 1 }}>
                      <strong>{extra.name}</strong>
                      <div
                        style={{
                          fontSize: "13px",
                          color: "#68645c",
                          marginTop: "4px",
                        }}
                      >
                        {formatPrice(extra.price)} adicional
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <button
                        onClick={() => changeTopping(extra.id, -1)}
                        disabled={quantity === 0}
                        aria-label={`Quitar ${extra.name}`}
                        style={{
                          width: "30px",
                          height: "30px",
                          border: "1px solid #bbb",
                          background: "transparent",
                          cursor: quantity === 0 ? "not-allowed" : "pointer",
                        }}
                      >
                        −
                      </button>

                      <span
                        style={{
                          minWidth: "14px",
                          textAlign: "center",
                          fontWeight: 700,
                        }}
                      >
                        {quantity}
                      </span>

                      <button
                        onClick={() => changeTopping(extra.id, 1)}
                        aria-label={`Agregar ${extra.name}`}
                        style={{
                          width: "30px",
                          height: "30px",
                          border: "1px solid #bbb",
                          background: "transparent",
                          cursor: "pointer",
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                borderTop: "1px solid #d8d0c4",
                marginTop: "22px",
                paddingTop: "18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "10px",
                }}
              >
                <span>Perro caliente</span>
                <span>{formatPrice(price)}</span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "14px",
                }}
              >
                <span>Ingredientes adicionales</span>
                <span>{formatPrice(toppingsTotal)}</span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "20px",
                  fontWeight: 800,
                }}
              >
                <span>Total</span>
                <span>{formatPrice(finalPrice)}</span>
              </div>

              <button
                className="add-btn"
                onClick={confirmHotDog}
                style={{
                  width: "100%",
                  marginTop: "18px",
                  cursor: "pointer",
                }}
              >
                AGREGAR AL PEDIDO <span>+</span>
              </button>

              <button
                onClick={() => setCustomizerOpen(false)}
                style={{
                  width: "100%",
                  marginTop: "10px",
                  padding: "12px",
                  border: "1px solid #ccc",
                  background: "transparent",
                  cursor: "pointer",
                }}
              >
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Category({
  cat,
  recommendation,
  onProductAdded,
  onCloseRecommendations,
  onAddRecommendedDrink,
}: {
  cat: CategoryData;
  recommendation: { productId: string; drinks: Product[] } | null;
  onProductAdded: (productId: string, categoryId: string) => void;
  onCloseRecommendations: () => void;
  onAddRecommendedDrink: (drink: Product) => void;
}) {
  const products = cat.products.filter((p) => p.active);

  return (
    <section id={cat.id} className={`menu-section${cat.dark ? " category-dark" : ""}`}>
      <div className="category-heading">
        <div>
          <span className="category-number">{cat.num}</span>
          <h3>{cat.title}</h3>
        </div>

        <p>{cat.sub}</p>
      </div>

      <div className="product-grid">
        {products.map((p) => (
          <Fragment key={p.id}>
            <ProductCard
              p={p}
              kind={cat.kind}
              isHotDog={cat.id === "perritos"}
              onAdded={(productId) => onProductAdded(productId, cat.id)}
            />
            {recommendation?.productId === p.id && (
              <DrinkRecommendations
                drinks={recommendation.drinks}
                onAdd={onAddRecommendedDrink}
                onClose={onCloseRecommendations}
              />
            )}
          </Fragment>
        ))}
      </div>
    </section>
  );
}

export function CatalogCategories({ categories }: { categories: CategoryData[] }) {
  const { addItem } = useCart();
  const [recommendation, setRecommendation] = useState<{
    productId: string;
    drinks: Product[];
  } | null>(null);
  const availableDrinks =
    categories.find((category) => category.id === "bebidas")?.products.filter((drink) => drink.active) ?? [];

  const showRecommendations = (productId: string, categoryId: string) => {
    if (categoryId === "bebidas") {
      setRecommendation(null);
      return;
    }

    const drinks = selectRecommendedDrinks(availableDrinks);
    setRecommendation(drinks.length > 0 ? { productId, drinks } : null);
  };

  return (
    <>
      {categories.map((cat) => (
        <Category
          key={cat.id}
          cat={cat}
          recommendation={recommendation}
          onProductAdded={showRecommendations}
          onCloseRecommendations={() => setRecommendation(null)}
          onAddRecommendedDrink={(drink) => {
            addItem(drink);
            showRecommendations(drink.id, "bebidas");
          }}
        />
      ))}
    </>
  );
}

function CartButton() {
  const { count, setOpen } = useCart();

  return (
    <button
      className="cart-button"
      onClick={() => setOpen(true)}
      aria-label="Abrir tu pedido"
    >
      CARRITO <span className="cart-count">{count}</span>
    </button>
  );
}

function CartFab() {
  const { count, setOpen } = useCart();

  if (count === 0) return null;

  return (
    <button
      className="cart-fab"
      onClick={() => setOpen(true)}
      aria-label="Ver tu pedido"
    >
      VER PEDIDO <span className="cart-count">{count}</span>
    </button>
  );
}

function Page() {
  const {data:live}=useSuspenseQuery(catalogQuery);
  const marquee = ["BUENAS BURGERS", "CERO ABURRIMIENTO", "MUCHO SABOR"];

  return (
    <>
      <header className="header">
        <a href="#inicio" className="logo">
          ARMÓNICA<span>®</span>
        </a>

        <nav className="nav">
          <a href="#historia">NOSOTROS</a>
          <a href="#redes">REDES</a>
        </nav>

        <CartButton />
      </header>

      <main>
        <section className="hero" id="inicio">
          <video className="hero-video" autoPlay muted loop playsInline>
            <source src={portada} type="video/mp4" />
          </video>

          <div className="hero-overlay" />

          <div className="hero-content">
            <p className="eyebrow hero-eyebrow">
              NO SOMOS UNA HAMBURGUESERÍA MÁS
            </p>

            <h1>
              BURGERS<span>.</span>
              <br />
              DONE
              <br />
              DIFFERENT<span>.</span>
            </h1>

            <div className="hero-bottom">
              <p>
                Sabores sin libreto.
                <br />
                Antojos sin disculpas.
              </p>

              <a href="#menu" className="button button-light">
                DESCUBRE EL MENÚ <span>↓</span>
              </a>
            </div>
          </div>

          <div className="hero-index">IBAGUÉ · COLOMBIA</div>
          <div className="hero-side-label">HECHO PARA LOS QUE SABEN</div>
        </section>

        <div className="marquee" aria-label="Burgers done different">
          <div className="marquee-track">
            {[...marquee, ...marquee].map((m, i) => (
              <span key={i} style={{ display: "contents" }}>
                <span>{m}</span>
                <b>✳</b>
              </span>
            ))}
          </div>
        </div>

        <section className="story section-pad" id="historia">
          <div className="section-kicker">
            <span>01 / NUESTRA FILOSOFÍA</span>
            <span>HECHOS DIFERENTE</span>
          </div>

          <div className="story-layout">
            <div className="story-copy">
              <p className="eyebrow">UNA DECLARACIÓN DE INTENCIONES</p>

              <h2>
                PARECEMOS
                <br />
                CUALQUIER
                <br />
                <span>MARICADA</span>
                <br />
                MENOS UNA
                <br />
                HAMBURGUESERÍA.
              </h2>

              <p className="story-signature">Gracias a Dios.</p>
            </div>

            <div className="story-image-wrap">
              <img
                src={fondo}
                alt="El universo de Armónica Burguer"
                className="story-image"
                loading="lazy"
              />

              <div className="image-stamp">
                <span>ARMÓNICA</span>
                <span>NO RULES, JUST FLAVOR.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="menu-intro" id="menu">
          <div>
            <p className="eyebrow">02 / AQUÍ SE VIENE A COMER</p>

            <h2>
              EL ANTOJO
              <br />
              NO NEGOCIA<span>.</span>
            </h2>
          </div>

          <p>
            Recetas con personalidad, combinaciones sin miedo y sabores que no
            necesitan presentación. Elige tu próximo problema favorito.
          </p>
        </section>

        <OrderStatus />
        <CatalogCategories categories={live.categories} />

        <section className="location-section" id="ubicacion">
          <div className="location-content">
            <p className="eyebrow">VISÍTANOS</p>

            <h2>
              El sabor que buscas, <span>más cerca de ti.</span>
            </h2>

            <p className="location-description">
              Ven a disfrutar la experiencia Armónica Burguer. Te esperamos
              con hamburguesas llenas de sabor y mucho carácter.
            </p>

            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="location-button"
            >
              <span>Cómo llegar</span>
              <span aria-hidden="true">↗</span>
            </a>

            <p className="location-note">Encuéntranos en Google Maps</p>
          </div>

          <div className="location-map">
            <iframe
              src={MAPS_EMBED_URL}
              title="Ubicación de Armónica Burguer en Google Maps"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </main>

      <footer className="footer" id="redes">
        <div className="footer-main">
          <a href="#inicio" className="footer-logo">
            ARMÓNICA<span>®</span>
          </a>

          <p>BURGERS. DONE DIFFERENT.</p>
        </div>

        <div className="footer-links">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
            INSTAGRAM
          </a>

          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M16.7 2h-3.5v13.8a3 3 0 1 1-2.6-3V9.3a6.5 6.5 0 1 0 6.1 6.5V8.7a8 8 0 0 0 4.6 1.5V6.7c-2.6-.2-4.5-2.1-4.6-4.7Z"/></svg>
            TIKTOK
          </a>
          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.5-1 1-1h2.4V2.1L14.1 2C10.5 2 9.7 4.7 9.7 6.4v2.1H7.5v3.8h2.2V22H14v-9.7h3l.4-3.8H14Z"/></svg>
            FACEBOOK
          </a>
        </div>

        <div className="footer-bottom">
          <Link to="/auth">ADMINISTRACIÓN</Link>
          <span>ARMÓNICA BURGUER · IBAGUE, COLOMBIA</span>
          <a href="#inicio">VOLVER ARRIBA ↑</a>
        </div>
      </footer>

      <CartFab />
      <CartDrawer categories={live.categories} />
    </>
  );
}

function Index() {
  return (
    <CartProvider>
      <Page />
    </CartProvider>
  );
}
