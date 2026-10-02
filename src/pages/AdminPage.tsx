import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import OrderDetails from "@/components/OrderDetails";
import { useAuth } from "@/hooks/useAuth";
import BlogManager from "@/components/admin/BlogManager";

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

type Tab = "overview" | "users" | "products" | "orders" | "blogs";

type ApiUser = {
  id?: number | string;
  name?: string;
  email?: string;
  created_at?: string;
};

type ApiProduct = {
  id: number | string;
  name: string;
  description?: string;
  price: number;
  stock?: number;
  image?: string;
  category?: string;
  created_at?: string;
};

type ApiOrder = {
  id: number | string;
  user_id?: number | string;
  customer_name?: string;
  customer_email?: string;
  name?: string;
  email?: string;
  total?: number;
  amount?: number;
  status?: string;
  order_status?: string;
  payment_status?: string;
  created_at?: string;
  items?: unknown;
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

async function fetchJson<T>(resource: "users" | "products" | "orders"): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-proxy?resource=${resource}`, {
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.ok === false) {
      return { data: null, error: json?.error || `Request failed (${res.status})` };
    }
    return { data: (json?.data ?? json) as T, error: null };
  } catch (e) {
    return { data: null, error: e instanceof Error ? e.message : "Network error" };
  }
}

const ORDER_STATUSES = ["Received", "In Transit", "Delivered", "Unable to Reach"] as const;

async function updateOrderStatus(id: string | number, order_status: string) {
  const res = await fetch(
    `${SUPABASE_URL}/functions/v1/admin-proxy?resource=orders&id=${encodeURIComponent(String(id))}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
      body: JSON.stringify({ order_status }),
    }
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.ok === false) throw new Error(json?.error || `Request failed (${res.status})`);
  return json;
}

const AdminPage = () => {
  const { user, loading: authLoading } = useAuth();
  const isAdmin =
    user?.is_admin === true || user?.is_admin === 1 || user?.is_admin === "1";
  const [tab, setTab] = useState<Tab>("overview");
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [errors, setErrors] = useState<{ users?: string; products?: string; orders?: string }>({});
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<ApiOrder | null>(null);
  const [savingId, setSavingId] = useState<string | number | null>(null);

  const handleStatusChange = async (id: string | number, status: string) => {
    setSavingId(id);
    const prev = orders;
    setOrders((cur) =>
      cur.map((o) => (o.id === id ? { ...o, order_status: status, status } : o))
    );
    try {
      await updateOrderStatus(id, status);
      toast.success(`Order #${id} marked "${status}"`);
    } catch (e) {
      setOrders(prev);
      toast.error(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setSavingId(null);
    }
  };



  const loadAll = async () => {
    setLoading(true);
    const [u, p, o] = await Promise.all([
      fetchJson<{ users?: ApiUser[] }>("users"),
      fetchJson<{ products?: ApiProduct[] }>("products"),
      fetchJson<{ orders?: ApiOrder[] }>("orders"),
    ]);
    setUsers(u.data?.users ?? []);
    setProducts(p.data?.products ?? []);
    setOrders(o.data?.orders ?? []);
    setErrors({
      users: u.error ?? undefined,
      products: p.error ?? undefined,
      orders: o.error ?? undefined,
    });
    setLoading(false);
  };

  useEffect(() => {
    if (isAdmin) loadAll();
  }, [isAdmin]);

  const revenue = useMemo(
    () =>
      orders
        .filter((o) => (o.status ?? "").toLowerCase() !== "cancelled")
        .reduce((s, o) => s + (Number(o.amount ?? o.total) || 0), 0),
    [orders]
  );

  if (authLoading) {
    return (
      <main className="pt-20 min-h-screen px-6 py-24">
        <p className="max-w-6xl mx-auto text-sm text-muted-foreground">Loading…</p>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="pt-20 min-h-screen px-6 py-24">
        <div className="max-w-md mx-auto text-center">
          <div className="divider-gold mb-6" />
          <h1 className="text-3xl font-serif mb-4">Restricted</h1>
          <p className="text-sm text-muted-foreground mb-8">
            This area is available to IDEXCY administrators only.
          </p>
          <Link
            to="/"
            className="inline-block text-xs tracking-[0.2em] uppercase border border-border px-6 py-3 hover:border-primary transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-20 min-h-screen">
      <section className="py-16 lg:py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="divider-gold mb-6" />
          <div className="flex items-start justify-between gap-6 flex-wrap mb-3">
            <h1 className="text-4xl md:text-5xl font-serif">Admin Panel</h1>
            <button
              onClick={() => {
                loadAll();
                toast.success("Refreshing…");
              }}
              className="text-xs tracking-[0.2em] uppercase border border-border px-4 py-2 hover:border-primary"
            >
              Refresh
            </button>
          </div>
          <p className="text-muted-foreground text-sm mb-10">
            Live data from the IDEXCY backend. Access is currently open — add restrictions later.
          </p>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-border mb-8 overflow-x-auto">
            {(["overview", "users", "products", "orders", "blogs"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-5 py-3 text-xs tracking-[0.2em] uppercase transition-colors whitespace-nowrap ${
                  tab === t
                    ? "text-primary border-b-2 border-primary -mb-px"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {loading && (
            <p className="text-sm text-muted-foreground">Loading…</p>
          )}

          {/* Overview */}
          {!loading && tab === "overview" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard label="Users" value={errors.users ? "—" : users.length} />
              <StatCard label="Products" value={errors.products ? "—" : products.length} />
              <StatCard label="Orders" value={errors.orders ? "—" : orders.length} />
              <StatCard label="Revenue" value={errors.orders ? "—" : formatINR(revenue)} />
            </div>
          )}

          {/* Users */}
          {!loading && tab === "users" && (
            <ApiSection error={errors.users} count={users.length} label="user">
              <table className="w-full text-sm">
                <thead className="bg-secondary text-xs tracking-[0.15em] uppercase text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3">ID</th>
                    <th className="text-left px-4 py-3">Name</th>
                    <th className="text-left px-4 py-3">Email</th>
                    <th className="text-left px-4 py-3">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={String(u.id ?? i)} className="border-t border-border">
                      <td className="px-4 py-3 font-mono text-xs">{u.id ?? "—"}</td>
                      <td className="px-4 py-3">{u.name ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ApiSection>
          )}

          {/* Products */}
          {!loading && tab === "products" && (
            <ApiSection error={errors.products} count={products.length} label="product">
              <table className="w-full text-sm">
                <thead className="bg-secondary text-xs tracking-[0.15em] uppercase text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3">ID</th>
                    <th className="text-left px-4 py-3">Name</th>
                    <th className="text-left px-4 py-3">Category</th>
                    <th className="text-right px-4 py-3">Price</th>
                    <th className="text-right px-4 py-3">Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={String(p.id)} className="border-t border-border">
                      <td className="px-4 py-3 font-mono text-xs">{p.id}</td>
                      <td className="px-4 py-3">
                        <div>{p.name}</div>
                        {p.description && (
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {p.description}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{p.category ?? "—"}</td>
                      <td className="px-4 py-3 text-right">{formatINR(p.price)}</td>
                      <td className="px-4 py-3 text-right">{p.stock ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ApiSection>
          )}

          {/* Blogs */}
          {!loading && tab === "blogs" && <BlogManager />}

          {/* Orders */}
          {!loading && tab === "orders" && (
            <ApiSection error={errors.orders} count={orders.length} label="order">
              <table className="w-full text-sm">
                <thead className="bg-secondary text-xs tracking-[0.15em] uppercase text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3">ID</th>
                    <th className="text-left px-4 py-3">Date</th>
                    <th className="text-left px-4 py-3">Customer</th>
                    <th className="text-right px-4 py-3">Total</th>
                    <th className="text-left px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr
                      key={String(o.id)}
                      onClick={() => setSelectedOrder(o)}
                      className="border-t border-border cursor-pointer hover:bg-secondary/50"
                    >
                      <td className="px-4 py-3 font-mono text-xs">{o.id}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {o.created_at ? new Date(o.created_at).toLocaleString() : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div>{o.customer_name ?? o.name ?? `User #${o.user_id ?? "—"}`}</div>
                        {(o.customer_email ?? o.email) && (
                          <div className="text-xs text-muted-foreground">{o.customer_email ?? o.email}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">{formatINR(Number((o as any).amount ?? o.total) || 0)}</td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={
                            ORDER_STATUSES.includes(
                              ((o as any).order_status ?? o.status) as typeof ORDER_STATUSES[number]
                            )
                              ? ((o as any).order_status ?? o.status)
                              : ""
                          }
                          disabled={savingId === o.id}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          className="bg-background border border-border px-3 py-2 text-xs tracking-widest uppercase focus:outline-none focus:border-primary disabled:opacity-50"
                        >
                          <option value="" disabled>
                            {o.status ?? (o as any).order_status ?? "—"}
                          </option>
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ApiSection>
          )}
        </div>
      </section>

      <Dialog open={!!selectedOrder} onOpenChange={(o) => !o && setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Order Details</DialogTitle>
          </DialogHeader>
          {selectedOrder && <OrderDetails order={selectedOrder as any} />}
        </DialogContent>
      </Dialog>
    </main>
  );
};

const StatCard = ({ label, value }: { label: string; value: string | number }) => (
  <div className="border border-border p-6 bg-card">
    <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3">{label}</p>
    <p className="text-3xl font-serif text-gold-gradient">{value}</p>
  </div>
);

const ApiSection = ({
  error,
  count,
  label,
  children,
}: {
  error?: string;
  count: number;
  label: string;
  children: React.ReactNode;
}) => {
  if (error) {
    return (
      <div className="border border-destructive/40 bg-destructive/10 p-6 text-sm">
        <p className="text-xs tracking-[0.2em] uppercase text-destructive mb-2">API Error</p>
        <p className="text-muted-foreground font-mono text-xs break-all">{error}</p>
      </div>
    );
  }
  return (
    <div>
      <h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-6">
        {count} {label}{count === 1 ? "" : "s"}
      </h2>
      <div className="border border-border overflow-x-auto">{children}</div>
    </div>
  );
};

export default AdminPage;
