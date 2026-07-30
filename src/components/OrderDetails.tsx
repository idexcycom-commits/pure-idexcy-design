import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

type AnyOrder = Record<string, any>;


const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between gap-6 py-2 border-b border-border last:border-0">
    <span className="text-xs tracking-[0.2em] uppercase text-muted-foreground">{label}</span>
    <span className="text-sm text-right break-all">{value ?? "—"}</span>
  </div>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="border border-border p-5">
    <h3 className="text-xs tracking-[0.2em] uppercase text-primary mb-3">{title}</h3>
    <div>{children}</div>
  </div>
);

const parseMaybeJson = (v: any) => {
  if (!v) return null;
  if (typeof v === "object") return v;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
};

const OrderDetails = ({ order: initialOrder }: { order: AnyOrder }) => {
  const [order, setOrder] = useState<AnyOrder>(initialOrder);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOrder(initialOrder);
    const id = initialOrder?.id;
    if (id === undefined || id === null) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${SUPABASE_URL}/functions/v1/orders-proxy?orderId=${encodeURIComponent(String(id))}`,
          { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
        );
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json?.ok === false) throw new Error(json?.error || `Request failed (${res.status})`);
        const data = json?.data ?? json;
        const full = data?.order ?? (Array.isArray(data) ? data[0] : data);
        if (!cancelled && full && typeof full === "object") {
          setOrder({ ...initialOrder, ...full });
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load order details");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialOrder]);

  const customer = parseMaybeJson(order.customer) ?? {
    name: order.customer_name,
    email: order.customer_email,
    phone: order.customer_phone ?? order.phone,
  };
  const shipping = parseMaybeJson(order.shipping) ?? {
    address: order.address,
    city: order.city,
    state: order.state,
    pincode: order.pincode,
  };
  const razorpay = parseMaybeJson(order.razorpay) ?? {
    razorpay_order_id: order.razorpay_order_id,
    razorpay_payment_id: order.razorpay_payment_id,
    razorpay_signature: order.razorpay_signature,
  };
  const items: any[] = Array.isArray(order.items)
    ? order.items
    : parseMaybeJson(order.items) ?? [];

  const total = Number(order.amount ?? order.total ?? 0);

  return (
    <div className="space-y-5">
      {loading && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 size={14} className="animate-spin" /> Loading full details…
        </div>
      )}
      {error && (
        <p className="text-xs text-destructive break-all">{error}</p>
      )}
      <Section title="Order">

        <Row label="Order ID" value={<span className="font-mono">#{order.id}</span>} />
        <Row
          label="Date"
          value={
            order.created_at
              ? new Date(String(order.created_at).replace(" ", "T") + "Z").toLocaleString()
              : "—"
          }
        />
        <Row label="Amount" value={<span className="text-gold-gradient font-serif text-lg">{formatINR(total)}</span>} />
        <Row label="Payment Status" value={order.payment_status ?? "—"} />
        <Row label="Order Status" value={order.order_status ?? order.status ?? "—"} />
        {order.user_id !== undefined && <Row label="User ID" value={String(order.user_id)} />}
      </Section>

      <Section title="Customer">
        <Row label="Name" value={customer?.name} />
        <Row label="Email" value={customer?.email} />
        <Row label="Phone" value={customer?.phone} />
      </Section>

      <Section title="Shipping">
        <Row label="Address" value={shipping?.address} />
        <Row label="City" value={shipping?.city} />
        <Row label="State" value={shipping?.state} />
        <Row label="Pincode" value={shipping?.pincode} />
      </Section>

      <Section title="Items">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No items available.</p>
        ) : (
          <div className="space-y-2">
            {items.map((it, i) => (
              <div
                key={i}
                className="flex justify-between text-sm py-2 border-b border-border last:border-0"
              >
                <span>
                  Product #{it.productId ?? it.product_id ?? it.id ?? "—"}
                  {it.name ? ` · ${it.name}` : ""}
                </span>
                <span className="text-muted-foreground">Qty: {it.quantity ?? it.qty ?? 1}</span>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Payment (Razorpay)">
        <Row label="Order ID" value={<span className="font-mono text-xs">{razorpay?.razorpay_order_id}</span>} />
        <Row label="Payment ID" value={<span className="font-mono text-xs">{razorpay?.razorpay_payment_id}</span>} />
        <Row label="Signature" value={<span className="font-mono text-xs">{razorpay?.razorpay_signature}</span>} />
      </Section>
    </div>
  );
};

export default OrderDetails;
