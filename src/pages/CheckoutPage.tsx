import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import type { CustomerDetails } from "./CartPage";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);


const loadRazorpay = () =>
  new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const CheckoutPage = () => {
  const { items, subtotal, clear } = useCart();
  const [placed, setPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token } = useAuth();

  useEffect(() => {
    if (!user) {
      navigate("/auth", { replace: true, state: { redirectTo: "/cart" } });
    }
  }, [user, navigate]);

  const [customer, setCustomer] = useState<CustomerDetails | null>(() => {
    const state = (location.state as { customer?: CustomerDetails } | null)?.customer;
    if (state) return state;
    try {
      const raw = localStorage.getItem("idexcy_customer");
      if (raw) return JSON.parse(raw);
    } catch {}
    return null;
  });

  useEffect(() => {
    if (!customer && !placed && items.length > 0) {
      navigate("/cart", { replace: true });
    }
  }, [customer, placed, items.length, navigate]);

  if (placed) {
    return (
      <main className="lg:pt-10 min-h-screen">
        <section className="py-32 px-6">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gold-gradient mb-8">
              <Check size={36} className="text-primary-foreground" />
            </div>
            <div className="divider-gold mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-serif mb-6">Order Placed</h1>
            {placedOrderId && (
              <div className="border border-border p-6 mb-8 inline-block">
                <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Order ID</p>
                <p className="font-serif text-xl text-gold-gradient break-all">{placedOrderId}</p>
              </div>
            )}
            <p className="text-muted-foreground text-lg mb-4">
              Thank you. Your order has been received and is being prepared with care.
            </p>
            <p className="text-muted-foreground mb-10">
              You will receive an email on this order for dispatch confirmation. For any update on your
              order, reach out to{" "}
              <a href="mailto:idexcy.com@gmail.com" className="text-primary hover:opacity-80">
                idexcy.com@gmail.com
              </a>
              .
            </p>
            <Link
              to="/"
              className="inline-block bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase hover:opacity-90 transition-opacity"
            >
              Back to Home
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="pt-20 min-h-screen">
        <section className="py-32 px-6 text-center">
          <p className="text-muted-foreground mb-8">Your cart is empty.</p>
          <Link
            to="/product"
            className="inline-block bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase"
          >
            Shop Now
          </Link>
        </section>
      </main>
    );
  }

  const placeOrder = async () => {
    if (processing) return;


    setProcessing(true);
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Failed to load Razorpay");

      const createRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: Number(i.id), quantity: i.quantity })),
        }),
      });
      const data = await createRes.json().catch(() => ({}));
      if (!createRes.ok || data?.success === false || data?.ok === false) throw new Error(data?.message || data?.error || `Could not create payment order (${createRes.status})`);
      const { order, keyId } = data as { order: any; keyId: string };
      if (!order?.id || !keyId || !Number.isFinite(Number(order.amount))) throw new Error("The payment service returned incomplete order details.");
      if (Number(order.amount) !== Math.round(subtotal * 100)) throw new Error("The product price has changed. Please return to your cart and refresh before paying.");

      const rzp = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        name: "IDEXCY",
        description: "Dark Chocolate with Monk Fruit",
        prefill: {
          name: customer?.name,
          email: customer?.email,
          contact: customer?.phone,
        },
        notes: {
          address: customer?.location ?? "",
        },
        theme: { color: "#c9a24a" },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
              body: JSON.stringify(response),
            });
            const v = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || v?.success === false || !v?.valid) throw new Error(v?.message || "Payment signature verification failed.");

            // Push order to backend API
            const orderPayload = {
              userId: user?.id,
              razorpay: {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              customer: {
                name: customer?.name ?? "",
                email: customer?.email ?? "",
                phone: customer?.phone ?? "",
              },
              shipping: {
                address: customer?.location ?? "",
                city: customer?.city ?? "",
                state: customer?.state ?? "",
                pincode: customer?.pincode ?? "",
              },
              items: items.map((i) => ({
                productId: Number(i.id),
                quantity: i.quantity,
              })),
            };

            const orderRes = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
              body: JSON.stringify(orderPayload),
            });
            const orderResult = await orderRes.json().catch(() => ({}));
            if (!orderRes.ok || orderResult?.success === false || orderResult?.ok === false || !orderResult?.orderId) {
              throw new Error(orderResult?.message || orderResult?.error || `Order could not be saved (${orderRes.status}). Contact support with payment ID ${response.razorpay_payment_id}.`);
            }
            clear();
            setPlacedOrderId(String(orderResult.orderId ?? order.id));
            toast.success(`Order placed — ${orderResult.orderId ?? order.id}`);
            setPlaced(true);
          } catch (e) {
            console.error(e);
            toast.error("Payment verification failed. Please contact support.");
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
      });
      rzp.on("payment.failed", (resp: any) => {
        console.error(resp?.error);
        toast.error(resp?.error?.description ?? "Payment failed");
        setProcessing(false);
      });
      rzp.open();
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message ?? "Could not start payment");
      setProcessing(false);
    }
  };

  return (
    <main className="pt-20 min-h-screen">
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="divider-gold mb-8" />
          <h1 className="text-4xl md:text-5xl font-serif mb-12">Checkout</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Payment notice */}
            <div className="lg:col-span-2">
              <h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-6">Payment</h2>
              <div className="border border-border p-8 flex items-start gap-5">
                <ShieldCheck size={28} className="text-primary shrink-0 mt-1" />
                <div>
                  <p className="font-serif text-lg mb-2">Secure checkout by Razorpay</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Continue to pay with UPI, cards, netbanking, or wallets. You'll choose your preferred method in the next step.
                  </p>
                </div>
              </div>
            </div>

            {/* Order summary */}
            <div>
              <h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-6">Order Summary</h2>
              <div className="border border-border p-6 space-y-4">
                {items.map((i) => (
                  <div key={i.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {i.name} × {i.quantity}
                    </span>
                    <span>{formatINR(i.price * i.quantity)}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-4 flex justify-between">
                  <span className="text-xs tracking-[0.2em] uppercase">Total</span>
                  <span className="font-serif text-xl text-gold-gradient">{formatINR(subtotal)}</span>
                </div>
              </div>

              {customer && (
                <div className="border border-border p-6 mt-6 space-y-2 text-sm">
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-xs tracking-[0.2em] uppercase text-muted-foreground">Deliver To</span>
                    <button
                      onClick={() => navigate("/cart")}
                      className="text-xs tracking-[0.15em] uppercase text-primary hover:opacity-80"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="font-serif text-base">{customer.name}</p>
                  <p className="text-muted-foreground">{customer.email}</p>
                  <p className="text-muted-foreground">{customer.phone}</p>
                  <p className="text-muted-foreground whitespace-pre-line">{customer.location}</p>
                </div>
              )}

              <button
                onClick={placeOrder}
                disabled={processing}
                className="w-full mt-6 bg-gold-gradient text-primary-foreground px-8 py-4 text-sm tracking-[0.2em] uppercase hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-3"
              >
                {processing && <Loader2 size={16} className="animate-spin" />}
                Pay {formatINR(subtotal)}
              </button>
              <button
                onClick={() => navigate("/cart")}
                className="w-full mt-3 text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-primary py-2"
              >
                ← Back to Cart
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default CheckoutPage;
