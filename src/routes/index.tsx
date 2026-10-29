import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import portada from "@/assets/portada.mp4.asset.json";
import fondo from "@/assets/fondo.jpeg.asset.json";
import { CartProvider, useCart } from "@/lib/cart";
import { CartDrawer } from "@/components/CartDrawer";
import {
  catalog,
  extras,
  formatPrice,
  INSTAGRAM_URL,
  TIKTOK_URL,
  MAPS_URL,
  MAPS_EMBED_URL,
  type Category as CategoryData,
  type Product,
} from "@/data/catalog";

const TITLE = "Armónica Burguer — Burgers Done Different";
const DESC =
  "Armónica Burguer. Hamburguesas, desgranados, patacones y mucho sabor. Burgers done different.";

export const Route = createFileRoute("/")({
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

function ProductCard({ p, kind }: { p: Product; kind: string }) {
  const { addItem } = useCart();
  const [variantId, setVariantId] = useState(p.variants?.[0]?.id);
  const variant = p.variants?.find((v) => v.id === variantId);
  const price = variant?.price ?? p.price;

  return (
    <article className={`product-card${p.featured ? " product-featured" : ""}`}>
      <div className={`product-image${p.img ? "" : " product-no-image"}`}>
        {p.img ? (
          <img src={p.img} alt={`${kind} ${p.name.charAt(0) + p.name.slice(1).toLowerCase()}`} loading="lazy" />
        ) : (
          <span className="placeholder-word">
            {p.name}
            <span>®</span>
          </span>
        )}
        {p.tag && <span className="product-tag">{p.tag}</span>}
      </div>
      <div className="product-info">
        <div className="product-title-row">
          <h4>{p.name}</h4>
          <span className="product-price">{formatPrice(price)}</span>
        </div>
        <p>{p.desc}</p>
        {p.note && <p className="product-note">{p.note}</p>}
        {p.variants && (
          <div className="variant-picker" role="radiogroup" aria-label={`Variante de ${p.name}`}>
            {p.variants.map((v) => (
              <button
                key={v.id}
                className={variantId === v.id ? "active" : ""}
                onClick={() => setVariantId(v.id)}
              >
                {v.label} · {formatPrice(v.price)}
              </button>
            ))}
          </div>
        )}
        <button className="add-btn" onClick={() => addItem(p, variant)}>
          AGREGAR <span>+</span>
        </button>
      </div>
    </article>
  );
}

function Category({ cat }: { cat: CategoryData }) {
  const products = cat.products.filter((p) => p.active);
  return (
    <section className={`menu-section${cat.dark ? " category-dark" : ""}`}>
      <div className="category-heading">
        <div>
          <span className="category-number">{cat.num}</span>
          <h3>{cat.title}</h3>
        </div>
        <p>{cat.sub}</p>
      </div>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} p={p} kind={cat.kind} />
        ))}
      </div>
      {cat.id === "perritos" && <Extras />}
    </section>
  );
}

function Extras() {
  const { addItem } = useCart();
  return (
    <div className="toppings">
      <p className="eyebrow">PERSONALIZA TU ANTOJO</p>
      <h3>
        EXTRAS<span>.</span>
      </h3>
      {extras.map((extra) => (
        <div className="topping-row" key={extra.id}>
          <span>{extra.name}</span>
          <span>{formatPrice(extra.price)}</span>
          <button className="add-btn add-btn-small" onClick={() => addItem(extra)}>
            AGREGAR <span>+</span>
          </button>
        </div>
      ))}
    </div>
  );
}

function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button className="cart-button" onClick={() => setOpen(true)} aria-label="Abrir tu pedido">
      CARRITO <span className="cart-count">{count}</span>
    </button>
  );
}

function CartFab() {
  const { count, setOpen } = useCart();
  if (count === 0) return null;
  return (
    <button className="cart-fab" onClick={() => setOpen(true)} aria-label="Ver tu pedido">
      VER PEDIDO <span className="cart-count">{count}</span>
    </button>
  );
}

function Page() {
  const marquee = ["BUENAS BURGERS", "CERO ABURRIMIENTO", "MUCHO SABOR"];
  return (
    <>
      <header className="header">
        <a href="#inicio" className="logo">
          ARMÓNICA<span>®</span>
        </a>
        <nav className="nav">
          <a href="#historia">NOSOTROS</a>
          <a href="#menu">EL MENÚ</a>
          <a href="#redes">REDES</a>
        </nav>
        <CartButton />
      </header>

      <main>
        <section className="hero" id="inicio">
          <video className="hero-video" autoPlay muted loop playsInline>
            <source src={portada.url} type="video/mp4" />
          </video>
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="eyebrow hero-eyebrow">NO SOMOS UNA HAMBURGUESERÍA MÁS</p>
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
                src={fondo.url}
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
            Recetas con personalidad, combinaciones sin miedo y sabores que no necesitan
            presentación. Elige tu próximo problema favorito.
          </p>
        </section>

        {catalog.map((cat) => (
          <Category key={cat.id} cat={cat} />
        ))}

        <section className="location-section" id="ubicacion">
          <div className="location-content">
            <p className="eyebrow">VISÍTANOS</p>
            <h2>
              El sabor que buscas, <span>más cerca de ti.</span>
            </h2>
            <p className="location-description">
              Ven a disfrutar la experiencia Armónica Burguer. Te esperamos con hamburguesas
              llenas de sabor y mucho carácter.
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
            INSTAGRAM ↗
          </a>
          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer">
            TIKTOK ↗
          </a>
        </div>
        <div className="footer-bottom">
          <span>ARMÓNICA BURGUER · IBAGUE, COLOMBIA</span>
          <a href="#inicio">VOLVER ARRIBA ↑</a>
        </div>
      </footer>

      <CartFab />
      <CartDrawer />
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
