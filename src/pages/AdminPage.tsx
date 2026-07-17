import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  getProducts,
  upsertProduct,
  deleteProduct,
  getOrders,
  updateOrder,
  deleteOrder,
  type Product,
  type Order,
} from "@/lib/adminStore";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

type Tab = "overview" | "products" | "orders";

const emptyProduct = (): Product => ({
  id: "",
  name: "",
  price: 0,
  description: "",
  stock: 0,
});

const AdminPage = () => {
  const [tab, setTab] = useState<Tab>("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);

  const refresh = () => {
    setProducts(getProducts());
    setOrders(getOrders());
  };

  useEffect(() => {
    refresh();
    (async () => {
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });
      if (!error) setUserCount(count ?? 0);
    })();
  }, []);

  const revenue = useMemo(
    () => orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0),
    [orders]
  );

  const saveProduct = () => {
    if (!editing) return;
    if (!editing.id.trim() || !editing.name.trim()) {
      toast.error("ID and name are required");
      return;
    }
    upsertProduct({ ...editing, price: Number(editing.price) || 0, stock: Number(editing.stock) || 0 });
    setEditing(null);
    refresh();
    toast.success("Product saved");
  };

  const removeProduct = (id: string) => {
    if (!confirm("Delete this product?")) return;
    deleteProduct(id);
    refresh();
  };

  const changeOrderStatus = (id: string, status: Order["status"]) => {
    updateOrder(id, { status });
    refresh();
    if (viewOrder?.id === id) setViewOrder({ ...viewOrder, status });
  };

  const removeOrder = (id: string) => {
    if (!confirm("Delete this order?")) return;
    deleteOrder(id);
    if (viewOrder?.id === id) setViewOrder(null);
    refresh();
  };

  return (
    <main className="pt-20 min-h-screen">
      <section className="py-16 lg:py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="divider-gold mb-6" />
          <h1 className="text-4xl md:text-5xl font-serif mb-3">Admin Panel</h1>
          <p className="text-muted-foreground text-sm mb-10">
            Manage products, orders, and view store stats. Access is currently open — add restrictions later.
          </p>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-border mb-8">
            {(["overview", "products", "orders"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-5 py-3 text-xs tracking-[0.2em] uppercase transition-colors ${
                  tab === t
                    ? "text-primary border-b-2 border-primary -mb-px"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Overview */}
          {tab === "overview" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard label="Users" value={userCount ?? "—"} />
              <StatCard label="Products" value={products.length} />
              <StatCard label="Orders" value={orders.length} />
              <StatCard label="Revenue" value={formatINR(revenue)} />
            </div>
          )}

          {/* Products */}
          {tab === "products" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground">
                  {products.length} product{products.length === 1 ? "" : "s"}
                </h2>
                <button
                  onClick={() => setEditing(emptyProduct())}
                  className="inline-flex items-center gap-2 bg-gold-gradient text-primary-foreground px-5 py-2.5 text-xs tracking-[0.2em] uppercase hover:opacity-90"
                >
                  <Plus size={14} /> Add Product
                </button>
              </div>

              <div className="border border-border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary text-xs tracking-[0.15em] uppercase text-muted-foreground">
                    <tr>
                      <th className="text-left px-4 py-3">Name</th>
                      <th className="text-left px-4 py-3">ID</th>
                      <th className="text-right px-4 py-3">Price</th>
                      <th className="text-right px-4 py-3">Stock</th>
                      <th className="text-right px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                          No products yet.
                        </td>
                      </tr>
                    )}
                    {products.map((p) => (
                      <tr key={p.id} className="border-t border-border">
                        <td className="px-4 py-3">{p.name}</td>
                        <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{p.id}</td>
                        <td className="px-4 py-3 text-right">{formatINR(p.price)}</td>
                        <td className="px-4 py-3 text-right">{p.stock ?? 0}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => setEditing({ ...p })}
                              className="p-2 hover:text-primary"
                              aria-label="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => removeProduct(p.id)}
                              className="p-2 hover:text-destructive"
                              aria-label="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders */}
          {tab === "orders" && (
            <div>
              <h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-6">
                {orders.length} order{orders.length === 1 ? "" : "s"}
              </h2>
              <div className="border border-border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary text-xs tracking-[0.15em] uppercase text-muted-foreground">
                    <tr>
                      <th className="text-left px-4 py-3">Date</th>
                      <th className="text-left px-4 py-3">Customer</th>
                      <th className="text-left px-4 py-3">Items</th>
                      <th className="text-right px-4 py-3">Total</th>
                      <th className="text-left px-4 py-3">Status</th>
                      <th className="text-right px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                          No orders yet.
                        </td>
                      </tr>
                    )}
                    {orders.map((o) => (
                      <tr key={o.id} className="border-t border-border">
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(o.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <div>{o.customer.name}</div>
                          <div className="text-xs text-muted-foreground">{o.customer.email}</div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {o.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                        </td>
                        <td className="px-4 py-3 text-right">{formatINR(o.total)}</td>
                        <td className="px-4 py-3">
                          <select
                            value={o.status}
                            onChange={(e) => changeOrderStatus(o.id, e.target.value as Order["status"])}
                            className="bg-background border border-border text-xs uppercase tracking-widest px-2 py-1"
                          >
                            {["pending", "paid", "shipped", "delivered", "cancelled"].map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => setViewOrder(o)}
                              className="text-xs tracking-[0.15em] uppercase text-primary hover:opacity-80"
                            >
                              View
                            </button>
                            <button
                              onClick={() => removeOrder(o.id)}
                              className="p-1 hover:text-destructive"
                              aria-label="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Product Edit Modal */}
      {editing && (
        <Modal onClose={() => setEditing(null)} title={editing.id ? "Edit Product" : "Add Product"}>
          <div className="space-y-4">
            <Field label="ID (slug)">
              <input
                value={editing.id}
                onChange={(e) => setEditing({ ...editing, id: e.target.value })}
                className="w-full bg-background border border-border px-3 py-2"
                placeholder="idexcy-dark-75"
              />
            </Field>
            <Field label="Name">
              <input
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full bg-background border border-border px-3 py-2"
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (₹)">
                <input
                  type="number"
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full bg-background border border-border px-3 py-2"
                />
              </Field>
              <Field label="Stock">
                <input
                  type="number"
                  value={editing.stock ?? 0}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                  className="w-full bg-background border border-border px-3 py-2"
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                value={editing.description ?? ""}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                rows={3}
                className="w-full bg-background border border-border px-3 py-2"
              />
            </Field>
            <Field label="Image URL (optional)">
              <input
                value={editing.image ?? ""}
                onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                className="w-full bg-background border border-border px-3 py-2"
              />
            </Field>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={saveProduct}
                className="bg-gold-gradient text-primary-foreground px-5 py-2.5 text-xs tracking-[0.2em] uppercase hover:opacity-90"
              >
                Save
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Order Detail Modal */}
      {viewOrder && (
        <Modal onClose={() => setViewOrder(null)} title={`Order · ${viewOrder.id.slice(0, 12)}`}>
          <div className="space-y-5 text-sm">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">Customer</p>
              <p className="font-serif text-base">{viewOrder.customer.name}</p>
              <p className="text-muted-foreground">{viewOrder.customer.email}</p>
              <p className="text-muted-foreground">{viewOrder.customer.phone}</p>
              <p className="text-muted-foreground whitespace-pre-line">{viewOrder.customer.location}</p>
            </div>
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Items</p>
              <div className="border border-border divide-y divide-border">
                {viewOrder.items.map((i) => (
                  <div key={i.id} className="flex justify-between px-3 py-2">
                    <span>{i.name} × {i.quantity}</span>
                    <span>{formatINR(i.price * i.quantity)}</span>
                  </div>
                ))}
                <div className="flex justify-between px-3 py-2 bg-secondary">
                  <span className="text-xs tracking-[0.2em] uppercase">Total</span>
                  <span className="font-serif text-gold-gradient">{formatINR(viewOrder.total)}</span>
                </div>
              </div>
            </div>
            {viewOrder.paymentId && (
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">Payment ID</p>
                <p className="font-mono text-xs">{viewOrder.paymentId}</p>
              </div>
            )}
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Status</p>
              <select
                value={viewOrder.status}
                onChange={(e) => changeOrderStatus(viewOrder.id, e.target.value as Order["status"])}
                className="bg-background border border-border px-3 py-2 uppercase tracking-widest text-xs"
              >
                {["pending", "paid", "shipped", "delivered", "cancelled"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
};

const StatCard = ({ label, value }: { label: string; value: string | number }) => (
  <div className="border border-border p-6 bg-card">
    <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3">{label}</p>
    <p className="text-3xl font-serif text-gold-gradient">{value}</p>
  </div>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="block text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">{label}</span>
    {children}
  </label>
);

const Modal = ({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
    <div className="bg-card border border-border max-w-lg w-full max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center border-b border-border px-6 py-4">
        <h3 className="font-serif text-lg">{title}</h3>
        <button onClick={onClose} aria-label="Close" className="text-muted-foreground hover:text-foreground">
          <X size={18} />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

export default AdminPage;
