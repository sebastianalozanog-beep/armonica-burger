import { useMemo, useState } from "react";
import { Filter, PackageSearch, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminProductCard } from "@/components/AdminProductCard";
import type { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products">;
type Category = Tables<"categories">;
type SortOrder = "recientes" | "az" | "za";

type Props = {
  products: Product[];
  categories: Category[];
  busy: boolean;
  sort: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  onCreate: () => void;
  onEdit: (product: Product) => void;
  onToggle: (product: Product) => void;
  onDelete: (product: Product) => void;
};

export function AdminProductsPanel({
  products,
  categories,
  busy,
  sort,
  onSortChange,
  onCreate,
  onEdit,
  onToggle,
  onDelete,
}: Props) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("todas");
  const [availabilityFilter, setAvailabilityFilter] = useState("todos");
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("es");
    return products.filter((product) => {
      const matchesName = !normalizedSearch || product.name.toLocaleLowerCase("es").includes(normalizedSearch);
      const matchesCategory = categoryFilter === "todas" || product.category_id === categoryFilter;
      const matchesAvailability = availabilityFilter === "todos"
        || (availabilityFilter === "activos" ? product.active : !product.active);
      return matchesName && matchesCategory && matchesAvailability;
    });
  }, [products, search, categoryFilter, availabilityFilter]);

  return (
    <section className="min-w-0 space-y-5" aria-label="Administración de productos">
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 shadow-sm sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-black tracking-tight text-[#211f1b] sm:text-2xl">Productos</h2>
            <span className="rounded-full bg-[#e9e5d9] px-2.5 py-1 text-xs font-extrabold text-[#35442f]">{products.length}</span>
          </div>
          <p className="mt-1 text-sm text-[#746e65]">Busca y administra el catálogo de la tienda.</p>
        </div>
        <Button onClick={onCreate} className="min-h-11 w-full rounded-xl bg-[#35442f] px-4 font-bold text-white hover:bg-[#526447] sm:w-auto">
          <Plus aria-hidden="true" />Crear producto
        </Button>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-[#e4ddcf] bg-[#fffdf8] p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <label className="relative block min-w-0 sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Buscar producto por nombre</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#746e65]" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar producto por nombre"
            className="h-11 w-full min-w-0 rounded-xl border border-[#ded6c8] bg-[#faf7f0] pl-10 pr-3 text-sm text-[#211f1b] outline-none focus:border-[#526447] focus:ring-2 focus:ring-[#526447]/15 placeholder:text-[#8c857b]"
          />
        </label>
        <label className="flex min-w-0 items-center gap-2">
          <Filter className="size-4 shrink-0 text-[#526447]" aria-hidden="true" />
          <span className="sr-only">Filtrar por categoría</span>
          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="h-11 w-full min-w-0 rounded-xl border border-[#ded6c8] bg-white px-3 text-sm font-semibold text-[#302d28] outline-none focus:border-[#526447] focus:ring-2 focus:ring-[#526447]/15"
          >
            <option value="todas">Todas las categorías</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}
          </select>
        </label>
        <label className="min-w-0">
          <span className="sr-only">Filtrar por disponibilidad</span>
          <select
            aria-label="Filtrar por disponibilidad"
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
            className="h-11 w-full min-w-0 rounded-xl border border-[#ded6c8] bg-white px-3 text-sm font-semibold text-[#302d28] outline-none focus:border-[#526447] focus:ring-2 focus:ring-[#526447]/15"
          >
            <option value="todos">Todos los estados</option>
            <option value="activos">Activos</option>
            <option value="inactivos">Inactivos</option>
          </select>
        </label>
        <label className="min-w-0">
          <span className="sr-only">Ordenar productos</span>
          <select
            aria-label="Ordenar productos"
            value={sort}
            onChange={(event) => onSortChange(event.target.value as SortOrder)}
            className="h-11 w-full min-w-0 rounded-xl border border-[#ded6c8] bg-white px-3 text-sm font-semibold text-[#302d28] outline-none focus:border-[#526447] focus:ring-2 focus:ring-[#526447]/15"
          >
            <option value="recientes">Más recientes primero</option>
            <option value="az">A → Z</option>
            <option value="za">Z → A</option>
          </select>
        </label>
      </div>

      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-[#514b43]">{filteredProducts.length} {filteredProducts.length === 1 ? "producto" : "productos"}</p>
        {(search || categoryFilter !== "todas" || availabilityFilter !== "todos") && (
          <button
            type="button"
            className="min-h-10 rounded-lg px-3 text-sm font-bold text-[#526447] hover:bg-[#e9e5d9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526447]"
            onClick={() => { setSearch(""); setCategoryFilter("todas"); setAvailabilityFilter("todos"); }}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {filteredProducts.length ? (
        <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredProducts.map((product) => (
            <AdminProductCard
              key={product.id}
              product={product}
              category={categories.find((category) => category.id === product.category_id)?.title}
              busy={busy}
              onEdit={() => onEdit(product)}
              onToggle={() => onToggle(product)}
              onDelete={() => onDelete(product)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#d8cfbf] bg-[#fffdf8] px-5 py-12 text-center">
          <PackageSearch className="mx-auto size-8 text-[#8c857b]" aria-hidden="true" />
          <p className="mt-3 font-bold text-[#211f1b]">No hay productos con estos filtros.</p>
          <p className="mt-1 text-sm text-[#746e65]">Prueba otra búsqueda o limpia los filtros.</p>
        </div>
      )}
    </section>
  );
}
