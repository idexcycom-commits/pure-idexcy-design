import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { z } from "zod";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const customerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number is too short")
    .max(20, "Phone number is too long")
    .regex(/^[0-9+\-\s()]+$/, "Invalid phone number"),
  location: z.string().trim().min(5, "Please enter a full delivery address").max(500),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().min(1, "State is required").max(100),
  pincode: z.string().trim().regex(/^[0-9]{4,10}$/, "Invalid pincode"),
});

export type CustomerDetails = z.infer<typeof customerSchema>;
const CUSTOMER_KEY = "idexcy_customer";

const CartPage = () => {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<CustomerDetails>(() => {
    try {
      const raw = localStorage.getItem(CUSTOMER_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: "",
      location: "",
      city: "",
      state: "",
      pincode: "",
    };
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerDetails, string>>>({});

  // Always keep the email locked to the logged-in account email
  useEffect(() => {
    if (user?.email && form.email !== user.email) {
      setForm((f) => ({ ...f, email: user.email }));
    }
  }, [user?.email]);

  const update = (k: keyof CustomerDetails, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const handleCheckout = () => {
    if (!user) {
      toast({ title: "Please log in", description: "You need to log in to place an order.", variant: "destructive" });
      navigate("/auth", { state: { redirectTo: "/cart" } });
      return;
    }
    const parsed = customerSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof CustomerDetails, string>> = {};
      parsed.error.issues.forEach((i) => {
        const key = i.path[0] as keyof CustomerDetails;
        if (!fieldErrors[key]) fieldErrors[key] = i.message;
      });
      setErrors(fieldErrors);
      toast({ title: "Please complete your details", description: "Fix the highlighted fields to continue.", variant: "destructive" });
      return;
    }
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(parsed.data));
    navigate("/checkout", { state: { customer: parsed.data } });
  };

  return (
    <main className=" min-h-screen lg:pt-10 ">
      <section className="py-24 lg:py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="divider-gold mb-8" />
          <h1 className="text-4xl md:text-5xl font-serif mb-12">Your Cart</h1>

          {items.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground mb-8">Your cart is empty.</p>
              <Link
                to="/product"
                className="inline-block bg-gold-gradient text-primary-foreground px-10 py-4 text-sm tracking-[0.2em] uppercase hover:opacity-90 transition-opacity"
              >
                Shop Now
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-6">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-6 border-b border-border pb-6"
                  >
                    {item.image && (
                      <img src={item.image} alt={item.name} className="w-24 h-24 object-contain" />
                    )}
                    <div className="flex-1">
                      <h3 className="font-serif text-xl mb-1">{item.name}</h3>
                      <p className="text-muted-foreground text-sm">{formatINR(item.price)}</p>
                    </div>

                    <div className="flex items-center border border-border">
                      <button
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        className="p-3 hover:text-primary transition-colors"
                        aria-label="Decrease"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-4 text-sm w-10 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        className="p-3 hover:text-primary transition-colors"
                        aria-label="Increase"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="w-28 text-right font-serif text-lg">
                      {formatINR(item.price * item.quantity)}
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Remove"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Customer details */}
              <div className="mt-16">
                <div className="divider-gold mb-6" />
                <h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-8">
                  Delivery Details
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Field
                    label="Full Name"
                    value={form.name}
                    onChange={(v) => update("name", v)}
                    error={errors.name}
                    placeholder="Your name"
                  />
                  <Field
                    label="Email"
                    type="email"
                    value={form.email}
                    onChange={(v) => update("email", v)}
                    error={errors.email}
                    placeholder="you@example.com"
                    readOnly
                    hint="Linked to your account. To change it, email idexcy.com@gmail.com"
                  />
                  <Field
                    label="Phone Number"
                    type="tel"
                    value={form.phone}
                    onChange={(v) => update("phone", v)}
                    error={errors.phone}
                    placeholder="+91 90000 00000"
                  />
                  <div className="md:col-span-2">
                    <label className="block text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">
                      Delivery Address
                    </label>
                    <textarea
                      value={form.location}
                      onChange={(e) => update("location", e.target.value)}
                      placeholder="House / flat, street"
                      rows={2}
                      className="w-full bg-transparent border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors resize-none"
                    />
                    {errors.location && (
                      <p className="text-xs text-destructive mt-2">{errors.location}</p>
                    )}
                  </div>
                  <Field
                    label="City"
                    value={form.city}
                    onChange={(v) => update("city", v)}
                    error={errors.city}
                    placeholder="City"
                  />
                  <Field
                    label="State"
                    value={form.state}
                    onChange={(v) => update("state", v)}
                    error={errors.state}
                    placeholder="State"
                  />
                  <Field
                    label="Pincode"
                    value={form.pincode}
                    onChange={(v) => update("pincode", v)}
                    error={errors.pincode}
                    placeholder="700001"
                  />
                </div>
              </div>

              <div className="mt-12 flex flex-col items-end gap-6">
                <div className="text-right">
                  <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Subtotal</p>
                  <p className="text-3xl font-serif text-gold-gradient">{formatINR(subtotal)}</p>
                </div>
                <button
                  onClick={handleCheckout}
                  className="bg-gold-gradient text-primary-foreground px-12 py-4 text-sm tracking-[0.2em] uppercase hover:opacity-90 transition-opacity"
                >
                  Proceed to Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
};

const Field = ({
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  readOnly,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  readOnly?: boolean;
  hint?: string;
}) => (
  <div>
    <label className="block text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      readOnly={readOnly}
      className={`w-full bg-transparent border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors ${
        readOnly ? "text-muted-foreground cursor-not-allowed" : ""
      }`}
    />
    {hint && <p className="text-xs text-muted-foreground mt-2">{hint}</p>}
    {error && <p className="text-xs text-destructive mt-2">{error}</p>}
  </div>
);

export default CartPage;
