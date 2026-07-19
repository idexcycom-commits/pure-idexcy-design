import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Loader2, Package } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n) || 0);

type OrderItem = {
  productId?: number | string;
  product_id?: number | string;
  name?: string;
  quantity?: number;
  price?: number;
};

type Order = {
  id: number | string;
  created_at?: string;
  createdAt?: string;
  total?: number;
  amount?: number;
  status?: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  shipping_address?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_pincode?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  items?: OrderItem[] | string;
};

const parseItems = (items: Order["items"]): OrderItem[] => {
  if (!items) return [];
  if (typeof items === "string") {
    try { return JSON.parse(items); } catch { return []; }
  }
  return items;
};

const MyOrdersPage = () => {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${SUPABASE_URL}/functions/v1/orders-proxy?userId=${encodeURIComponent(String(user.id ?? ""))}`,
          {
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
            },
          }
        );
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json?.ok === false) {
          throw new Error(json?.error || `Request failed (${res.status})`);
        }
        const data = json?.data ?? json;
        const list: Order[] = Array.isArray(data) ? data : data?.orders ?? [];
        setOrders(list);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load orders");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/auth" state={{ redirectTo: "/orders" }} replace />;

  return (
    <main className="pt-20 min-h-screen">
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="divider-gold mb-8" />
          <h1 className="text-4xl md:text-5xl font-serif mb-4">My Orders</h1>
          <p className="text-muted-foreground mb-12">Orders placed with your account.</p>

          {loading && (
            <div className="flex items-center gap-3 text-muted-foreground text-sm">
              <Loader2 size={16} className="animate-spin" /> Loading orders…
            </div>
          )}

          {!loading && error && (
            <div className="border border-destructive/40 bg-destructive/10 p-6 text-sm">
              <p className="text-xs tracking-[0.2em] uppercase text-destructive mb-2">Error</p>
              <p className="text-muted-foreground font-mono text-xs break-all">{error}</p>
            </div>
          )}

          {!loading && !error && orders.length === 0 && (
            <div className="border border-border p-12 text-center">
              <Package size={40} className="mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-8">You haven't placed any orders yet.</p>
              <Link
                to="/product"
                className="inline-block bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase hover:opacity-90"
              >
                Shop Now
              </Link>
            </div>
          )}

          {!loading && !error && orders.length > 0 && (
            <div className="space-y-6">
              {orders.map((o) => {
                const items = parseItems(o.items);
                const date = o.created_at ?? o.createdAt;
                const total = Number(o.total ?? o.amount ?? 0);
                const address = [o.shipping_address ?? o.address, o.shipping_city ?? o.city, o.shipping_state ?? o.state, o.shipping_pincode ?? o.pincode]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <div key={String(o.id)} className="border border-border p-6">
                    <div className="flex flex-wrap justify-between gap-4 mb-4">
                      <div>
                        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground">Order</p>
                        <p className="font-mono text-sm">#{o.id}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
                          {date ? new Date(date).toLocaleString() : "—"}
                        </p>
                        <p className="font-serif text-xl text-gold-gradient">{formatINR(total)}</p>
                      </div>
                    </div>

                    <div className="border-t border-border pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Items</p>
                        {items.length === 0 ? (
                          <p className="text-muted-foreground">—</p>
                        ) : (
                          <ul className="space-y-1">
                            {items.map((it, i) => (
                              <li key={i} className="text-muted-foreground">
                                {(it.name ?? `Product #${it.productId ?? it.product_id ?? ""}`)} × {it.quantity ?? 1}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div>
                        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Delivery</p>
                        <p className="text-muted-foreground">{o.customer_name ?? "—"}</p>
                        <p className="text-muted-foreground">{o.customer_phone ?? ""}</p>
                        <p className="text-muted-foreground">{address || "—"}</p>
                      </div>
                    </div>

                    <div className="border-t border-border mt-4 pt-4 flex flex-wrap justify-between gap-4 text-xs text-muted-foreground">
                      <span className="tracking-[0.2em] uppercase">Status: {o.status ?? "paid"}</span>
                      {o.razorpay_payment_id && (
                        <span className="font-mono">Payment: {o.razorpay_payment_id}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default MyOrdersPage;
