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

- Menu card controls use the shared Button's menu variant with menu-scoped styles in the existing stylesheet. Why: isolate presentation from checkout, recommendation and administrative controls.

- Catalog data lives in `src/data/catalog.ts` (products, variants, extras, prices as numbers, delivery fees, payment methods); UI components never hardcode products or prices. Why: single source of truth, ready to move to Supabase tables later.
- Cart state lives in `src/lib/cart.tsx` (`CartProvider` + `useCart`), persisted to localStorage key `armonica-cart-v1`, loaded in `useEffect` to avoid SSR hydration mismatch. Why: the ordering UI (`src/components/CartDrawer.tsx`) and product cards share one cart.
- Checkout registers orders through a server-validated, idempotent service-role RPC before offering the manual WhatsApp link; customer tracking uses a hashed secret capability stored locally. Why: prevent tampered prices, duplicate submissions and public customer-data access.
- Public catalog loads from Cloud through a publishable server client; local catalog retains definitions and tests. Why: administrator edits must appear to customers without changing source.
- Administration lives under the authenticated layout, uses role-checked server reads and RLS-protected browser mutations. Why: login alone must never grant administrator access.
- Cloud stores categories, products, profiles, protected admin roles, orders, items and cancellation requests; guest mutation SQL functions are service-role-only and cancellation reviews require an authenticated admin. Why: prevent public access to customer data and unauthorized cancellation.
- Burger customization uses a Radix modal and separate added/dismissed callbacks. Why: contain keyboard focus and show recommendations only after adding a burger.

- Administrative product cards and drink recommendations use dedicated presentation components backed by existing catalog data; order labels share formatOrderNumber. Why: keep actions, prices and persisted IDs unchanged while presenting consistent consecutive labels.
