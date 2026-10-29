import { createFileRoute } from "@tanstack/react-router";
import portada from "@/assets/portada.mp4.asset.json";
import fondo from "@/assets/fondo.jpeg.asset.json";
import clasica from "@/assets/Clasica.png.asset.json";
import tropico from "@/assets/Tropico.png.asset.json";
import soprana from "@/assets/Soprana.png.asset.json";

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

const INSTAGRAM = "https://www.instagram.com/armonicaburguer?stkn=MWZ6NGp0MjBsZGU0OA==";
const TIKTOK = "https://www.tiktok.com/@armonica.burguer?_r=1&_t=ZS-99xpOeoXB5Q";

type Product = {
  name: string;
  price: string;
  desc: string;
  tag?: string;
  img?: string;
  featured?: boolean;
  note?: string;
};

const burgers: Product[] = [
  { name: "CLÁSICA", price: "$20.000", tag: "LA DE SIEMPRE", img: clasica.url, featured: true, desc: "Pan, blend de carne, queso, tocineta, vegetales, cebolla encurtida, salsas." },
  { name: "DORADA", price: "$23.000", tag: "FULL CRUNCH", desc: "Pan, blend de carne, aros de cebolla dorados, doble queso, tocineta, vegetales, salsas." },
  { name: "TROPICO", price: "$23.000", tag: "DULCE Y SALVAJE", img: tropico.url, desc: "Pan, blend de carne, jugosa piña glaseada en salsa de pimienta, queso, tocineta, vegetales, cebolla encurtida, salsas." },
  { name: "SOPRANA", price: "$25.000", tag: "FAVORITA DE LA CASA", img: soprana.url, featured: true, desc: "Pan, blend de carne, pecho de res en birria, queso, vegetales, cebolla encurtida, salsas." },
  { name: "OLIVA", price: "$25.000", tag: "DOBLE PROTEÍNA", desc: "Pan, blend de pollo apanado, pecho de res en birria, queso, tocineta, vegetales, cebolla encurtida, salsas." },
  { name: "TRADICIONAL", price: "$28.000", desc: "Pan, blend de carne, pecho de res en birria, huevito frito, platanito maduro, queso, tocineta, vegetales, cebolla encurtida, salsas." },
  { name: "BRUTAL", price: "$28.000", tag: "SIN MODERACIÓN", desc: "Pan, blend de carne, costilla de cerdo ahumada, triple queso, tocineta, vegetales, cebolla encurtida, salsas." },
  { name: "CARNÍVORA", price: "$28.000", desc: "Doble proteína mixta: blend de carne, blend de pollo apanado, tocineta...", note: "Opción triple carne: $33.000" },
];

const desgranados: Product[] = [
  { name: "CLÁSICO", price: "$15.000", desc: "Papitas salteadas, opción chorizo o salchicha, queso y salsas." },
  { name: "NATIVO", price: "$25.000", desc: "Papitas salteadas, opción chorizo o salchicha, pecho de res en birria, maíz tierno, madurito, tocineta, queso y salsas." },
  { name: "SALVAJE", price: "$28.000", desc: "Papitas salteadas, opción chorizo o salchicha, costilla de cerdo ahumada, aros de cebolla, tocineta, queso y salsas." },
  { name: "ARMÓNICO", price: "$38.000", tag: "PARA DOS", desc: "Papitas salteadas, doble chorizo o salchicha, doble pecho de res en birria, costilla de cerdo ahumada, doble tocineta, maíz tierno, maduro, queso y salsas." },
];

const patacones: Product[] = [
  { name: "SUPREMO", price: "$26.000", desc: "Patacona, pecho de res en birria, maíz tierno, queso, tocineta, rípido." },
  { name: "PICANTE", price: "$26.000", desc: "Patacona, pecho de res en birria, maíz tierno, queso, jalapeño, rípido, tocineta." },
];

const perritos: Product[] = [
  { name: "CLÁSICO", price: "$11.000", desc: "Pan, salchicha, cebolla encurtida, queso y salsas." },
];

function ProductCard({ p, alt }: { p: Product; alt: string }) {
  return (
    <article className={`product-card${p.featured ? " product-featured" : ""}`}>
      <div className={`product-image${p.img ? "" : " product-no-image"}`}>
        {p.img ? (
          <img src={p.img} alt={alt} loading="lazy" />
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
          <span className="product-price">{p.price}</span>
        </div>
        <p>{p.desc}</p>
        {p.note && <p className="product-note">{p.note}</p>}
      </div>
    </article>
  );
}

function Category({
  num, title, sub, items, dark, kind, children,
}: {
  num: string; title: string; sub: string; items: Product[]; dark?: boolean; kind: string; children?: React.ReactNode;
}) {
  return (
    <section className={`menu-section${dark ? " category-dark" : ""}`}>
      <div className="category-heading">
        <div>
          <span className="category-number">{num}</span>
          <h3>{title}</h3>
        </div>
        <p>{sub}</p>
      </div>
      <div className="product-grid">
        {items.map((p) => (
          <ProductCard key={p.name} p={p} alt={`${kind} ${p.name.charAt(0) + p.name.slice(1).toLowerCase()}`} />
        ))}
      </div>
      {children}
    </section>
  );
}

function Index() {
  const marquee = ["BUENAS BURGERS", "CERO ABURRIMIENTO", "MUCHO SABOR"];
  return (
    <>
      <header className="header">
        <a href="#inicio" className="logo">ARMÓNICA<span>®</span></a>
        <nav className="nav">
          <a href="#historia">NOSOTROS</a>
          <a href="#menu">EL MENÚ</a>
          <a href="#redes">REDES</a>
        </nav>
        <a className="header-cta" href="#ubicacion">ENCUÉNTRANOS <span>↗</span></a>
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
              BURGERS<span>.</span><br />DONE<br />DIFFERENT<span>.</span>
            </h1>
            <div className="hero-bottom">
              <p>Sabores sin libreto.<br />Antojos sin disculpas.</p>
              <a href="#menu" className="button button-light">DESCUBRE EL MENÚ <span>↓</span></a>
            </div>
          </div>
          <div className="hero-index">IBAGUÉ · COLOMBIA</div>
          <div className="hero-side-label">HECHO PARA LOS QUE SABEN</div>
        </section>

        <div className="marquee" aria-label="Burgers done different">
          <div className="marquee-track">
            {[...marquee, ...marquee].map((m, i) => (
              <span key={i} style={{ display: "contents" }}>
                <span>{m}</span><b>✳</b>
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
                PARECEMOS<br />CUALQUIER<br /><span>MARICADA</span><br />MENOS UNA<br />HAMBURGUESERÍA.
              </h2>
              <p className="story-signature">Gracias a Dios.</p>
            </div>
            <div className="story-image-wrap">
              <img src={fondo.url} alt="El universo de Armónica Burguer" className="story-image" loading="lazy" />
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
            <h2>EL ANTOJO<br />NO NEGOCIA<span>.</span></h2>
          </div>
          <p>
            Recetas con personalidad, combinaciones sin miedo y sabores que no necesitan presentación.
            Elige tu próximo problema favorito.
          </p>
        </section>

        <Category num="01" title="HAMBURGUESAS" sub="Todas vienen con papitas salteadas." items={burgers} kind="Hamburguesa" />
        <Category num="02" title="DESGRANADOS" sub="Para comer solo. O para compartir. Tú verás." items={desgranados} dark kind="Desgranado" />
        <Category num="03" title="PATACONES" sub="El plátano también juega en primera." items={patacones} kind="Patacón" />
        <Category num="04" title="PERRITOS" sub="Un clásico nunca falla." items={perritos} dark kind="Perrito">
          <div className="toppings">
            <p className="eyebrow">PERSONALIZA TU ANTOJO</p>
            <h3>EXTRAS<span>.</span></h3>
            {["jalapeño", "maíz", "madurito"].map((t) => (
              <div className="topping-row" key={t}>
                <span>Topping de {t}</span>
                <span>$2.000</span>
              </div>
            ))}
          </div>
        </Category>

        <section className="order-section">
          <p className="eyebrow">05 / SE TE HIZO AGUA LA BOCA</p>
          <h2>MENOS MIRAR.<br /><span>MÁS COMER.</span></h2>
          <p>Ya sabes qué quieres. Ahora ve por ello.</p>
          <a className="button button-dark" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
            HAZ TU PEDIDO <span>↗</span>
          </a>
          <small>Consulta disponibilidad y opciones de pedido por nuestros canales.</small>
        </section>

        <section className="location-section" id="ubicacion">
          <div className="location-content">
            <p className="eyebrow">VISÍTANOS</p>
            <h2>El sabor que buscas, <span>más cerca de ti.</span></h2>
            <p className="location-description">
              Ven a disfrutar la experiencia Armónica Burguer. Te esperamos con hamburguesas llenas de sabor y mucho carácter.
            </p>
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=4.4365064,-75.2038233&destination_place_id=ChIJ86O_Z2_FOI4RgGGznciQ0iI"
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
              src="https://maps.google.com/maps?q=4.4365064,-75.2038233&z=16&output=embed"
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
          <a href="#inicio" className="footer-logo">ARMÓNICA<span>®</span></a>
          <p>BURGERS. DONE DIFFERENT.</p>
        </div>
        <div className="footer-links">
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">INSTAGRAM ↗</a>
          <a href={TIKTOK} target="_blank" rel="noopener noreferrer">TIKTOK ↗</a>
        </div>
        <div className="footer-bottom">
          <span>ARMÓNICA BURGUER · IBAGUE, COLOMBIA</span>
          <a href="#inicio">VOLVER ARRIBA ↑</a>
        </div>
      </footer>
    </>
  );
}
