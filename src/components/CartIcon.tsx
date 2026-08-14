import { Link, useLocation } from "react-router-dom";
import { useCart } from "@/hooks/useCart";
import { ShoppingBag } from "lucide-react";

const CartLink = ({ onClick }: { onClick?: () => void }) => {
  const { itemCount } = useCart();
  const location = useLocation();
  const active = location.pathname === "/cart";
  const baseClass = `transition-colors duration-300 ${
    active ? "text-primary" : "text-muted-foreground hover:text-foreground"
  }`;

  return (
    <Link to="/cart" onClick={onClick} className={`relative inline-flex items-center ${baseClass}`}>
      {/* Desktop label */}
      <span className="hidden md:inline text-sm tracking-[0.15em] uppercase">
        My Cart{itemCount > 0 && <span className="text-primary"> ({itemCount})</span>}
      </span>

      {/* Mobile icon */}
      <span className="md:hidden relative">
        <ShoppingBag size={18} strokeWidth={1.5} />
        {itemCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-semibold text-primary-foreground">
            {itemCount}
          </span>
        )}
      </span>
    </Link>
  );
};

export default CartLink;
