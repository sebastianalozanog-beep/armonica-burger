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
- Orders are sent via a prefilled WhatsApp message (`wa.me/573102998398`); no backend stores orders yet. Delivery fees stay "por confirmar" until `DELIVERY_FEES` in catalog.ts is filled. Why: never present unconfirmed fees as final.
