import { Link, useLocation } from "react-router-dom";
import { useCart } from "@/hooks/useCart";

const CartLink = ({ onClick }: { onClick?: () => void }) => {
  const { itemCount } = useCart();
  const location = useLocation();
  const active = location.pathname === "/cart";
  return (
    <Link
      to="/cart"
      onClick={onClick}
      className={`text-sm tracking-[0.15em] uppercase transition-colors duration-300 ${
        active ? "text-primary" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      My Cart{itemCount > 0 && <span className="text-primary"> ({itemCount})</span>}
    </Link>
  );
};

export default CartLink;
