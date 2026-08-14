import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Loader2, Package } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import OrderDetails from "@/components/OrderDetails";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n) || 0);

type Order = {
  id: number | string;
  created_at?: string;
  amount?: number;
  payment_status?: string;
  order_status?: string;
};

const statusTone = (s?: string) => {
  const v = (s || "").toLowerCase();
  if (v === "paid" || v === "completed" || v === "delivered") return "text-emerald-500";
  if (v === "pending") return "text-amber-500";
  if (v === "failed" || v === "cancelled") return "text-destructive";
  return "text-muted-foreground";
};

const MyOrdersPage = () => {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Order | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${SUPABASE_URL}/functions/v1/orders-proxy?userId=${encodeURIComponent(String(user.id))}`,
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
  }, [user?.id]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/auth" state={{ redirectTo: "/orders" }} replace />;

  return (
    <main className=" min-h-screen lg:pt-10">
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
                const total = Number(o.amount ?? 0);
                return (
                  <button
                    key={String(o.id)}
                    type="button"
                    onClick={() => setSelected(o)}
                    className="w-full text-left border border-border p-6 hover:border-primary transition-colors"
                  >
                    <div className="flex flex-wrap justify-between gap-4 mb-4">
                      <div>
                        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground">Order</p>
                        <p className="font-mono text-sm">#{o.id}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
                          {o.created_at ? new Date(o.created_at.replace(" ", "T") + "Z").toLocaleString() : "—"}
                        </p>
                        <p className="font-serif text-xl text-gold-gradient">{formatINR(total)}</p>
                      </div>
                    </div>

                    <div className="border-t border-border pt-4 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">Payment</p>
                        <p className={`tracking-[0.15em] uppercase text-xs ${statusTone(o.payment_status)}`}>
                          {o.payment_status ?? "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">Order</p>
                        <p className={`tracking-[0.15em] uppercase text-xs ${statusTone(o.order_status)}`}>
                          {o.order_status ?? "—"}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-xs tracking-[0.2em] uppercase text-primary">View Details →</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Order Details</DialogTitle>
          </DialogHeader>
          {selected && <OrderDetails order={selected} />}
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default MyOrdersPage;
