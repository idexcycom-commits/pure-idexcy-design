
The user wants a shopping cart system: a cart icon in the navbar, "Add to Cart" on the product page that adds the item and navigates to a cart page, and a checkout/payment selection flow.

Since this involves payments, I need to follow the payments workflow: run eligibility check first, then recommend a provider. But the user is asking for a cart + payment selection page UI flow primarily. I'll plan the cart UI with React Context (no DB needed for cart state — localStorage), a `/cart` page, and a `/checkout` page with payment method selection. For actual payment processing, I'll recommend enabling Lovable's built-in payments after the UI is in place.

Product is dark chocolate (physical product) → Shopify would be the right fit for real fulfillment, but the user just asked for a "payment selection" page, not full e-commerce. I'll build the UI flow first and surface payment-provider setup as a follow-up.

## Plan: Shopping Cart + Checkout Flow

### What you'll get
- **Cart icon in navbar** with a live item-count badge
- **"Add to Cart" button** on the Product page actually adds the IDEXCY bar and routes to `/cart`
- **Cart page** (`/cart`) — line items, quantity +/−, remove, subtotal, "Proceed to Checkout"
- **Checkout page** (`/checkout`) — order summary + payment method selection (Card, UPI, Cash on Delivery) and a "Place Order" confirmation screen
- Cart persists in `localStorage` so it survives page reloads

### Files to create
- `src/hooks/useCart.tsx` — `CartProvider` + `useCart()` (items, add, remove, updateQty, clear, totals); persisted to localStorage
- `src/pages/CartPage.tsx` — line items, quantity controls, subtotal, checkout CTA, empty state
- `src/pages/CheckoutPage.tsx` — shipping summary placeholder, payment method radio group (Card / UPI / Cash on Delivery), Place Order button → success state
- `src/components/CartIcon.tsx` — bag icon with count badge (lucide `ShoppingBag`)

### Files to edit
- `src/App.tsx` — wrap in `CartProvider`, add `/cart` and `/checkout` routes
- `src/components/Navbar.tsx` — add `CartIcon` linking to `/cart` (desktop + mobile menu)
- `src/pages/ProductPage.tsx` — wire "Add to Cart" to `addItem(...)` + navigate to `/cart`; remove "Coming soon"

### Design (matches existing luxury aesthetic)
- Black background, gold accents, Playfair serif headings, Outfit body
- Generous whitespace, thin gold dividers, uppercase tracked labels
- Quantity controls as minimal `−  1  +` in bordered box
- Payment options as bordered selectable cards with gold ring when active

### Note on real payments
This plan delivers the **UI flow and payment selection screen**. It does not yet process real money. Once you approve, I can next run the payments eligibility check and enable Lovable's built-in payments (recommended for a physical chocolate product: **Shopify**, since it handles inventory, shipping and tax for physical goods).
