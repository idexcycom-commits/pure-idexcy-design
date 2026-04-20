import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/hooks/useCart";

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const CartPage = () => {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  return (
    <main className="pt-20 min-h-screen">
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

              <div className="mt-12 flex flex-col items-end gap-6">
                <div className="text-right">
                  <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Subtotal</p>
                  <p className="text-3xl font-serif text-gold-gradient">{formatINR(subtotal)}</p>
                </div>
                <button
                  onClick={() => navigate("/checkout")}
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

export default CartPage;
