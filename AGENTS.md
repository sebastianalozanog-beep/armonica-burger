<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture

- Catalog data lives in `src/data/catalog.ts` (products, variants, extras, prices as numbers, delivery fees, payment methods); UI components never hardcode products or prices. Why: single source of truth, ready to move to Supabase tables later.
- Cart state lives in `src/lib/cart.tsx` (`CartProvider` + `useCart`), persisted to localStorage key `armonica-cart-v1`, loaded in `useEffect` to avoid SSR hydration mismatch. Why: the ordering UI (`src/components/CartDrawer.tsx`) and product cards share one cart.
- Orders currently use a prefilled WhatsApp message (`wa.me/573102998398`); Cloud order storage exists but is not wired into checkout. Delivery fees stay "por confirmar" until confirmed. Why: never imply persistence or confirmed delivery fees before integration.
- Cloud stores categories, products, profiles, protected admin roles, orders, items and cancellation requests; guest mutation SQL functions are service-role-only and cancellation reviews require an authenticated admin. Why: prevent public access to customer data and unauthorized cancellation.
